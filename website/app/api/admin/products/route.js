import { getDb, listProducts } from '../../../../lib/db';
import { requireAdmin } from '../../../../lib/auth';

export async function PATCH(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id, price, stock, benefitTag, isActive } = await request.json();
    if (!id) {
      return Response.json({ error: 'Product ID is required' }, { status: 400 });
    }

    const db = getDb();
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return Response.json({ error: 'Product not found' }, { status: 404 });
    }

    const nextPrice = price !== undefined ? Math.max(1, Math.round(Number(price) || 0)) : existing.price;
    const nextStock = stock !== undefined ? Math.max(0, Math.round(Number(stock) || 0)) : existing.stock;
    const nextBenefit =
      benefitTag !== undefined ? String(benefitTag).trim().slice(0, 80) || existing.benefit_tag : existing.benefit_tag;
    const nextActive = isActive !== undefined ? (isActive ? 1 : 0) : existing.is_active;
    const now = new Date().toISOString();

    db.prepare(
      `UPDATE products
       SET price = ?, stock = ?, benefit_tag = ?, is_active = ?, updated_at = ?
       WHERE id = ?`
    ).run(nextPrice, nextStock, nextBenefit, nextActive, now, id);

    const updated = listProducts({ includeInactive: true }).find((p) => p.id === id);
    return Response.json({ ok: true, product: updated });
  } catch (err) {
    console.error('Admin products PATCH error:', err);
    return Response.json({ error: 'Unable to update product' }, { status: 500 });
  }
}

