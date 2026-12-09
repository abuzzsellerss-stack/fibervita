import { getDb } from './db';

export function getAccountSnapshot(userId) {
  const db = getDb();

  const addresses = db
    .prepare(
      `SELECT id, label, name, phone, address, is_default, created_at
       FROM addresses WHERE user_id = ?
       ORDER BY is_default DESC, created_at DESC`
    )
    .all(userId)
    .map((a) => ({
      id: a.id,
      label: a.label,
      name: a.name,
      phone: a.phone,
      address: a.address,
      isDefault: Boolean(a.is_default),
      createdAt: a.created_at,
    }));

  const orders = db
    .prepare(
      `SELECT id, items_json, mrp_subtotal, discount_total, final_total, payment_method, payment_status, cashfree_payment_id, status, tracking_note, shipping_json,
              shiprocket_order_id, shiprocket_shipment_id, shiprocket_awb, shiprocket_courier, shiprocket_tracking_url, shiprocket_status, shiprocket_scans_json, created_at
       FROM orders WHERE user_id = ?
       ORDER BY created_at DESC`
    )
    .all(userId)
    .map((o) => ({
      id: o.id,
      items: JSON.parse(o.items_json || '[]'),
      mrpSubtotal: o.mrp_subtotal,
      discountTotal: o.discount_total,
      finalTotal: o.final_total,
      paymentMethod: o.payment_method,
      paymentStatus: o.payment_status || 'PAID',
      cashfreePaymentId: o.cashfree_payment_id || '',
      status: o.status,
      trackingNote: o.tracking_note || '',
      shippingDetails: JSON.parse(o.shipping_json || '{}'),
      shiprocketOrderId: o.shiprocket_order_id || '',
      shiprocketShipmentId: o.shiprocket_shipment_id || '',
      shiprocketAwb: o.shiprocket_awb || '',
      shiprocketCourier: o.shiprocket_courier || '',
      shiprocketTrackingUrl: o.shiprocket_tracking_url || '',
      shiprocketStatus: o.shiprocket_status || '',
      shiprocketScans: JSON.parse(o.shiprocket_scans_json || '[]'),
      createdAt: o.created_at,
    }));

  const subscriptions = db
    .prepare(
      `SELECT id, product_id, product_name, short_title, price, subscribed_price, sachets, image, quantity, status, auth_status, cashfree_subscription_id, next_delivery_date, cadence_days, created_at
       FROM subscriptions WHERE user_id = ?
       ORDER BY created_at DESC`
    )
    .all(userId)
    .map((s) => ({
      id: s.id,
      productId: s.product_id,
      productName: s.product_name,
      shortTitle: s.short_title,
      price: s.price,
      subscribedPrice: s.subscribed_price,
      sachets: s.sachets,
      image: s.image,
      quantity: s.quantity,
      status: s.status,
      authStatus: s.auth_status || 'ACTIVE',
      cashfreeSubscriptionId: s.cashfree_subscription_id || '',
      nextDeliveryDate: s.next_delivery_date,
      cadenceDays: s.cadence_days,
      createdAt: s.created_at,
    }));

  return { addresses, orders, subscriptions };
}

