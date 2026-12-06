import { getDb } from '../../../../lib/db';
import { requireAdmin, getAdminEmails } from '../../../../lib/auth';

export async function PATCH(request) {
  try {
    const { error, user } = await requireAdmin();
    if (error) return error;

    const { id, role } = await request.json();
    if (!id || !['admin', 'customer'].includes(role)) {
      return Response.json({ error: 'Valid customer ID and role (admin | customer) required' }, { status: 400 });
    }

    if (id === user.id && role !== 'admin') {
      return Response.json({ error: 'You cannot demote your own active admin session' }, { status: 400 });
    }

    const db = getDb();
    const target = db.prepare('SELECT id, email FROM users WHERE id = ?').get(id);
    if (!target) {
      return Response.json({ error: 'Customer not found' }, { status: 404 });
    }

    if (role === 'customer' && target.email && getAdminEmails().includes(target.email.toLowerCase())) {
      return Response.json(
        { error: 'This email is protected by ADMIN_EMAILS in .env.local' },
        { status: 400 }
      );
    }

    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
    return Response.json({ ok: true, id, role });
  } catch (err) {
    console.error('Admin customers PATCH error:', err);
    return Response.json({ error: 'Unable to update customer role' }, { status: 500 });
  }
}

