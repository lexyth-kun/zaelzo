/* ==========================================================================
   ZAELZO — Admin Custom Products CRUD Endpoint (/api/admin/products)
   Protected by X-Admin-Key. Supports POST (create), PUT (update), DELETE.
   ========================================================================== */

import {
  adminUnauthorizedResponse,
  dbUnavailableResponse,
  ensureAdminTables,
  jsonResponse,
  verifyAdminKey
} from '../../_lib/db.js';

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}

function sanitizeProductPayload(body, existingId = null) {
  const name = String(body.name || '').trim().slice(0, 120);
  if (!name) return { error: 'Nama produk wajib diisi.' };

  const slugBase = slugify(body.slug || name) || `produk-${Date.now()}`;
  const id = existingId || String(body.id || '').trim() || `custom-${slugBase}-${Date.now().toString(36).slice(-4)}`;

  const rawVariants = Array.isArray(body.variants) ? body.variants : [];
  const variants = rawVariants
    .map((v, idx) => ({
      size: String(v.size || '').trim().slice(0, 50),
      price: Math.max(0, Math.round(Number(v.price) || 0)),
      compareAt: v.compareAt ? Math.max(0, Math.round(Number(v.compareAt) || 0)) : null,
      stock: Math.max(0, Math.round(Number(v.stock) || 0)),
      soldOut: Boolean(v.soldOut) || Math.max(0, Math.round(Number(v.stock) || 0)) <= 0,
      default: Boolean(v.default)
    }))
    .filter((v) => v.size && v.price > 0);

  if (!variants.length) {
    return { error: 'Minimal 1 varian ukuran dengan harga valid wajib diisi.' };
  }
  if (!variants.some((v) => v.default)) {
    const idx50 = variants.findIndex((v) => v.size.toUpperCase().includes('50ML'));
    variants[idx50 >= 0 ? idx50 : 0].default = true;
  }

  const image = String(body.image || '/assets/products/product-1.png').trim();
  if (image.length > 500000) {
    return { error: 'Ukuran gambar terlalu besar. Gunakan foto maksimal 350KB atau URL gambar.' };
  }

  const splitNotes = (val, fallback) => {
    if (Array.isArray(val)) {
      const cleaned = val.map((x) => String(x || '').trim()).filter(Boolean);
      return cleaned.length ? cleaned : fallback;
    }
    const cleaned = String(val || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
    return cleaned.length ? cleaned : fallback;
  };

  const scentFamily = String(body.scentFamily || 'Floral').trim().slice(0, 60);
  const category = String(body.category || 'Extrait de Parfum').trim().slice(0, 60);
  const gender = String(body.gender || 'Unisex').trim().slice(0, 40);
  const subtitle = String(body.subtitle || 'Extrait de Parfum').trim().slice(0, 120);
  const archetype = String(body.archetype || 'Edisi Khusus').trim().slice(0, 80);
  const tagline =
    String(body.tagline || '').trim().slice(0, 220) ||
    `${name} — ${subtitle} dengan karakter ${scentFamily.toLowerCase()} khas ZAELZO.`;
  const story =
    String(body.story || '').trim().slice(0, 1200) || tagline;

  const product = {
    id,
    slug: slugBase,
    name,
    subtitle,
    number: String(body.number || 'NEW'),
    archetype,
    category,
    scentFamily,
    gender,
    characters: splitNotes(body.characters, [scentFamily.split(' ')[0] || 'Signature']),
    concentration: String(body.concentration || '35% Extrait de Parfum').trim().slice(0, 80),
    rating: Number(body.rating) || 5.0,
    reviewCount: Number(body.reviewCount) || 1,
    badge: String(body.badge || 'New Arrival').trim().slice(0, 40),
    badgeType: String(body.badgeType || 'bronze').trim().slice(0, 20),
    auraGlow: 'rgba(176, 141, 87, 0.24)',
    tagline,
    story,
    notes: {
      top: splitNotes(body.topNotes ?? body.notes?.top, ['Bergamot', 'Citrus']),
      heart: splitNotes(body.heartNotes ?? body.notes?.heart, ['Jasmine', 'Rose']),
      base: splitNotes(body.baseNotes ?? body.notes?.base, ['White Musk', 'Amber'])
    },
    accords: Array.isArray(body.accords) && body.accords.length
      ? body.accords
      : [
          { name: scentFamily, pct: 92 },
          { name: 'Warm Musk', pct: 80 },
          { name: 'Ambergris', pct: 74 }
        ],
    performance: {
      longevity: 90,
      longevityLabel: String(body.longevityLabel || '10 – 12 Jam'),
      sillage: 86,
      sillageLabel: String(body.sillageLabel || 'Moderate – Strong'),
      occasion: String(body.occasion || 'Harian & Acara Spesial')
    },
    bpom: String(body.bpom || 'NA18260609999').trim().slice(0, 40),
    image,
    cutout: image,
    gallery: [image],
    isCoverImage: Boolean(body.isCoverImage),
    pairWith: String(body.pairWith || 'melati-kedaton'),
    soldOut: Boolean(body.soldOut),
    isCustom: true,
    variants,
    reviews: Array.isArray(body.reviews) ? body.reviews : []
  };

  return { product };
}

export async function onRequestPost({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  const auth = verifyAdminKey(request, env);
  if (!auth.ok) return adminUnauthorizedResponse(auth);

  try {
    await ensureAdminTables(env.DB);
    const body = await request.json();
    const { product, error } = sanitizeProductPayload(body);
    if (error) return jsonResponse({ ok: false, error }, 400);

    // Deduplicate slug if already exists
    const existingSlug = await env.DB.prepare(
      'SELECT id FROM custom_products WHERE slug = ?'
    )
      .bind(product.slug)
      .first();
    if (existingSlug) {
      product.slug = `${product.slug}-${Date.now().toString(36).slice(-4)}`;
    }

    const now = new Date().toISOString();
    await env.DB.prepare(
      'INSERT INTO custom_products (id, slug, data_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
    )
      .bind(product.id, product.slug, JSON.stringify(product), now, now)
      .run();

    return jsonResponse({ ok: true, product: { ...product, createdAt: now, updatedAt: now } }, 201);
  } catch {
    return jsonResponse({ ok: false, error: 'Gagal menambahkan produk baru.' }, 500);
  }
}

export async function onRequestPut({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  const auth = verifyAdminKey(request, env);
  if (!auth.ok) return adminUnauthorizedResponse(auth);

  try {
    await ensureAdminTables(env.DB);
    const body = await request.json();
    const id = String(body.id || '').trim();
    if (!id) return jsonResponse({ ok: false, error: 'ID produk wajib diisi.' }, 400);

    const existing = await env.DB.prepare('SELECT id, slug, created_at FROM custom_products WHERE id = ?')
      .bind(id)
      .first();
    if (!existing) {
      return jsonResponse({ ok: false, error: 'Produk kustom tidak ditemukan.' }, 404);
    }

    const { product, error } = sanitizeProductPayload(
      { ...body, slug: body.slug || existing.slug },
      existing.id
    );
    if (error) return jsonResponse({ ok: false, error }, 400);

    const now = new Date().toISOString();
    await env.DB.prepare(
      'UPDATE custom_products SET slug = ?, data_json = ?, updated_at = ? WHERE id = ?'
    )
      .bind(product.slug, JSON.stringify(product), now, existing.id)
      .run();

    return jsonResponse(
      { ok: true, product: { ...product, createdAt: existing.created_at, updatedAt: now } },
      200
    );
  } catch {
    return jsonResponse({ ok: false, error: 'Gagal memperbarui produk.' }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  const auth = verifyAdminKey(request, env);
  if (!auth.ok) return adminUnauthorizedResponse(auth);

  try {
    await ensureAdminTables(env.DB);
    const url = new URL(request.url);
    const id = String(url.searchParams.get('id') || '').trim();
    if (!id) return jsonResponse({ ok: false, error: 'Parameter id wajib diisi.' }, 400);

    await env.DB.prepare('DELETE FROM custom_products WHERE id = ?').bind(id).run();
    await env.DB.prepare('DELETE FROM stock_overrides WHERE product_id = ?').bind(id).run();

    return jsonResponse({ ok: true, id }, 200);
  } catch {
    return jsonResponse({ ok: false, error: 'Gagal menghapus produk.' }, 500);
  }
}
