import { getDb } from '../../../../lib/db';
import { requireAdmin } from '../../../../lib/auth';
import {
  buildGstCsvExport,
  buildMonthlyGstReport,
  getCurrentIstMonthKey,
} from '../../../../lib/gst';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const url = new URL(request.url);
    const monthParam = String(url.searchParams.get('month') || getCurrentIstMonthKey()).trim();
    const format = String(url.searchParams.get('format') || 'json').trim().toLowerCase();
    const exportType = String(url.searchParams.get('type') || 'gstr1_b2cs').trim().toLowerCase();

    const db = getDb();
    const orders = db
      .prepare(
        `SELECT o.id, o.user_id, o.guest_name, o.guest_phone, o.items_json, o.mrp_subtotal,
                o.discount_total, o.final_total, o.payment_method, o.payment_status, o.status,
                o.shipping_json, o.created_at,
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
          shippingDetails: shipping,
          createdAt: o.created_at,
        };
      });

    const report = buildMonthlyGstReport(orders, monthParam);

    if (format === 'csv') {
      const { filename, csv } = buildGstCsvExport(report, exportType);
      return new Response(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    return Response.json({ ok: true, report });
  } catch (err) {
    console.error('Admin taxation GET error:', err);
    return Response.json({ ok: false, error: 'Unable to compute monthly GST report' }, { status: 500 });
  }
}

