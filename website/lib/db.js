import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { CATALOG_PRODUCTS, PROMO_OFFERS } from './catalog.js';

let dbInstance = null;

function ensureColumn(db, tableName, columnName, definitionSql) {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!cols.some((c) => c.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definitionSql}`);
  }
}

function seedCatalogAndOffers(db) {
  const insertProduct = db.prepare(`
    INSERT OR IGNORE INTO products (id, slug, name, short_title, benefit_tag, price, sachets, image, accent_color, stock, is_active, sort_order, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const now = new Date().toISOString();
  CATALOG_PRODUCTS.forEach((p, idx) => {
    insertProduct.run(
      p.id,
      p.slug,
      p.name,
      p.shortTitle,
      p.benefitTag,
      p.price,
      p.sachets,
      p.image,
      p.accentColor,
      100,
      1,
      idx,
      now
    );
  });

  const insertOffer = db.prepare(`
    INSERT OR IGNORE INTO promo_offers (code, title, desc, min_qty, discount_amount, tag, is_active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const offer of PROMO_OFFERS) {
    insertOffer.run(
      offer.code,
      offer.title,
      offer.desc,
      offer.minQty,
      offer.discountAmount,
      offer.tag,
      1,
      now
    );
  }
}

export function getDb() {
  if (dbInstance) return dbInstance;

  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, 'fibervita.db');
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE,
      phone TEXT UNIQUE,
      password_hash TEXT,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS addresses (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      label TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      guest_name TEXT,
      guest_phone TEXT,
      items_json TEXT NOT NULL,
      mrp_subtotal INTEGER NOT NULL,
      discount_total INTEGER NOT NULL,
      final_total INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      status TEXT NOT NULL,
      tracking_note TEXT NOT NULL DEFAULT '',
      shipping_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      short_title TEXT NOT NULL,
      price INTEGER NOT NULL,
      subscribed_price INTEGER NOT NULL,
      sachets TEXT NOT NULL,
      image TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      status TEXT NOT NULL,
      next_delivery_date TEXT NOT NULL,
      cadence_days INTEGER NOT NULL DEFAULT 30,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      name TEXT NOT NULL,
      short_title TEXT NOT NULL,
      benefit_tag TEXT NOT NULL,
      price INTEGER NOT NULL,
      sachets TEXT NOT NULL,
      image TEXT NOT NULL,
      accent_color TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 100,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS promo_offers (
      code TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      desc TEXT NOT NULL,
      min_qty INTEGER NOT NULL DEFAULT 1,
      discount_amount INTEGER NOT NULL,
      tag TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
  `);

  ensureColumn(db, 'users', 'role', "TEXT NOT NULL DEFAULT 'customer'");
  ensureColumn(db, 'orders', 'tracking_note', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'orders', 'payment_status', "TEXT NOT NULL DEFAULT 'PAID'");
  ensureColumn(db, 'orders', 'cashfree_order_id', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'orders', 'cashfree_payment_id', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'orders', 'payment_session_id', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'orders', 'shiprocket_order_id', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'orders', 'shiprocket_shipment_id', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'orders', 'shiprocket_awb', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'orders', 'shiprocket_courier', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'orders', 'shiprocket_label_url', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'orders', 'shiprocket_tracking_url', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'orders', 'shiprocket_status', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'orders', 'shiprocket_scans_json', "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn(db, 'orders', 'attribution_json', "TEXT NOT NULL DEFAULT '{}'");
  ensureColumn(db, 'orders', 'capi_purchase_sent_at', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'subscriptions', 'cashfree_subscription_id', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'subscriptions', 'cashfree_plan_id', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'subscriptions', 'auth_status', "TEXT NOT NULL DEFAULT 'ACTIVE'");
  seedCatalogAndOffers(db);

  dbInstance = db;
  return dbInstance;
}

export function listProducts({ includeInactive = false } = {}) {
  const db = getDb();
  const where = includeInactive ? '' : 'WHERE is_active = 1';
  return db
    .prepare(
      `SELECT id, slug, name, short_title, benefit_tag, price, sachets, image, accent_color, stock, is_active, sort_order, updated_at
       FROM products ${where}
       ORDER BY sort_order ASC, id ASC`
    )
    .all()
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      shortTitle: p.short_title,
      benefitTag: p.benefit_tag,
      price: p.price,
      sachets: p.sachets,
      image: p.image,
      accentColor: p.accent_color,
      stock: p.stock,
      isActive: Boolean(p.is_active),
      updatedAt: p.updated_at,
    }));
}

export function listPromoOffers({ includeInactive = false } = {}) {
  const db = getDb();
  const where = includeInactive ? '' : 'WHERE is_active = 1';
  return db
    .prepare(
      `SELECT code, title, desc, min_qty, discount_amount, tag, is_active, created_at
       FROM promo_offers ${where}
       ORDER BY min_qty ASC, created_at ASC`
    )
    .all()
    .map((o) => ({
      code: o.code,
      title: o.title,
      desc: o.desc,
      minQty: o.min_qty,
      discountAmount: o.discount_amount,
      tag: o.tag,
      isActive: Boolean(o.is_active),
      createdAt: o.created_at,
    }));
}

