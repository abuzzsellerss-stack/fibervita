import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db';
import { getSessionUser } from '../../../../lib/auth';
import { getAccountSnapshot } from '../../../../lib/accountData';
import { getSubscribedUnitPrice } from '../../../../lib/catalog';

function addDaysIso(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export async function POST() {
  return NextResponse.json(
    { ok: false, error: 'Direct unpaid order creation is disabled. Use Cashfree online checkout (/api/cashfree/checkout).' },
    { status: 410 }
  );
}

async function _deprecatedDirectOrderHandler(request) {
  try {
    const user = await getSessionUser();
    const body = await request.json();
    const items = Array.isArray(body?.items) ? body.items : [];
    const shippingDetails = body?.shippingDetails || {};

    if (items.length === 0) {
      return NextResponse.json({ ok: false, error: 'Bag cannot be empty.' }, { status: 400 });
    }

    const db = getDb();
    const orderId = `FV-${crypto.randomInt(100000, 999999)}`;
    const now = new Date().toISOString();

    const normalizedItems = items.map((i) => ({
      id: i.id,
      name: i.name,
      quantity: Number(i.quantity) || 1,
      isSubscription: Boolean(i.isSubscription),
      unitPaid: i.isSubscription ? getSubscribedUnitPrice(i.price) : i.price,
    }));

    db.prepare(
      `INSERT INTO orders (id, user_id, guest_name, guest_phone, items_json, mrp_subtotal, discount_total, final_total, payment_method, status, shipping_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      orderId,
      user ? user.id : null,
      String(shippingDetails.name || ''),
      String(shippingDetails.phone || ''),
      JSON.stringify(normalizedItems),
      Number(body?.mrpSubtotal) || 0,
      Number(body?.discountTotal) || 0,
      Number(body?.finalTotal) || 0,
      String(body?.paymentMethod || 'cod'),
      'Confirmed • Packing in Ahmedabad',
      JSON.stringify(shippingDetails),
      now
    );

    // Decrement product inventory for purchased quantities
    const decStock = db.prepare('UPDATE products SET stock = MAX(0, stock - ?), updated_at = ? WHERE id = ?');
    for (const item of normalizedItems) {
      if (item.id) {
        decStock.run(item.quantity, now, item.id);
      }
    }

    if (user) {
      const addrText = String(shippingDetails.address || '').trim();
      if (addrText) {
        const existingAddrs = db
          .prepare('SELECT id, address FROM addresses WHERE user_id = ?')
          .all(user.id);
        const dup = existingAddrs.some(
          (a) => a.address.trim().toLowerCase() === addrText.toLowerCase()
        );
        if (!dup) {
          db.prepare(
            'INSERT INTO addresses (id, user_id, label, name, phone, address, is_default, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
          ).run(
            `addr_${crypto.randomUUID().slice(0, 8)}`,
            user.id,
            'Checkout Saved',
            String(shippingDetails.name || user.name),
            String(shippingDetails.phone || user.phone || ''),
            addrText,
            existingAddrs.length === 0 ? 1 : 0,
            now
          );
        }
      }

      const subItems = items.filter((i) => i.isSubscription);
      for (const item of subItems) {
        db.prepare(
          `INSERT INTO subscriptions (id, user_id, product_id, product_name, short_title, price, subscribed_price, sachets, image, quantity, status, next_delivery_date, cadence_days, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, 30, ?)`
        ).run(
          `sub_${crypto.randomUUID().slice(0, 8)}`,
          user.id,
          item.id,
          item.name,
          String(item.name || '').replace('FIBERVITA ', ''),
          Number(item.price) || 820,
          getSubscribedUnitPrice(Number(item.price) || 820),
          item.sachets || '30 Sachets',
          item.image || '',
          Number(item.quantity) || 1,
          addDaysIso(30),
          now
        );
      }
    }

    return NextResponse.json({
      ok: true,
      orderId,
      ...(user ? getAccountSnapshot(user.id) : {}),
    });
  } catch (err) {
    console.error('Create order error:', err);
    return NextResponse.json({ ok: false, error: 'Could not place order.' }, { status: 500 });
  }
}
