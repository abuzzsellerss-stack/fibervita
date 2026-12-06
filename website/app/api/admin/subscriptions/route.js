import { getDb, listProducts } from '../../../../lib/db';
import { requireAdmin } from '../../../../lib/auth';
import { getSubscribedUnitPrice } from '../../../../lib/catalog';
import { manageCashfreeSubscription } from '../../../../lib/cashfree';

export async function PATCH(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id, action, productId } = await request.json();
    if (!id || !action) {
      return Response.json({ error: 'Subscription ID and action are required' }, { status: 400 });
    }

    const db = getDb();
    const sub = db.prepare('SELECT * FROM subscriptions WHERE id = ?').get(id);
    if (!sub) {
      return Response.json({ error: 'Subscription not found' }, { status: 404 });
    }

    if (action === 'toggle_pause') {
      const nextStatus = sub.status === 'active' ? 'paused' : 'active';
      if (sub.cashfree_subscription_id) {
        await manageCashfreeSubscription(
          sub.cashfree_subscription_id,
          nextStatus === 'paused' ? 'PAUSE' : 'ACTIVATE'
        );
      }
      db.prepare('UPDATE subscriptions SET status = ? WHERE id = ?').run(nextStatus, id);
      return Response.json({ ok: true, status: nextStatus });
    }

    if (action === 'cancel') {
      if (sub.cashfree_subscription_id) {
        await manageCashfreeSubscription(sub.cashfree_subscription_id, 'CANCEL');
      }
      db.prepare("UPDATE subscriptions SET status = 'cancelled', auth_status = 'CANCELLED' WHERE id = ?").run(id);
      return Response.json({ ok: true, status: 'cancelled' });
    }

    if (action === 'skip') {
      const currentNext = new Date(sub.next_delivery_date);
      currentNext.setDate(currentNext.getDate() + Number(sub.cadence_days || 30));
      const nextDate = currentNext.toISOString();
      db.prepare('UPDATE subscriptions SET next_delivery_date = ? WHERE id = ?').run(nextDate, id);
      return Response.json({ ok: true, nextDeliveryDate: nextDate });
    }

    if (action === 'swap') {
      const catalog = listProducts({ includeInactive: true });
      const target = catalog.find((p) => p.id === productId);
      if (!target) {
        return Response.json({ error: 'Selected flavor not found' }, { status: 400 });
      }
      const nextSubPrice = getSubscribedUnitPrice(target.price);
      db.prepare(
        `UPDATE subscriptions
         SET product_id = ?, product_name = ?, short_title = ?, price = ?, subscribed_price = ?, sachets = ?, image = ?
         WHERE id = ?`
      ).run(target.id, target.name, target.shortTitle, target.price, nextSubPrice, target.sachets, target.image, id);
      return Response.json({ ok: true, productId: target.id, shortTitle: target.shortTitle });
    }

    return Response.json({ error: 'Unsupported subscription action' }, { status: 400 });
  } catch (err) {
    console.error('Admin subscriptions PATCH error:', err);
    return Response.json({ error: 'Unable to update subscription' }, { status: 500 });
  }
}

