import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db';
import {
  hashPassword,
  createServerSession,
  attachSessionCookie,
  sanitizeUser,
} from '../../../../lib/auth';
import { getAccountSnapshot } from '../../../../lib/accountData';

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');
    const rawPhone = String(body?.phone || '').replace(/\D/g, '');
    const digits = rawPhone.length >= 10 ? rawPhone.slice(-10) : '';

    if (name.length < 2) {
      return NextResponse.json(
        { ok: false, error: 'Please enter your full name (minimum 2 characters).' },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: 'Enter a valid email address.' },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { ok: false, error: 'Password must be at least 8 characters long.' },
        { status: 400 }
      );
    }
    if (rawPhone && !/^[6-9]\d{9}$/.test(digits)) {
      return NextResponse.json(
        { ok: false, error: 'Enter a valid 10-digit Indian mobile number or leave it blank.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingEmail) {
      return NextResponse.json(
        { ok: false, error: 'An account with this email already exists. Please sign in.' },
        { status: 409 }
      );
    }

    const formattedPhone = digits ? `+91 ${digits}` : null;
    if (formattedPhone) {
      const existingPhone = db.prepare('SELECT id FROM users WHERE phone = ?').get(formattedPhone);
      if (existingPhone) {
        return NextResponse.json(
          { ok: false, error: 'An account with this mobile number already exists.' },
          { status: 409 }
        );
      }
    }

    const userId = `usr_${crypto.randomUUID()}`;
    const now = new Date().toISOString();
    const passwordHash = hashPassword(password);

    db.prepare(
      'INSERT INTO users (id, name, email, phone, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(userId, name, email, formattedPhone, passwordHash, now);

    const { cookieValue, expiresAt } = createServerSession(userId);
    await attachSessionCookie(cookieValue, expiresAt);

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    const snapshot = getAccountSnapshot(userId);

    return NextResponse.json(
      { ok: true, user: sanitizeUser(userRow), ...snapshot },
      { status: 201 }
    );
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ ok: false, error: 'Could not create account.' }, { status: 500 });
  }
}
