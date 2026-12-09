import { NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db';
import { requireAdmin } from '../../../../lib/auth';
import {
  assignShiprocketAwb,
  createShiprocketOrder,
  generateShiprocketLabel,
  isShiprocketConfigured,
  mapShiprocketStatusToLocal,
  requestShiprocketPickup,
  trackShiprocketByAwb,
} from '../../../../lib/shiprocket';

export async function POST(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    if (!isShiprocketConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Shiprocket API credentials are not configured yet. Add SHIPROCKET_API_EMAIL and SHIPROCKET_API_PASSWORD in website/.env.local and restart.',
        },
        { status: 400 }
      );
    }

    const body = await request.json();
    const orderId = String(body?.orderId || '').trim();
    const action = String(body?.action || '').trim();
    const courierId = body?.courierId ? Number(body.courierId) : undefined;

    if (!orderId || !action) {
      return NextResponse.json(
        { ok: false, error: 'orderId and action are required.' },
        { status: 400 }
      );
    }

    const db = getDb();
    let order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!order) {
      return NextResponse.json({ ok: false, error: 'Order not found.' }, { status: 404 });
    }

    if (action === 'create_order') {
      if (order.shiprocket_order_id && order.shiprocket_order_id !== 'SYNCING') {
        return NextResponse.json({ ok: true, orderId, alreadyCreated: true });
      }
      const sr = await createShiprocketOrder(order);
      db.prepare(
        `UPDATE orders
         SET shiprocket_order_id = ?,
             shiprocket_shipment_id = ?,
             shiprocket_awb = CASE WHEN ? != '' THEN ? ELSE shiprocket_awb END,
             shiprocket_courier = CASE WHEN ? != '' THEN ? ELSE shiprocket_courier END,
             shiprocket_status = ?
         WHERE id = ?`
      ).run(
        sr.shiprocketOrderId,
        sr.shipmentId,
        sr.awbCode,
        sr.awbCode,
        sr.courierName,
        sr.courierName,
        sr.status || 'NEW',
        orderId
      );
    } else if (action === 'assign_awb') {
      if (!order.shiprocket_shipment_id || order.shiprocket_order_id === 'SYNCING') {
        const sr = await createShiprocketOrder(order);
        db.prepare(
          `UPDATE orders
           SET shiprocket_order_id = ?,
               shiprocket_shipment_id = ?,
               shiprocket_status = ?
           WHERE id = ?`
        ).run(sr.shiprocketOrderId, sr.shipmentId, sr.status || 'NEW', orderId);
        order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
      }

      const assigned = order.shiprocket_awb
        ? {
            awbCode: order.shiprocket_awb,
            courierName: order.shiprocket_courier,
            trackingUrl:
              order.shiprocket_tracking_url ||
              `https://shiprocket.co/tracking/${encodeURIComponent(order.shiprocket_awb)}`,
          }
        : await assignShiprocketAwb({
            shipmentId: order.shiprocket_shipment_id,
            courierId,
          });

      const labelUrl = await generateShiprocketLabel(order.shiprocket_shipment_id).catch(() => '');
      await requestShiprocketPickup(order.shiprocket_shipment_id).catch(() => null);

      const note = `${assigned.courierName || 'Shiprocket'} • AWB ${assigned.awbCode}`.slice(0, 200);
      db.prepare(
        `UPDATE orders
         SET status = 'Dispatched',
             shiprocket_awb = ?,
             shiprocket_courier = ?,
             shiprocket_tracking_url = ?,
             shiprocket_label_url = CASE WHEN ? != '' THEN ? ELSE shiprocket_label_url END,
             shiprocket_status = 'AWB ASSIGNED',
             tracking_note = ?
         WHERE id = ?`
      ).run(
        assigned.awbCode,
        assigned.courierName,
        assigned.trackingUrl,
        labelUrl,
        labelUrl,
        note,
        orderId
      );
    } else if (action === 'generate_label') {
      if (!order.shiprocket_shipment_id) {
        return NextResponse.json(
          { ok: false, error: 'Create the Shiprocket shipment first.' },
          { status: 400 }
        );
      }
      const labelUrl = await generateShiprocketLabel(order.shiprocket_shipment_id);
      if (!labelUrl) {
        return NextResponse.json(
          { ok: false, error: 'Assign an AWB before generating the shipping label.' },
          { status: 400 }
        );
      }
      db.prepare('UPDATE orders SET shiprocket_label_url = ? WHERE id = ?').run(labelUrl, orderId);
    } else if (action === 'refresh_tracking') {
      if (!order.shiprocket_awb) {
        return NextResponse.json(
          { ok: false, error: 'No AWB assigned to this order yet.' },
          { status: 400 }
        );
      }
      const tracked = await trackShiprocketByAwb(order.shiprocket_awb);
      const nextStatus = mapShiprocketStatusToLocal(tracked.currentStatus, order.status);
      const latest = tracked.scans[0];
      const nextNote = `${tracked.courierName || order.shiprocket_courier || 'Courier'} AWB ${
        order.shiprocket_awb
      }${latest?.activity ? ` • ${latest.activity}` : ''}`.slice(0, 200);

      db.prepare(
        `UPDATE orders
         SET status = ?,
             shiprocket_status = CASE WHEN ? != '' THEN ? ELSE shiprocket_status END,
             shiprocket_tracking_url = CASE WHEN ? != '' THEN ? ELSE shiprocket_tracking_url END,
             shiprocket_scans_json = ?,
             tracking_note = ?
         WHERE id = ?`
      ).run(
        nextStatus,
        tracked.currentStatus,
        tracked.currentStatus,
        tracked.trackingUrl,
        tracked.trackingUrl,
        JSON.stringify(tracked.scans),
        nextNote,
        orderId
      );
    } else {
      return NextResponse.json({ ok: false, error: 'Unsupported action.' }, { status: 400 });
    }

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    return NextResponse.json({
      ok: true,
      shipping: {
        orderId: updated.id,
        status: updated.status,
        trackingNote: updated.tracking_note || '',
        shiprocketOrderId: updated.shiprocket_order_id || '',
        shiprocketShipmentId: updated.shiprocket_shipment_id || '',
        shiprocketAwb: updated.shiprocket_awb || '',
        shiprocketCourier: updated.shiprocket_courier || '',
        shiprocketLabelUrl: updated.shiprocket_label_url || '',
        shiprocketTrackingUrl: updated.shiprocket_tracking_url || '',
        shiprocketStatus: updated.shiprocket_status || '',
        shiprocketScans: JSON.parse(updated.shiprocket_scans_json || '[]'),
      },
    });
  } catch (err) {
    console.error('Admin shipping POST error:', err);
    return NextResponse.json(
      { ok: false, error: err.message || 'Shiprocket action failed.' },
      { status: 500 }
    );
  }
}

