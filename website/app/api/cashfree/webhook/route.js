import { NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db';
import { fetchPgOrderExtended, verifyCashfreeWebhookSignature } from '../../../../lib/cashfree';
import {
  confirmCompletedOrder,
  extractCashfreeShipping,
  sendMetaCapiPurchaseIfReady,
  syncCashfreeSubscriptionStatus,
  syncOrderToShiprocketIfReady,
} from '../../../../lib/checkoutFulfillment';

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-webhook-signature') || '';
    const timestamp = request.headers.get('x-webhook-timestamp') || '';

    if (!verifyCashfreeWebhookSignature(signature, rawBody, timestamp)) {
      return NextResponse.json({ ok: false, error: 'Invalid webhook signature' }, { status: 401 });
    }

    const event = JSON.parse(rawBody || '{}');
    const eventType = String(event?.type || '').toUpperCase();
    const db = getDb();

    if (eventType === 'PAYMENT_SUCCESS_WEBHOOK' || eventType === 'ORDER_PAID') {
      const orderId = event?.data?.order?.order_id;
      const cfPaymentId = String(event?.data?.payment?.cf_payment_id || '');
      const paymentGroup = String(event?.data?.payment?.payment_group || '').toLowerCase();
      const isCod = paymentGroup === 'cod' || Boolean(event?.data?.payment?.payment_method?.cod);
      if (orderId) {
        const extendedOrder = await fetchPgOrderExtended(orderId).catch(() => null);
        const cashfreeShipping = extractCashfreeShipping({
          extendedOrder,
          webhookData: event?.data,
        });
        confirmCompletedOrder(orderId, {
          cashfreePaymentId: cfPaymentId,
          isCod,
          cashfreeShipping,
        });
        await Promise.allSettled([
          syncOrderToShiprocketIfReady(orderId),
          sendMetaCapiPurchaseIfReady(orderId),
        ]);
      }
    } else if (
      eventType === 'PAYMENT_FAILED_WEBHOOK' ||
      eventType === 'PAYMENT_USER_DROPPED_WEBHOOK'
    ) {
      const orderId = event?.data?.order?.order_id;
      if (orderId) {
        db.prepare(
          "UPDATE orders SET payment_status = 'FAILED', status = 'Payment Failed' WHERE id = ? AND payment_status NOT IN ('PAID', 'COD')"
        ).run(orderId);
      }
    } else if (eventType === 'SUBSCRIPTION_STATUS_CHANGED') {
      const subId = event?.data?.subscription_details?.subscription_id;
      const cfStatus = event?.data?.subscription_details?.subscription_status;
      if (subId) {
        syncCashfreeSubscriptionStatus(subId, { cfStatus });
      }
    } else if (eventType === 'SUBSCRIPTION_PAYMENT_SUCCESS') {
      const subId = event?.data?.subscription_id;
      const paymentId = String(event?.data?.cf_payment_id || event?.data?.payment_id || '');
      if (subId) {
        syncCashfreeSubscriptionStatus(subId, {
          cfStatus: 'ACTIVE',
          paymentId,
          confirmInitialOrder: true,
        });
      }
    } else if (eventType === 'SUBSCRIPTION_PAYMENT_FAILED') {
      const subId = event?.data?.subscription_id;
      if (subId) {
        syncCashfreeSubscriptionStatus(subId, { cfStatus: 'PAYMENT_FAILED' });
      }
    }

    return NextResponse.json({ ok: true, received: eventType });
  } catch (err) {
    console.error('Cashfree webhook error:', err);
    return NextResponse.json({ ok: false, error: 'Webhook processing failed' }, { status: 500 });
  }
}

