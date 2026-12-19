import { NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db';
import { getSessionUser } from '../../../../lib/auth';
import { getAccountSnapshot } from '../../../../lib/accountData';
import {
  fetchPgOrder,
  fetchPgOrderExtended,
  fetchPgOrderPayments,
  fetchCashfreeSubscription,
} from '../../../../lib/cashfree';
import {
  confirmCompletedOrder,
  extractCashfreeShipping,
  sendMetaCapiPurchaseIfReady,
  syncCashfreeSubscriptionStatus,
  syncOrderToShiprocketIfReady,
} from '../../../../lib/checkoutFulfillment';

export async function POST(request) {
  try {
    const body = await request.json();
    const orderId = String(body?.orderId || '').trim();
    const subscriptionId = String(body?.subscriptionId || '').trim();

    if (!orderId && !subscriptionId) {
      return NextResponse.json(
        { ok: false, error: 'Order ID or Subscription ID is required.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const user = await getSessionUser();

    if (subscriptionId) {
      const cfSub = await fetchCashfreeSubscription(subscriptionId);
      const cfStatus = String(cfSub?.subscription_status || '').toUpperCase();
      syncCashfreeSubscriptionStatus(subscriptionId, {
        cfStatus,
        confirmInitialOrder: ['ACTIVE', 'AUTHENTICATED', 'BANK_APPROVAL_PENDING'].includes(cfStatus),
      });

      const linkedOrder = db
        .prepare('SELECT id, final_total, items_json, shipping_json, payment_status, status FROM orders WHERE cashfree_order_id = ?')
        .get(subscriptionId);
      const subShipping = JSON.parse(linkedOrder?.shipping_json || '{}');
      const subEmail = String(subShipping?.email || user?.email || '').trim();

      if (linkedOrder && ['ACTIVE', 'AUTHENTICATED', 'BANK_APPROVAL_PENDING'].includes(cfStatus)) {
        await sendMetaCapiPurchaseIfReady(linkedOrder.id);
      }

      return NextResponse.json({
        ok: true,
        verified: ['ACTIVE', 'AUTHENTICATED', 'BANK_APPROVAL_PENDING'].includes(cfStatus),
        mode: 'subscription',
        subscriptionId,
        subscriptionStatus: cfStatus,
        orderId: linkedOrder?.id || orderId,
        finalTotal: linkedOrder?.final_total || 0,
        items: JSON.parse(linkedOrder?.items_json || '[]'),
        customerEmail: subEmail,
        orderStatus: linkedOrder?.status || 'Confirmed • Packing in Ahmedabad',
        ...(user ? getAccountSnapshot(user.id) : {}),
      });
    }

    const [cfOrder, payments] = await Promise.all([
      fetchPgOrder(orderId),
      fetchPgOrderPayments(orderId),
    ]);
    const cfOrderStatus = String(cfOrder?.order_status || '').toUpperCase();
    const successPayment = payments.find(
      (p) => String(p?.payment_status || '').toUpperCase() === 'SUCCESS'
    );
    const isCod =
      String(successPayment?.payment_group || '').toLowerCase() === 'cod' ||
      Boolean(successPayment?.payment_method?.cod);
    const isConfirmed = cfOrderStatus === 'PAID' || Boolean(successPayment);

    if (isConfirmed) {
      const extendedOrder = await fetchPgOrderExtended(orderId).catch(() => null);
      const cashfreeShipping = extractCashfreeShipping({ extendedOrder, cfOrder });
      const updated = confirmCompletedOrder(orderId, {
        cashfreePaymentId: String(successPayment?.cf_payment_id || cfOrder?.cf_order_id || ''),
        isCod,
        cashfreeShipping,
      });
      await Promise.allSettled([
        syncOrderToShiprocketIfReady(orderId),
        sendMetaCapiPurchaseIfReady(orderId),
      ]);
      const savedShipping = JSON.parse(updated?.shipping_json || '{}');
      const customerEmail = String(
        savedShipping?.email ||
          cfOrder?.customer_details?.customer_email ||
          user?.email ||
          ''
      ).trim();

      return NextResponse.json({
        ok: true,
        verified: true,
        mode: updated?.payment_method === 'cashfree_pg' ? 'pg' : 'occ',
        isCod,
        orderId,
        orderStatus: isCod ? 'COD' : 'PAID',
        finalTotal: updated?.final_total || Number(cfOrder?.order_amount || 0),
        items: JSON.parse(updated?.items_json || '[]'),
        customerEmail,
        fulfillmentStatus:
          updated?.status ||
          (isCod ? 'Confirmed (COD) • Packing in Ahmedabad' : 'Confirmed • Packing in Ahmedabad'),
        shippingDetails: savedShipping,
        ...(user ? getAccountSnapshot(user.id) : {}),
      });
    }

    if (['EXPIRED', 'TERMINATED', 'FAILED'].includes(cfOrderStatus)) {
      db.prepare(
        "UPDATE orders SET payment_status = ?, status = 'Payment Failed' WHERE id = ? AND payment_status NOT IN ('PAID', 'COD')"
      ).run(cfOrderStatus, orderId);
    }

    return NextResponse.json({
      ok: true,
      verified: false,
      mode: 'occ',
      orderId,
      orderStatus: cfOrderStatus || 'ACTIVE',
    });
  } catch (err) {
    console.error('Cashfree verify error:', err);
    return NextResponse.json(
      { ok: false, error: err.message || 'Unable to verify payment status.' },
      { status: err.status || 500 }
    );
  }
}

