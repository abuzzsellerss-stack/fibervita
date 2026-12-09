import { getDb } from '../../../../lib/db';
import { requireAdmin } from '../../../../lib/auth';

const ALLOWED_STATUSES = [
  'Confirmed • Packing in Ahmedabad',
  'Confirmed (COD) • Packing in Ahmedabad',
  'Dispatched',
  'In Transit',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export async function PATCH(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id, status, trackingNote } = await request.json();
    if (!id) {
      return Response.json({ error: 'Order ID is required' }, { status: 400 });
    }

    const db = getDb();
    const existing = db.prepare('SELECT id, status, tracking_note FROM orders WHERE id = ?').get(id);
    if (!existing) {
      return Response.json({ error: 'Order not found' }, { status: 404 });
    }

    const nextStatus = status !== undefined ? String(status).trim() : existing.status;
    if (status !== undefined && !ALLOWED_STATUSES.includes(nextStatus)) {
      return Response.json({ error: 'Invalid order status' }, { status: 400 });
    }

    const nextTrackingNote =
      trackingNote !== undefined ? String(trackingNote).trim().slice(0, 200) : existing.tracking_note || '';

    db.prepare('UPDATE orders SET status = ?, tracking_note = ? WHERE id = ?').run(
      nextStatus,
      nextTrackingNote,
      id
    );

    return Response.json({
      ok: true,
      order: { id, status: nextStatus, trackingNote: nextTrackingNote },
    });
  } catch (err) {
    console.error('Admin orders PATCH error:', err);
    return Response.json({ error: 'Unable to update order' }, { status: 500 });
  }
}

