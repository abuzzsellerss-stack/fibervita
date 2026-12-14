import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db';
import { getSessionUser } from '../../../../lib/auth';
import {
  assertCashfreeCredentials,
  resolveSiteOrigin,
  buildCashfreeCartDetails,
  isOccUnsupportedError,
  createPgOrder,
  ensureCashfreePlan,
  createCashfreeSubscription,
} from '../../../../lib/cashfree';
import {
  calculateServerOrderPricing,
  normalizeIndianPhone,
} from '../../../../lib/checkoutFulfillment';
import { buildServerOrderAttribution } from '../../../../lib/metaCapi';

export async function POST(request) {
  try {
    const user = await getSessionUser();
    const body = await request.json();
    const items = Array.isArray(body?.items) ? body.items : [];
    const shippingDetails = body?.shippingDetails || {};
    const offerCode = body?.offerCode || '';
    const forceStandardPg = Boolean(body?.forceStandardPg);

    if (items.length === 0) {
      return NextResponse.json({ ok: false, error: 'Bag cannot be empty.' }, { status: 400 });
    }

    const pricing = calculateServerOrderPricing({ items, offerCode });
    const name = String(shippingDetails.name || user?.name || '').trim();
    const email = String(shippingDetails.email || user?.email || '').trim().toLowerCase();
    const phone = normalizeIndianPhone(shippingDetails.phone || user?.phone || '');
    const address = String(shippingDetails.address || '').trim();

    if (!/^\d{10}$/.test(phone)) {
      return NextResponse.json(
        { ok: false, error: 'Please enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }

    if (pricing.hasSubscription || forceStandardPg) {
      if (!name || name.length < 2) {
        return NextResponse.json({ ok: false, error: 'Please enter your full name.' }, { status: 400 });
      }
      if (!email || !email.includes('@')) {
        return NextResponse.json(
          { ok: false, error: 'A valid email address is required for Cashfree payment receipts.' },
          { status: 400 }
        );
      }
      if (!address || address.length < 6) {
        return NextResponse.json(
          { ok: false, error: 'Please enter your complete delivery address and pincode.' },
          { status: 400 }
        );
      }
    }

    const cfg = assertCashfreeCredentials();
    const origin = resolveSiteOrigin(request);
    const notifyUrl = origin.startsWith('https://')
      ? `${origin}/api/cashfree/webhook`
      : undefined;

    const db = getDb();
    const orderId = `FV-${crypto.randomInt(100000, 999999)}`;
    const now = new Date().toISOString();
    const customer = {
      id: user ? user.id : `guest_${phone}`,
      name,
      email,
      phone,
    };

    const cleanShipping = {
      ...(name ? { name } : {}),
      ...(email ? { email } : {}),
      phone,
      ...(address ? { address } : {}),
    };
    const attributionJson = JSON.stringify(buildServerOrderAttribution(body?.attribution, request));

    if (!pricing.hasSubscription) {
      const useOcc = !forceStandardPg;
      const cartDetails = buildCashfreeCartDetails({
        orderId,
        normalizedItems: pricing.normalizedItems,
        origin,
      });

      db.prepare(
        `INSERT INTO orders (
           id, user_id, guest_name, guest_phone, items_json, mrp_subtotal, discount_total, final_total,
           payment_method, payment_status, cashfree_order_id, status, shipping_json, attribution_json, created_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?, ?, ?, ?)`
      ).run(
        orderId,
        user ? user.id : null,
        name || 'Cashfree Shopper',
        phone,
        JSON.stringify(pricing.normalizedItems),
        pricing.mrpSubtotal,
        pricing.discountTotal,
        pricing.finalTotal,
        useOcc ? 'cashfree_occ' : 'cashfree_pg',
        orderId,
        useOcc ? 'Awaiting 1-Click Checkout' : 'Awaiting Online Payment',
        JSON.stringify(cleanShipping),
        attributionJson,
        now
      );

      let pgOrder;
      try {
        pgOrder = await createPgOrder({
          orderId,
          amount: pricing.finalTotal,
          customer,
          returnUrl: `${origin}/checkout/return?order_id=${encodeURIComponent(orderId)}`,
          notifyUrl,
          cartDetails,
          oneClickCheckout: useOcc,
        });
      } catch (err) {
        db.prepare('DELETE FROM orders WHERE id = ?').run(orderId);
        if (useOcc && isOccUnsupportedError(err)) {
          return NextResponse.json(
            {
              ok: false,
              occNotEnabled: true,
              error:
                'One-Click Checkout is not yet active on your Cashfree Merchant account. Enter delivery details to continue with standard Cashfree checkout, or enable OCC in Cashfree Dashboard.',
            },
            { status: 422 }
          );
        }
        throw err;
      }

      db.prepare('UPDATE orders SET payment_session_id = ? WHERE id = ?').run(
        pgOrder.payment_session_id || '',
        orderId
      );

      return NextResponse.json({
        ok: true,
        mode: useOcc ? 'occ' : 'pg',
        orderId,
        cashfreeMode: cfg.env,
        paymentSessionId: pgOrder.payment_session_id,
        amount: pricing.finalTotal,
      });
    }

    // Monthly Auto-Ship Flow: Cashfree Subscriptions / e-Mandate AutoPay API
    const recurringAmount = Math.max(1, pricing.monthlyRecurringTotal || pricing.finalTotal);
    const planId = `fv_monthly_${recurringAmount}`;
    await ensureCashfreePlan({
      planId,
      planName: `FIBERVITA Monthly ₹${recurringAmount}`,
      amount: recurringAmount,
    });

    const subscriptionId = `FVSUB_${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
    const cfSub = await createCashfreeSubscription({
      subscriptionId,
      planId,
      customer,
      authAmount: pricing.finalTotal,
      returnUrl: `${origin}/checkout/return?subscription_id=${encodeURIComponent(subscriptionId)}&order_id=${encodeURIComponent(orderId)}`,
      notifyUrl,
    });

    db.prepare(
      `INSERT INTO orders (
         id, user_id, guest_name, guest_phone, items_json, mrp_subtotal, discount_total, final_total,
         payment_method, payment_status, cashfree_order_id, payment_session_id, status, shipping_json, attribution_json, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'cashfree_subscription', 'PENDING', ?, ?, 'Awaiting AutoPay Mandate', ?, ?, ?)`
    ).run(
      orderId,
      user ? user.id : null,
      name,
      phone,
      JSON.stringify(pricing.normalizedItems),
      pricing.mrpSubtotal,
      pricing.discountTotal,
      pricing.finalTotal,
      subscriptionId,
      cfSub.subscription_session_id || '',
      JSON.stringify(cleanShipping),
      attributionJson,
      now
    );

    if (user) {
      const subItems = pricing.normalizedItems.filter((i) => i.isSubscription);
      for (const item of subItems) {
        db.prepare(
          `INSERT INTO subscriptions (
             id, user_id, product_id, product_name, short_title, price, subscribed_price,
             sachets, image, quantity, status, cashfree_subscription_id, cashfree_plan_id,
             auth_status, next_delivery_date, cadence_days, created_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_auth', ?, ?, 'INITIALIZED', '', 30, ?)`
        ).run(
          `sub_${crypto.randomUUID().slice(0, 8)}`,
          user.id,
          item.id,
          item.name,
          item.shortTitle,
          item.price,
          item.unitPaid,
          item.sachets,
          item.image,
          item.quantity,
          subscriptionId,
          planId,
          now
        );
      }
    }

    return NextResponse.json({
      ok: true,
      mode: 'subscription',
      orderId,
      subscriptionId,
      cashfreeMode: cfg.env,
      subscriptionSessionId: cfSub.subscription_session_id,
      amount: pricing.finalTotal,
      monthlyAmount: recurringAmount,
    });
  } catch (err) {
    console.error('Cashfree checkout POST error:', err);
    return NextResponse.json(
      { ok: false, error: err.message || 'Unable to start Cashfree checkout.' },
      { status: err.status || 500 }
    );
  }
}
