import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db';
import {
  getShiprocketConfig,
  mapShiprocketStatusToLocal,
} from '../../../../lib/shiprocket';

function verifyWebhookToken(headerToken, expectedToken) {
  if (!expectedToken) return true;
  if (!headerToken) return false;
  const a = Buffer.from(String(headerToken));
  const b = Buffer.from(String(expectedToken));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request) {
  try {
    const cfg = getShiprocketConfig();
    const headerKey =
      request.headers.get('x-api-key') ||
      request.headers.get('x-shiprocket-signature') ||
      '';

    if (!verifyWebhookToken(headerKey, cfg.webhookToken)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized webhook' }, { status: 401 });
    }

    const payload = await request.json().catch(() => ({}));
    const shipmentId = String(payload?.shipment_id || '').trim();
    const srOrderId = String(payload?.sr_order_id || '').trim();
    const channelOrderId = String(payload?.order_id || '').trim();
    const awb = String(payload?.awb || '').trim();
    const courierName = String(payload?.courier_name || '').trim();
    const currentStatus = String(payload?.current_status || payload?.shipment_status || '').trim();
    const rawScans = Array.isArray(payload?.scans) ? payload.scans : [];

    const db = getDb();
    let order = null;

    if (shipmentId) {
      order = db.prepare('SELECT * FROM orders WHERE shiprocket_shipment_id = ?').get(shipmentId);
    }
    if (!order && awb) {
      order = db.prepare('SELECT * FROM orders WHERE shiprocket_awb = ?').get(awb);
    }
    if (!order && srOrderId) {
      order = db.prepare('SELECT * FROM orders WHERE shiprocket_order_id = ?').get(srOrderId);
    }
    if (!order && channelOrderId) {
      order = db
        .prepare('SELECT * FROM orders WHERE id = ? OR shiprocket_order_id = ?')
        .get(channelOrderId, channelOrderId);
    }

    if (!order) {
      return NextResponse.json({ ok: true, ignored: true, reason: 'Order not matched' });
    }

    const nextLocalStatus = mapShiprocketStatusToLocal(currentStatus, order.status);
    const nextAwb = awb || order.shiprocket_awb || '';
    const nextCourier = courierName || order.shiprocket_courier || '';
    const nextTrackingUrl = nextAwb
      ? `https://shiprocket.co/tracking/${encodeURIComponent(nextAwb)}`
      : order.shiprocket_tracking_url || '';

    const formattedScans = rawScans.slice(0, 12).map((s) => ({
      date: String(s.date || ''),
      status: String(s.status || s['sr-status-label'] || ''),
      activity: String(s.activity || ''),
      location: String(s.location || ''),
    }));

    const latestScan = formattedScans[0];
    const autoNote = nextAwb
      ? `${nextCourier || 'Courier'} AWB ${nextAwb}${
          latestScan?.activity ? ` • ${latestScan.activity}` : ''
        }`.slice(0, 200)
      : order.tracking_note;

    db.prepare(
      `UPDATE orders
       SET status = ?,
           shiprocket_status = CASE WHEN ? != '' THEN ? ELSE shiprocket_status END,
           shiprocket_awb = ?,
           shiprocket_courier = ?,
           shiprocket_tracking_url = ?,
           shiprocket_scans_json = CASE WHEN ? != '[]' THEN ? ELSE shiprocket_scans_json END,
           tracking_note = CASE WHEN ? != '' THEN ? ELSE tracking_note END
       WHERE id = ?`
    ).run(
      nextLocalStatus,
      currentStatus,
      currentStatus,
      nextAwb,
      nextCourier,
      nextTrackingUrl,
      JSON.stringify(formattedScans),
      JSON.stringify(formattedScans),
      autoNote,
      autoNote,
      order.id
    );

    return NextResponse.json({
      ok: true,
      orderId: order.id,
      status: nextLocalStatus,
      shiprocketStatus: currentStatus,
    });
  } catch (err) {
    console.error('Shiprocket webhook error:', err);
    return NextResponse.json({ ok: false, error: 'Webhook processing failed' }, { status: 500 });
  }
}

