import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db';
import { getSessionUser } from '../../../../lib/auth';
import { getAccountSnapshot } from '../../../../lib/accountData';
import { CATALOG_PRODUCTS, getSubscribedUnitPrice } from '../../../../lib/catalog';
import { manageCashfreeSubscription } from '../../../../lib/cashfree';

function addDaysIso(baseIso, days) {
  const d = baseIso ? new Date(baseIso) : new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export async function POST(request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const product = CATALOG_PRODUCTS.find((p) => p.id === body?.productId);
  if (!product) {
    return NextResponse.json({ ok: false, error: 'Unknown product.' }, { status: 400 });
  }

  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO subscriptions (id, user_id, product_id, product_name, short_title, price, subscribed_price, sachets, image, quantity, status, next_delivery_date, cadence_days, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'active', ?, 30, ?)`
  ).run(
    `sub_${crypto.randomUUID().slice(0, 8)}`,
    user.id,
    product.id,
    product.name,
    product.shortTitle,
    product.price,
    getSubscribedUnitPrice(product.price),
    product.sachets,
    product.image,
    addDaysIso(now, 30),
    now
  );

  return NextResponse.json({ ok: true, ...getAccountSnapshot(user.id) });
}

export async function PATCH(request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const subId = String(body?.id || '');
  const action = String(body?.action || '');

  const db = getDb();
  const sub = db
    .prepare('SELECT * FROM subscriptions WHERE id = ? AND user_id = ?')
    .get(subId, user.id);

  if (!sub) {
    return NextResponse.json({ ok: false, error: 'Subscription not found.' }, { status: 404 });
  }

  if (action === 'toggle_pause') {
    const nextStatus = sub.status === 'active' ? 'paused' : 'active';
    if (sub.cashfree_subscription_id) {
      await manageCashfreeSubscription(
        sub.cashfree_subscription_id,
        nextStatus === 'paused' ? 'PAUSE' : 'ACTIVATE'
      );
    }
    db.prepare('UPDATE subscriptions SET status = ? WHERE id = ?').run(nextStatus, subId);
  } else if (action === 'skip') {
    const nextDate = addDaysIso(sub.next_delivery_date, 30);
    db.prepare('UPDATE subscriptions SET next_delivery_date = ? WHERE id = ?').run(nextDate, subId);
  } else if (action === 'swap') {
    const product = CATALOG_PRODUCTS.find((p) => p.id === body?.productId);
    if (!product) {
      return NextResponse.json({ ok: false, error: 'Invalid flavor.' }, { status: 400 });
    }
    db.prepare(
      'UPDATE subscriptions SET product_id = ?, product_name = ?, short_title = ?, sachets = ?, image = ? WHERE id = ?'
    ).run(product.id, product.name, product.shortTitle, product.sachets, product.image, subId);
  } else if (action === 'cancel') {
    if (sub.cashfree_subscription_id) {
      await manageCashfreeSubscription(sub.cashfree_subscription_id, 'CANCEL');
    }
    db.prepare("UPDATE subscriptions SET status = 'cancelled', auth_status = 'CANCELLED' WHERE id = ?").run(subId);
  } else {
    return NextResponse.json({ ok: false, error: 'Unsupported action.' }, { status: 400 });
  }

  return NextResponse.json({ ok: true, ...getAccountSnapshot(user.id) });
}
