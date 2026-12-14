import crypto from 'node:crypto';
import { getDb, listProducts, listPromoOffers } from './db';
import { getSubscribedUnitPrice } from './catalog';
import { createShiprocketOrder, isShiprocketConfigured } from './shiprocket';
import { sendMetaCapiPurchase } from './metaCapi';

function addDaysIso(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function normalizeIndianPhone(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length > 10) return digits.slice(-10);
  return digits;
}

export function calculateServerOrderPricing({ items, offerCode }) {
  const catalog = listProducts({ includeInactive: false });
  const offers = listPromoOffers({ includeInactive: false });

  const normalizedItems = [];
  let totalItems = 0;
  let mrpSubtotal = 0;
  let subscriptionDiscount = 0;
  let monthlyRecurringTotal = 0;

  for (const raw of items) {
    const product = catalog.find((p) => p.id === raw.id);
    if (!product) {
      const err = new Error(`Product "${raw.id || 'unknown'}" is unavailable.`);
      err.status = 400;
      throw err;
    }
    const qty = Math.max(1, Math.min(10, Math.round(Number(raw.quantity) || 1)));
    if (Number(product.stock) < qty) {
      const err = new Error(`Only ${product.stock} box(es) left for ${product.shortTitle}.`);
      err.status = 400;
      throw err;
    }

    const isSub = Boolean(raw.isSubscription);
    const subUnit = getSubscribedUnitPrice(product.price);
    const unitPaid = isSub ? subUnit : product.price;

    totalItems += qty;
    mrpSubtotal += product.price * qty;
    if (isSub) {
      subscriptionDiscount += (product.price - subUnit) * qty;
      monthlyRecurringTotal += subUnit * qty;
    }

    normalizedItems.push({
      id: product.id,
      name: product.name,
      shortTitle: product.shortTitle,
      price: product.price,
      sachets: product.sachets,
      image: product.image,
      quantity: qty,
      isSubscription: isSub,
      unitPaid,
    });
  }

  const subtotalAfterSub = mrpSubtotal - subscriptionDiscount;
  const cleanCode = String(offerCode || '').trim().toUpperCase();
  const appliedOffer = cleanCode
    ? offers.find((o) => o.code === cleanCode && totalItems >= o.minQty) || null
    : null;
  const offerDiscount = appliedOffer ? Math.min(subtotalAfterSub, appliedOffer.discountAmount) : 0;
  const finalTotal = Math.max(1, subtotalAfterSub - offerDiscount);
  const discountTotal = subscriptionDiscount + offerDiscount;

  return {
    normalizedItems,
    totalItems,
    mrpSubtotal,
    subscriptionDiscount,
    offerDiscount,
    discountTotal,
    finalTotal,
    monthlyRecurringTotal,
    hasSubscription: normalizedItems.some((i) => i.isSubscription),
    appliedOfferCode: appliedOffer ? appliedOffer.code : null,
  };
}

export function formatCashfreeAddress(shippingAddress) {
  if (!shippingAddress || typeof shippingAddress !== 'object') return '';
  const lineParts = [
    shippingAddress.address_line_one || shippingAddress.addressLine1 || shippingAddress.address,
    shippingAddress.address_line_two || shippingAddress.addressLine2,
    shippingAddress.city,
    shippingAddress.state,
  ]
    .map((v) => String(v || '').trim())
    .filter(Boolean);
  const pincode = String(shippingAddress.pincode || shippingAddress.postal_code || '').trim();
  if (lineParts.length === 0 && !pincode) return '';
  return pincode ? `${lineParts.join(', ')} - ${pincode}` : lineParts.join(', ');
}

export function extractCashfreeShipping({ extendedOrder, cfOrder, webhookData } = {}) {
  const addr =
    extendedOrder?.shipping_address ||
    webhookData?.shipping_address ||
    webhookData?.customer_details?.shipping_address ||
    null;
  const cust =
    extendedOrder?.customer_details ||
    webhookData?.customer_details ||
    cfOrder?.customer_details ||
    {};

  const formattedAddress = formatCashfreeAddress(addr);
  const phone = normalizeIndianPhone(addr?.phone || cust?.customer_phone || '');
  const name = String(addr?.name || cust?.customer_name || '').trim();
  const email = String(cust?.customer_email || '').trim().toLowerCase();

  if (!formattedAddress && !name && !phone && !email) return null;

  return {
    ...(name ? { name } : {}),
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    ...(formattedAddress ? { address: formattedAddress } : {}),
    ...(addr?.city ? { city: String(addr.city).trim() } : {}),
    ...(addr?.state ? { state: String(addr.state).trim() } : {}),
    ...(addr?.pincode ? { pincode: String(addr.pincode).trim() } : {}),
    ...(formattedAddress ? { source: 'cashfree_occ' } : {}),
  };
}

/**
 * Idempotently marks a Prepaid or Cash-on-Delivery order as confirmed, decrements
 * product stock once, enriches shipping details from Cashfree OCC Extended Order,
 * and saves any newly collected customer address.
 */
export function confirmCompletedOrder(
  orderId,
  { cashfreePaymentId = '', isCod = false, cashfreeShipping = null } = {}
) {
  const db = getDb();
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!order) return null;

  const now = new Date().toISOString();
  const alreadyConfirmed = ['PAID', 'COD'].includes(order.payment_status);
  const items = JSON.parse(order.items_json || '[]');
  const prevShipping = JSON.parse(order.shipping_json || '{}');
  const mergedShipping = {
    ...prevShipping,
    ...(cashfreeShipping || {}),
  };

  const nextPaymentStatus = isCod ? 'COD' : 'PAID';
  const nextPaymentMethod = isCod ? 'cashfree_occ_cod' : order.payment_method;
  const nextOrderStatus = isCod
    ? 'Confirmed (COD) • Packing in Ahmedabad'
    : 'Confirmed • Packing in Ahmedabad';
  const nextGuestName = mergedShipping.name || order.guest_name || '';
  const nextGuestPhone = mergedShipping.phone || order.guest_phone || '';

  if (!alreadyConfirmed) {
    db.prepare(
      `UPDATE orders
       SET payment_status = ?,
           payment_method = ?,
           cashfree_payment_id = CASE WHEN ? != '' THEN ? ELSE cashfree_payment_id END,
           status = ?,
           guest_name = ?,
           guest_phone = ?,
           shipping_json = ?
       WHERE id = ?`
    ).run(
      nextPaymentStatus,
      nextPaymentMethod,
      cashfreePaymentId,
      cashfreePaymentId,
      nextOrderStatus,
      nextGuestName,
      nextGuestPhone,
      JSON.stringify(mergedShipping),
      orderId
    );

    const decStock = db.prepare(
      'UPDATE products SET stock = MAX(0, stock - ?), updated_at = ? WHERE id = ?'
    );
    for (const item of items) {
      if (item.id) {
        decStock.run(Number(item.quantity) || 1, now, item.id);
      }
    }

    if (order.user_id) {
      const addrText = String(mergedShipping.address || '').trim();
      if (addrText) {
        const existingAddrs = db
          .prepare('SELECT id, address FROM addresses WHERE user_id = ?')
          .all(order.user_id);
        const dup = existingAddrs.some(
          (a) => a.address.trim().toLowerCase() === addrText.toLowerCase()
        );
        if (!dup) {
          db.prepare(
            'INSERT INTO addresses (id, user_id, label, name, phone, address, is_default, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
          ).run(
            `addr_${crypto.randomUUID().slice(0, 8)}`,
            order.user_id,
            isCod ? 'Cashfree OCC Address' : 'Checkout Saved',
            String(nextGuestName),
            String(nextGuestPhone),
            addrText,
            existingAddrs.length === 0 ? 1 : 0,
            now
          );
        }
      }
    }
  } else if (cashfreeShipping && !prevShipping.address && mergedShipping.address) {
    db.prepare(
      'UPDATE orders SET guest_name = ?, guest_phone = ?, shipping_json = ? WHERE id = ?'
    ).run(nextGuestName, nextGuestPhone, JSON.stringify(mergedShipping), orderId);
  }

  return db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
}

/**
 * Idempotently dispatches a server-side Meta CAPI Purchase event for a confirmed order.
 */
export async function sendMetaCapiPurchaseIfReady(orderId) {
  if (!orderId) return null;
  const db = getDb();
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!order || !['PAID', 'COD'].includes(order.payment_status)) return null;
  return sendMetaCapiPurchase(order, db);
}

/**
 * Backward-compatible alias for prepaid/mandate confirmation callers.
 */
export function confirmPaidOrder(orderId, opts = {}) {
  return confirmCompletedOrder(orderId, { ...opts, isCod: false });
}

/**
 * Idempotently activates local subscription rows linked to a Cashfree subscription_id
 * and marks any waiting initial order as PAID once authorized/paid.
 */
export function syncCashfreeSubscriptionStatus(
  cfSubId,
  { cfStatus = '', paymentId = '', confirmInitialOrder = false } = {}
) {
  const db = getDb();
  const normalizedCf = String(cfStatus || '').toUpperCase();

  let nextLocalStatus = null;
  if (['ACTIVE', 'AUTHENTICATED', 'BANK_APPROVAL_PENDING'].includes(normalizedCf)) {
    nextLocalStatus = 'active';
  } else if (['PAUSED', 'CUSTOMER_PAUSED', 'ON_HOLD'].includes(normalizedCf)) {
    nextLocalStatus = 'paused';
  } else if (['CANCELLED', 'CUSTOMER_CANCELLED', 'EXPIRED', 'COMPLETED'].includes(normalizedCf)) {
    nextLocalStatus = 'cancelled';
  }

  if (nextLocalStatus || normalizedCf) {
    db.prepare(
      `UPDATE subscriptions
       SET status = COALESCE(?, status),
           auth_status = CASE WHEN ? != '' THEN ? ELSE auth_status END,
           next_delivery_date = CASE WHEN ? = 'active' AND next_delivery_date = '' THEN ? ELSE next_delivery_date END
       WHERE cashfree_subscription_id = ?`
    ).run(nextLocalStatus, normalizedCf, normalizedCf, nextLocalStatus, addDaysIso(30), cfSubId);
  }

  if (confirmInitialOrder || nextLocalStatus === 'active') {
    const linkedOrder = db
      .prepare('SELECT id FROM orders WHERE cashfree_order_id = ?')
      .get(cfSubId);
    if (linkedOrder) {
      confirmPaidOrder(linkedOrder.id, { cashfreePaymentId: paymentId });
    }
  }
}

/**
 * Idempotently pushes a confirmed order to Shiprocket as a draft order so Admin
 * can review and click Assign Courier & Print Label. Never throws to callers.
 */
export async function syncOrderToShiprocketIfReady(orderId) {
  if (!orderId || !isShiprocketConfigured()) return null;

  const db = getDb();
  const claimed = db
    .prepare(
      "UPDATE orders SET shiprocket_order_id = 'SYNCING' WHERE id = ? AND shiprocket_order_id = '' AND payment_status IN ('PAID', 'COD')"
    )
    .run(orderId);

  if (!claimed || claimed.changes === 0) {
    return db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  }

  try {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!order) return null;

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
  } catch (err) {
    console.warn(`Shiprocket auto-sync skipped/deferred for ${orderId}:`, err?.message || err);
    db.prepare("UPDATE orders SET shiprocket_order_id = '' WHERE id = ? AND shiprocket_order_id = 'SYNCING'").run(
      orderId
    );
  }

  return db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
}

