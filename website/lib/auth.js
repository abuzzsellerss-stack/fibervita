import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { getDb } from './db';

export const SESSION_COOKIE_NAME = 'fv_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function getSecret() {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16) {
    return process.env.AUTH_SECRET;
  }
  if (!globalThis.__fvRuntimeSecret) {
    globalThis.__fvRuntimeSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalThis.__fvRuntimeSecret;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function signToken(rawToken) {
  const sig = crypto.createHmac('sha256', getSecret()).update(rawToken).digest('hex');
  return `${rawToken}.${sig}`;
}

function verifySignedToken(cookieValue) {
  if (!cookieValue || !cookieValue.includes('.')) return null;
  const [rawToken, sigHex] = cookieValue.split('.');
  if (!rawToken || !sigHex) return null;
  const expectedHex = crypto.createHmac('sha256', getSecret()).update(rawToken).digest('hex');
  const a = Buffer.from(sigHex, 'hex');
  const b = Buffer.from(expectedHex, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return rawToken;
}

export function createServerSession(userId) {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).run(tokenHash, userId, expiresAt.toISOString(), now.toISOString());

  return {
    cookieValue: signToken(rawToken),
    expiresAt,
  };
}

export async function attachSessionCookie(cookieValue, expiresAt) {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  const existing = store.get(SESSION_COOKIE_NAME)?.value;
  const rawToken = verifySignedToken(existing);
  if (rawToken) {
    const db = getDb();
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(rawToken));
  }
  store.delete(SESSION_COOKIE_NAME);
}

export function getAdminEmails() {
  const raw = process.env.ADMIN_EMAILS || '';
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminUser(userRow) {
  if (!userRow) return false;
  if (userRow.role === 'admin') return true;
  const email = (userRow.email || '').trim().toLowerCase();
  return Boolean(email && getAdminEmails().includes(email));
}

export async function getSessionUser() {
  const store = await cookies();
  const cookieVal = store.get(SESSION_COOKIE_NAME)?.value;
  const rawToken = verifySignedToken(cookieVal);
  if (!rawToken) return null;

  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(sha256(rawToken));

  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(rawToken));
    return null;
  }

  const admin = isAdminUser(row);
  return {
    id: row.id,
    name: row.name,
    email: row.email || '',
    phone: row.phone || '',
    role: admin ? 'admin' : row.role || 'customer',
    isAdmin: admin,
    createdAt: row.created_at,
  };
}

export function sanitizeUser(userRow) {
  const admin = isAdminUser(userRow);
  return {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email || '',
    phone: userRow.phone || '',
    role: admin ? 'admin' : userRow.role || 'customer',
    isAdmin: admin,
    createdAt: userRow.created_at,
  };
}

export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) {
    return {
      error: Response.json({ error: 'Authentication required' }, { status: 401 }),
      user: null,
    };
  }
  if (!user.isAdmin) {
    return {
      error: Response.json({ error: 'Admin access required' }, { status: 403 }),
      user: null,
    };
  }
  return { error: null, user };
}

