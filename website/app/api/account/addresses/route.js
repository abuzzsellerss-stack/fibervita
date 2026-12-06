import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db';
import { getSessionUser } from '../../../../lib/auth';
import { getAccountSnapshot } from '../../../../lib/accountData';

export async function POST(request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const label = String(body?.label || 'Home').trim();
    const name = String(body?.name || user.name).trim();
    const phone = String(body?.phone || user.phone || '').trim();
    const address = String(body?.address || '').trim();

    if (!address) {
      return NextResponse.json({ ok: false, error: 'Address is required.' }, { status: 400 });
    }

    const db = getDb();
    const countRow = db
      .prepare('SELECT COUNT(*) AS cnt FROM addresses WHERE user_id = ?')
      .get(user.id);
    const isDefault = Boolean(body?.isDefault) || countRow.cnt === 0 ? 1 : 0;

    if (isDefault) {
      db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(user.id);
    }

    const id = `addr_${crypto.randomUUID().slice(0, 8)}`;
    db.prepare(
      'INSERT INTO addresses (id, user_id, label, name, phone, address, is_default, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, user.id, label, name, phone, address, isDefault, new Date().toISOString());

    return NextResponse.json({ ok: true, ...getAccountSnapshot(user.id) });
  } catch (err) {
    console.error('Add address error:', err);
    return NextResponse.json({ ok: false, error: 'Could not save address.' }, { status: 500 });
  }
}

export async function PATCH(request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const id = String(body?.id || '');
  const db = getDb();

  db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(user.id);
  db.prepare('UPDATE addresses SET is_default = 1 WHERE id = ? AND user_id = ?').run(id, user.id);

  return NextResponse.json({ ok: true, ...getAccountSnapshot(user.id) });
}

export async function DELETE(request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') || '';
  const db = getDb();

  db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(id, user.id);

  const remaining = db
    .prepare('SELECT id, is_default FROM addresses WHERE user_id = ? ORDER BY created_at DESC')
    .all(user.id);
  if (remaining.length > 0 && !remaining.some((r) => r.is_default === 1)) {
    db.prepare('UPDATE addresses SET is_default = 1 WHERE id = ?').run(remaining[0].id);
  }

  return NextResponse.json({ ok: true, ...getAccountSnapshot(user.id) });
}
