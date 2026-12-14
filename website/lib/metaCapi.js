import crypto from 'node:crypto';
import { getMetaSku } from './meta';

const META_CAPI_API_VERSION = 'v21.0';

function sha256Normalized(value) {
  const clean = String(value || '').trim().toLowerCase();
  if (!clean) return undefined;
  return crypto.createHash('sha256').update(clean).digest('hex');
}

function normalizePhoneForCapi(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return digits;
}

function splitName(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: '', lastName: '' };
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

/**
 * Sanitize client attribution payload alongside server request headers for order storage & CAPI.
 */
export function buildServerOrderAttribution(clientAttribution = {}, request = null) {
  const safe = {};
  const allowedKeys = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'utm_id',
    'fbclid',
    'gclid',
    'fbp',
    'fbc',
    'landing_page',
    'referrer',
    'captured_at',
  ];

  if (clientAttribution && typeof clientAttribution === 'object') {
    for (const key of allowedKeys) {
      const val = String(clientAttribution[key] || '').trim();
      if (val) safe[key] = val.slice(0, 300);
    }
  }

  if (request?.headers) {
    const forwardedFor = request.headers.get('x-forwarded-for') || '';
    const clientIp =
      forwardedFor.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      '';
    const userAgent = request.headers.get('user-agent') || '';
    if (clientIp) safe.client_ip_address = clientIp.slice(0, 64);
    if (userAgent) safe.client_user_agent = userAgent.slice(0, 500);
  }

  return safe;
}

/**
 * Send a deduplicated server-side Purchase event to Meta Conversions API (CAPI).
 * Uses the same `order.id` as client `fbq('track', 'Purchase', ..., { eventID })`.
 */
export async function sendMetaCapiPurchase(order, db) {
  const pixelId = String(
    process.env.NEXT_PUBLIC_META_PIXEL_ID || process.env.META_PIXEL_ID || ''
  )
    .replace(/\D/g, '')
    .trim();
  const accessToken = String(process.env.META_CAPI_ACCESS_TOKEN || '').trim();

  if (!pixelId || !accessToken || !order?.id) {
    return { sent: false, reason: 'not_configured' };
  }

  const nowIso = new Date().toISOString();
  const claim = db
    .prepare("UPDATE orders SET capi_purchase_sent_at = ? WHERE id = ? AND capi_purchase_sent_at = ''")
    .run(nowIso, order.id);

  if (!claim || claim.changes === 0) {
    return { sent: false, reason: 'already_sent' };
  }

  try {
    const shipping = JSON.parse(order.shipping_json || '{}');
    const attribution = JSON.parse(order.attribution_json || '{}');
    const items = JSON.parse(order.items_json || '[]');

    const { firstName, lastName } = splitName(shipping.name || order.guest_name || '');
    const emailHash = sha256Normalized(shipping.email || '');
    const phoneHash = sha256Normalized(normalizePhoneForCapi(shipping.phone || order.guest_phone || ''));
    const fnHash = sha256Normalized(firstName);
    const lnHash = sha256Normalized(lastName);
    const cityHash = sha256Normalized(shipping.city || '');
    const stateHash = sha256Normalized(shipping.state || '');
    const zipHash = sha256Normalized(shipping.pincode || '');
    const countryHash = sha256Normalized('in');
    const externalIdHash = sha256Normalized(order.user_id || order.guest_phone || order.id);

    const userData = {
      ...(emailHash ? { em: [emailHash] } : {}),
      ...(phoneHash ? { ph: [phoneHash] } : {}),
      ...(fnHash ? { fn: [fnHash] } : {}),
      ...(lnHash ? { ln: [lnHash] } : {}),
      ...(cityHash ? { ct: [cityHash] } : {}),
      ...(stateHash ? { st: [stateHash] } : {}),
      ...(zipHash ? { zp: [zipHash] } : {}),
      ...(countryHash ? { country: [countryHash] } : {}),
      ...(externalIdHash ? { external_id: [externalIdHash] } : {}),
      ...(attribution.fbp ? { fbp: attribution.fbp } : {}),
      ...(attribution.fbc ? { fbc: attribution.fbc } : {}),
      ...(attribution.client_ip_address ? { client_ip_address: attribution.client_ip_address } : {}),
      ...(attribution.client_user_agent ? { client_user_agent: attribution.client_user_agent } : {}),
    };

    const contents = (Array.isArray(items) ? items : []).map((item) => ({
      id: getMetaSku(item.slug || item.id),
      quantity: Math.max(1, Number(item.quantity) || 1),
      item_price: Number(item.unitPaid || item.price || 820),
    }));

    const siteUrl = String(process.env.NEXT_PUBLIC_SITE_URL || 'https://shop.fibervita.in').replace(/\/+$/, '');
    const eventSourceUrl = attribution.landing_page
      ? `${siteUrl}${attribution.landing_page.startsWith('/') ? attribution.landing_page : `/${attribution.landing_page}`}`
      : `${siteUrl}/checkout/return?order_id=${encodeURIComponent(order.id)}`;

    const payload = {
      data: [
        {
          event_name: 'Purchase',
          event_time: Math.floor(Date.now() / 1000),
          event_id: String(order.id),
          action_source: 'website',
          event_source_url: eventSourceUrl,
          user_data: userData,
          custom_data: {
            currency: 'INR',
            value: Number(order.final_total || 0),
            order_id: String(order.id),
            content_type: 'product',
            content_ids: contents.length ? contents.map((c) => c.id) : ['FV-ORANGE', 'FV-STRAWBERRY', 'FV-PLAIN'],
            ...(contents.length ? { contents } : {}),
            num_items: contents.reduce((sum, c) => sum + c.quantity, 0) || 1,
          },
        },
      ],
      ...(process.env.META_CAPI_TEST_EVENT_CODE
        ? { test_event_code: String(process.env.META_CAPI_TEST_EVENT_CODE).trim() }
        : {}),
    };

    const endpoint = `https://graph.facebook.com/${META_CAPI_API_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(accessToken)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Meta CAPI Purchase HTTP error:', res.status, errText.slice(0, 300));
      db.prepare("UPDATE orders SET capi_purchase_sent_at = '' WHERE id = ?").run(order.id);
      return { sent: false, reason: `http_${res.status}` };
    }

    const result = await res.json();
    return { sent: true, eventsReceived: result?.events_received || 1 };
  } catch (err) {
    console.error('Meta CAPI Purchase dispatch failed:', err?.message || err);
    db.prepare("UPDATE orders SET capi_purchase_sent_at = '' WHERE id = ?").run(order.id);
    return { sent: false, reason: 'exception' };
  }
}

