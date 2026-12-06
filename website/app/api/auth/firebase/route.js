import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db';
import {
  createServerSession,
  attachSessionCookie,
  sanitizeUser,
} from '../../../../lib/auth';
import { getAccountSnapshot } from '../../../../lib/accountData';

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts = { keys: null, expiresAt: 0 };

async function getGooglePublicCerts() {
  if (cachedCerts.keys && Date.now() < cachedCerts.expiresAt) {
    return cachedCerts.keys;
  }
  const res = await fetch(GOOGLE_CERTS_URL, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Failed to load Google public certificates.');
  }
  const keys = await res.json();
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const ttlMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;
  cachedCerts = { keys, expiresAt: Date.now() + ttlMs };
  return keys;
}

function decodeBase64UrlJson(segment) {
  const jsonStr = Buffer.from(segment, 'base64url').toString('utf8');
  return JSON.parse(jsonStr);
}

async function verifyFirebaseIdToken(idToken, projectId) {
  const parts = String(idToken || '').split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Firebase ID token.');
  }

  const [headerB64, payloadB64, sigB64] = parts;
  const header = decodeBase64UrlJson(headerB64);
  const payload = decodeBase64UrlJson(payloadB64);

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported Firebase token algorithm.');
  }

  const certs = await getGooglePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Unknown Firebase signing key.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const signatureValid = verifier.verify(certPem, Buffer.from(sigB64, 'base64url'));
  if (!signatureValid) {
    throw new Error('Invalid Firebase ID token signature.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId) {
    throw new Error('Firebase token audience mismatch.');
  }
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('Firebase token issuer mismatch.');
  }
  if (!payload.sub || typeof payload.sub !== 'string') {
    throw new Error('Firebase token missing subject.');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Firebase token has expired.');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Firebase token issued in the future.');
  }

  return payload;
}

export async function POST(request) {
  try {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!projectId) {
      return NextResponse.json(
        { ok: false, error: 'Firebase project is not configured on the server.' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const idToken = String(body?.idToken || '');
    const optionalName = String(body?.name || '').trim();

    if (!idToken) {
      return NextResponse.json({ ok: false, error: 'Missing Firebase ID token.' }, { status: 400 });
    }

    const decoded = await verifyFirebaseIdToken(idToken, projectId);
    const rawPhone = decoded.phone_number || '';
    const email = decoded.email ? String(decoded.email).toLowerCase() : null;

    // Normalize Indian E.164 phone number (+919876543210 -> +91 9876543210)
    const formattedPhone = rawPhone.startsWith('+91') && rawPhone.length === 13
      ? `+91 ${rawPhone.slice(3)}`
      : rawPhone || null;

    if (!formattedPhone && !email) {
      return NextResponse.json(
        { ok: false, error: 'Firebase token contains neither phone number nor email.' },
        { status: 400 }
      );
    }

    const db = getDb();
    let userRow = formattedPhone
      ? db.prepare('SELECT * FROM users WHERE phone = ?').get(formattedPhone)
      : null;

    if (!userRow && email) {
      userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    }

    if (!userRow) {
      const userId = `usr_${crypto.randomUUID()}`;
      const tokenName = String(decoded.name || '').trim();
      const emailPrefix = email ? email.split('@')[0] : '';
      const fallbackName = formattedPhone
        ? `Member ${formattedPhone.slice(-4)}`
        : emailPrefix || 'Member';
      const displayName =
        optionalName.length >= 2
          ? optionalName
          : tokenName.length >= 2
            ? tokenName
            : fallbackName;
      db.prepare(
        'INSERT INTO users (id, name, email, phone, password_hash, created_at) VALUES (?, ?, ?, ?, NULL, ?)'
      ).run(userId, displayName, email, formattedPhone, new Date().toISOString());
      userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    }

    const { cookieValue, expiresAt } = createServerSession(userRow.id);
    await attachSessionCookie(cookieValue, expiresAt);
    const snapshot = getAccountSnapshot(userRow.id);

    return NextResponse.json({ ok: true, user: sanitizeUser(userRow), ...snapshot });
  } catch (err) {
    console.error('Firebase auth error:', err);
    return NextResponse.json(
      { ok: false, error: err.message || 'Firebase authentication failed.' },
      { status: 401 }
    );
  }
}

