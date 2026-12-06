import { getDb, listPromoOffers } from '../../../../lib/db';
import { requireAdmin } from '../../../../lib/auth';

export async function POST(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const code = String(body.code || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');
    const title = String(body.title || '').trim();
    const desc = String(body.desc || '').trim();
    const minQty = Math.max(1, Math.round(Number(body.minQty) || 1));
    const discountAmount = Math.max(1, Math.round(Number(body.discountAmount) || 0));
    const tag = String(body.tag || 'PROMO').trim().toUpperCase().slice(0, 24);

    if (!code || code.length < 3 || !title || !discountAmount) {
      return Response.json(
        { error: 'Valid code (min 3 chars), title, and discount amount are required' },
        { status: 400 }
      );
    }

    const db = getDb();
    const exists = db.prepare('SELECT code FROM promo_offers WHERE code = ?').get(code);
    if (exists) {
      return Response.json({ error: `Promo code ${code} already exists` }, { status: 409 });
    }

    db.prepare(
      `INSERT INTO promo_offers (code, title, desc, min_qty, discount_amount, tag, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?)`
    ).run(code, title, desc || `Save ₹${discountAmount} on ${minQty}+ box(es)`, minQty, discountAmount, tag || 'PROMO', new Date().toISOString());

    return Response.json({
      ok: true,
      promoOffers: listPromoOffers({ includeInactive: true }),
    });
  } catch (err) {
    console.error('Admin offers POST error:', err);
    return Response.json({ error: 'Unable to create promo code' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { code, isActive } = await request.json();
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode) {
      return Response.json({ error: 'Promo code is required' }, { status: 400 });
    }

    const db = getDb();
    const existing = db.prepare('SELECT * FROM promo_offers WHERE code = ?').get(cleanCode);
    if (!existing) {
      return Response.json({ error: 'Promo code not found' }, { status: 404 });
    }

    const nextActive = isActive !== undefined ? (isActive ? 1 : 0) : existing.is_active ? 0 : 1;
    db.prepare('UPDATE promo_offers SET is_active = ? WHERE code = ?').run(nextActive, cleanCode);

    return Response.json({
      ok: true,
      promoOffers: listPromoOffers({ includeInactive: true }),
    });
  } catch (err) {
    console.error('Admin offers PATCH error:', err);
    return Response.json({ error: 'Unable to update promo code' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const url = new URL(request.url);
    const code = String(url.searchParams.get('code') || '').trim().toUpperCase();
    if (!code) {
      return Response.json({ error: 'Promo code query parameter is required' }, { status: 400 });
    }

    const db = getDb();
    db.prepare('DELETE FROM promo_offers WHERE code = ?').run(code);

    return Response.json({
      ok: true,
      promoOffers: listPromoOffers({ includeInactive: true }),
    });
  } catch (err) {
    console.error('Admin offers DELETE error:', err);
    return Response.json({ error: 'Unable to delete promo code' }, { status: 500 });
  }
}

