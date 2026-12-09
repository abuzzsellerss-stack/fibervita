import { getDb, listProducts, listPromoOffers } from '../../../../lib/db';
import { requireAdmin, isAdminUser } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const db = getDb();

    const orders = db
      .prepare(
        `SELECT o.id, o.user_id, o.guest_name, o.guest_phone, o.items_json, o.mrp_subtotal,
                o.discount_total, o.final_total, o.payment_method, o.payment_status, o.status, o.tracking_note,
                o.shipping_json, o.shiprocket_order_id, o.shiprocket_shipment_id, o.shiprocket_awb,
                o.shiprocket_courier, o.shiprocket_label_url, o.shiprocket_tracking_url, o.shiprocket_status,
                o.shiprocket_scans_json, o.created_at,
                u.name AS account_name, u.email AS account_email, u.phone AS account_phone
         FROM orders o
         LEFT JOIN users u ON u.id = o.user_id
         ORDER BY o.created_at DESC`
      )
      .all()
      .map((o) => {
        const shipping = JSON.parse(o.shipping_json || '{}');
        return {
          id: o.id,
          userId: o.user_id,
          customerName: o.account_name || o.guest_name || shipping.name || 'Guest Customer',
          customerEmail: o.account_email || shipping.email || '',
          customerPhone: o.account_phone || o.guest_phone || shipping.phone || '',
          items: JSON.parse(o.items_json || '[]'),
          mrpSubtotal: o.mrp_subtotal,
          discountTotal: o.discount_total,
          finalTotal: o.final_total,
          paymentMethod: o.payment_method,
          paymentStatus: o.payment_status || 'PAID',
          status: o.status,
          trackingNote: o.tracking_note || '',
          shippingDetails: shipping,
          shiprocketOrderId: o.shiprocket_order_id || '',
          shiprocketShipmentId: o.shiprocket_shipment_id || '',
          shiprocketAwb: o.shiprocket_awb || '',
          shiprocketCourier: o.shiprocket_courier || '',
          shiprocketLabelUrl: o.shiprocket_label_url || '',
          shiprocketTrackingUrl: o.shiprocket_tracking_url || '',
          shiprocketStatus: o.shiprocket_status || '',
          shiprocketScans: JSON.parse(o.shiprocket_scans_json || '[]'),
          createdAt: o.created_at,
        };
      });

    const subscriptions = db
      .prepare(
        `SELECT s.id, s.user_id, s.product_id, s.product_name, s.short_title, s.price,
                s.subscribed_price, s.sachets, s.image, s.quantity, s.status,
                s.cashfree_subscription_id, s.auth_status,
                s.next_delivery_date, s.cadence_days, s.created_at,
                u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone
         FROM subscriptions s
         JOIN users u ON u.id = s.user_id
         ORDER BY s.created_at DESC`
      )
      .all()
      .map((s) => ({
        id: s.id,
        userId: s.user_id,
        customerName: s.customer_name || 'Member',
        customerEmail: s.customer_email || '',
        customerPhone: s.customer_phone || '',
        productId: s.product_id,
        productName: s.product_name,
        shortTitle: s.short_title,
        price: s.price,
        subscribedPrice: s.subscribed_price,
        sachets: s.sachets,
        image: s.image,
        quantity: s.quantity,
        status: s.status,
        cashfreeSubscriptionId: s.cashfree_subscription_id || '',
        authStatus: s.auth_status || 'ACTIVE',
        nextDeliveryDate: s.next_delivery_date,
        cadenceDays: s.cadence_days,
        createdAt: s.created_at,
      }));

    const addressRows = db
      .prepare(
        `SELECT id, user_id, label, name, phone, address, is_default
         FROM addresses ORDER BY is_default DESC, created_at DESC`
      )
      .all();

    const addressesByUser = new Map();
    for (const addr of addressRows) {
      const list = addressesByUser.get(addr.user_id) || [];
      list.push({
        id: addr.id,
        label: addr.label,
        name: addr.name,
        phone: addr.phone,
        address: addr.address,
        isDefault: Boolean(addr.is_default),
      });
      addressesByUser.set(addr.user_id, list);
    }

    const orderStatsByUser = new Map();
    for (const o of orders) {
      if (!o.userId || o.status === 'Cancelled') continue;
      const cur = orderStatsByUser.get(o.userId) || { count: 0, spent: 0 };
      cur.count += 1;
      cur.spent += Number(o.finalTotal || 0);
      orderStatsByUser.set(o.userId, cur);
    }

    const customers = db
      .prepare(
        `SELECT id, name, email, phone, role, created_at
         FROM users
         ORDER BY created_at DESC`
      )
      .all()
      .map((u) => {
        const stats = orderStatsByUser.get(u.id) || { count: 0, spent: 0 };
        const admin = isAdminUser(u);
        return {
          id: u.id,
          name: u.name,
          email: u.email || '',
          phone: u.phone || '',
          role: admin ? 'admin' : u.role || 'customer',
          isAdmin: admin,
          orderCount: stats.count,
          totalSpent: stats.spent,
          addresses: addressesByUser.get(u.id) || [],
          createdAt: u.created_at,
        };
      });

    const products = listProducts({ includeInactive: true });
    const promoOffers = listPromoOffers({ includeInactive: true });

    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((acc, o) => acc + Number(o.finalTotal || 0), 0);
    const activeSubs = subscriptions.filter((s) => s.status === 'active');
    const mrr = activeSubs.reduce(
      (acc, s) => acc + Number(s.subscribedPrice || 0) * Number(s.quantity || 1),
      0
    );
    const aov = validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;
    const lowStockCount = products.filter((p) => Number(p.stock) <= 20).length;

    return Response.json({
      kpis: {
        totalRevenue,
        ordersCount: orders.length,
        activeSubsCount: activeSubs.length,
        mrr,
        aov,
        customersCount: customers.length,
        lowStockCount,
      },
      orders,
      subscriptions,
      products,
      promoOffers,
      customers,
    });
  } catch (err) {
    console.error('Admin overview GET error:', err);
    return Response.json({ error: 'Unable to load admin overview' }, { status: 500 });
  }
}

