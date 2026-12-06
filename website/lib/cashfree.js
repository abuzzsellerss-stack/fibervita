import crypto from 'node:crypto';

export const CASHFREE_API_VERSION = '2025-01-01';

export function getCashfreeConfig() {
  const env = (process.env.CASHFREE_ENV || 'production').trim().toLowerCase() === 'sandbox'
    ? 'sandbox'
    : 'production';
  const appId = (process.env.CASHFREE_APP_ID || '').trim();
  const secretKey = (process.env.CASHFREE_SECRET_KEY || '').trim();
  const apiBase =
    env === 'sandbox'
      ? 'https://sandbox.cashfree.com/pg'
      : 'https://api.cashfree.com/pg';

  return { env, appId, secretKey, apiBase, apiVersion: CASHFREE_API_VERSION };
}

export function assertCashfreeCredentials() {
  const cfg = getCashfreeConfig();
  if (!cfg.appId || !cfg.secretKey) {
    const err = new Error(
      'Cashfree credentials are not configured. Set CASHFREE_APP_ID and CASHFREE_SECRET_KEY in website/.env.local.'
    );
    err.status = 503;
    throw err;
  }
  return cfg;
}

export function resolveSiteOrigin(request) {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/$/, '');
  if (configured) return configured;
  const proto = request.headers.get('x-forwarded-proto') || 'http';
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

export async function cashfreeRequest(path, { method = 'GET', body } = {}) {
  const cfg = assertCashfreeCredentials();
  const res = await fetch(`${cfg.apiBase}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'x-api-version': cfg.apiVersion,
      'x-client-id': cfg.appId,
      'x-client-secret': cfg.secretKey,
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });

  const text = await res.text();
  let json = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { message: text };
  }

  if (!res.ok) {
    const err = new Error(json?.message || json?.error || `Cashfree API failed (${res.status})`);
    err.status = res.status;
    err.details = json;
    throw err;
  }

  return json;
}

export function verifyCashfreeWebhookSignature(signature, rawBody, timestamp) {
  if (!signature || !rawBody || !timestamp) return false;
  const cfg = getCashfreeConfig();
  if (!cfg.secretKey) return false;

  const signedPayload = `${timestamp}${rawBody}`;
  const computed = crypto
    .createHmac('sha256', cfg.secretKey)
    .update(signedPayload)
    .digest('base64');

  const sigBuf = Buffer.from(String(signature));
  const compBuf = Buffer.from(computed);
  if (sigBuf.length !== compBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, compBuf);
}

export function buildCashfreeCartDetails({ orderId, normalizedItems, origin }) {
  const safeOrigin = String(origin || '').replace(/\/$/, '');
  return {
    cart_id: orderId,
    cart_items: normalizedItems.map((item) => ({
      item_id: String(item.id),
      item_name: String(item.name || item.shortTitle || 'FIBERVITA Psyllium Husk').slice(0, 100),
      item_description: `${item.shortTitle || 'FIBERVITA'} (${item.sachets || '30 Sachets'})`.slice(0, 200),
      ...(item.image
        ? { item_image_url: item.image.startsWith('http') ? item.image : `${safeOrigin}${item.image}` }
        : {}),
      ...(item.id ? { item_details_url: `${safeOrigin}/${item.id}` } : {}),
      item_original_unit_price: Number(item.price),
      item_discounted_unit_price: Number(item.unitPaid || item.price),
      item_quantity: Number(item.quantity || 1),
      item_currency: 'INR',
    })),
  };
}

export function isOccUnsupportedError(err) {
  if (!err || (err.status !== 400 && err.status !== 403)) return false;
  const msg = `${err.message || ''} ${JSON.stringify(err.details || '')}`.toLowerCase();
  return (
    msg.includes('one_click_checkout') ||
    msg.includes('one click') ||
    msg.includes('cart_details') ||
    msg.includes('products')
  );
}

export async function createPgOrder({
  orderId,
  amount,
  customer,
  returnUrl,
  notifyUrl,
  cartDetails,
  oneClickCheckout = false,
}) {
  const customerDetails = {
    customer_id: customer.id,
    customer_phone: customer.phone,
  };
  if (customer.name) customerDetails.customer_name = customer.name;
  if (customer.email) customerDetails.customer_email = customer.email;

  return cashfreeRequest('/orders', {
    method: 'POST',
    body: {
      order_id: orderId,
      order_amount: Number(amount),
      order_currency: 'INR',
      customer_details: customerDetails,
      order_meta: {
        return_url: returnUrl,
        ...(notifyUrl ? { notify_url: notifyUrl } : {}),
      },
      ...(oneClickCheckout
        ? {
            products: {
              one_click_checkout: {
                enabled: true,
                conditions: [
                  {
                    action: 'ALLOW',
                    values: ['checkoutCollectAddress', 'checkoutAuthenticate'],
                    key: 'features',
                  },
                ],
              },
            },
          }
        : {}),
      ...(cartDetails ? { cart_details: cartDetails } : {}),
      order_note: 'FIBERVITA Daily Prebiotic Psyllium Husk Order',
    },
  });
}

export async function fetchPgOrder(orderId) {
  return cashfreeRequest(`/orders/${encodeURIComponent(orderId)}`, { method: 'GET' });
}

export async function fetchPgOrderExtended(orderId) {
  try {
    return await cashfreeRequest(`/orders/${encodeURIComponent(orderId)}/extended`, { method: 'GET' });
  } catch (err) {
    if (err.status === 404 || err.status === 400) return null;
    throw err;
  }
}

export async function fetchPgOrderPayments(orderId) {
  try {
    const res = await cashfreeRequest(`/orders/${encodeURIComponent(orderId)}/payments`, { method: 'GET' });
    return Array.isArray(res) ? res : [];
  } catch (err) {
    if (err.status === 404) return [];
    throw err;
  }
}

export async function ensureCashfreePlan({ planId, planName, amount }) {
  try {
    return await cashfreeRequest('/plans', {
      method: 'POST',
      body: {
        plan_id: planId,
        plan_name: planName.slice(0, 40),
        plan_type: 'PERIODIC',
        plan_currency: 'INR',
        plan_amount: Number(amount),
        plan_max_amount: Number(amount),
        plan_intervals: 1,
        plan_interval_type: 'MONTH',
        plan_note: 'FIBERVITA 15% OFF Monthly Auto-Ship',
      },
    });
  } catch (err) {
    if (err.status === 409) {
      return { plan_id: planId, alreadyExists: true };
    }
    throw err;
  }
}

export async function createCashfreeSubscription({
  subscriptionId,
  planId,
  customer,
  authAmount,
  returnUrl,
  notifyUrl,
}) {
  return cashfreeRequest('/subscriptions', {
    method: 'POST',
    body: {
      subscription_id: subscriptionId,
      customer_details: {
        customer_name: customer.name,
        customer_email: customer.email,
        customer_phone: customer.phone,
      },
      plan_details: {
        plan_id: planId,
      },
      authorization_details: {
        authorization_amount: Number(authAmount),
        payment_methods: ['upi', 'card', 'enach'],
      },
      subscription_meta: {
        return_url: returnUrl,
        ...(notifyUrl ? { notify_url: notifyUrl } : {}),
      },
      subscription_note: 'FIBERVITA Monthly Gut Ritual Plan (15% OFF)',
    },
  });
}

export async function fetchCashfreeSubscription(subscriptionId) {
  return cashfreeRequest(`/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    method: 'GET',
  });
}

export async function manageCashfreeSubscription(subscriptionId, action) {
  return cashfreeRequest(`/subscriptions/${encodeURIComponent(subscriptionId)}/manage`, {
    method: 'POST',
    body: {
      subscription_id: subscriptionId,
      action,
    },
  });
}

