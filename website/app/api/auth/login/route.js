import { NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db';
import {
  verifyPassword,
  createServerSession,
  attachSessionCookie,
  sanitizeUser,
} from '../../../../lib/auth';
import { getAccountSnapshot } from '../../../../lib/accountData';

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
      return NextResponse.json(
        { ok: false, error: 'Enter both your email address and password.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      return NextResponse.json(
        { ok: false, error: 'Incorrect email or password.' },
        { status: 401 }
      );
    }

    const { cookieValue, expiresAt } = createServerSession(userRow.id);
    await attachSessionCookie(cookieValue, expiresAt);

    const snapshot = getAccountSnapshot(userRow.id);

    return NextResponse.json({
      ok: true,
      user: sanitizeUser(userRow),
      ...snapshot,
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ ok: false, error: 'Unable to sign in right now.' }, { status: 500 });
  }
}
