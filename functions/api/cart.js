/* ==========================================================================
   ZAELZO — Logged-in User Live Cart Sync Endpoint (/api/cart)
   Persists each member's active shopping bag in D1 so /admin/ can view
   real-time items currently in any registered account's cart.
   ========================================================================== */

import {
  dbUnavailableResponse,
  ensureAdminTables,
  getSessionUser,
  jsonResponse
} from '../_lib/db.js';

export async function onRequestGet({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  try {
    await ensureAdminTables(env.DB);
    const user = await getSessionUser(request, env.DB);
    if (!user) {
      return jsonResponse({ ok: true, authenticated: false, items: [] }, 200);
    }

    const cartKey = user.email.toLowerCase();
    const row = await env.DB.prepare(
      'SELECT items_json, subtotal, item_count, updated_at FROM user_carts WHERE cart_key = ?'
    )
      .bind(cartKey)
      .first();

    let items = [];
    if (row && row.items_json) {
      try {
        const parsed = JSON.parse(row.items_json);
        if (Array.isArray(parsed)) items = parsed;
      } catch {
        items = [];
      }
    }

    return jsonResponse(
      {
        ok: true,
        authenticated: true,
        items,
        subtotal: row ? Number(row.subtotal) || 0 : 0,
        itemCount: row ? Number(row.item_count) || 0 : 0,
        updatedAt: row ? row.updated_at : null
      },
      200
    );
  } catch {
    return jsonResponse({ ok: false, error: 'Gagal memuat keranjang akun.' }, 500);
  }
}

export async function onRequestPut({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  try {
    await ensureAdminTables(env.DB);
    const user = await getSessionUser(request, env.DB);
    if (!user) {
      return jsonResponse({ ok: true, skipped: true }, 200);
    }

    const body = await request.json();
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const safeItems = rawItems
      .slice(0, 50)
      .map((i) => ({
        productId: String(i.productId || '').slice(0, 80),
        slug: String(i.slug || '').slice(0, 120),
        name: String(i.name || '').slice(0, 140),
        subtitle: String(i.subtitle || '').slice(0, 140),
        size: String(i.size || '').slice(0, 60),
        price: Math.max(0, Math.round(Number(i.price) || 0)),
        image: String(i.image || '').slice(0, 300),
        qty: Math.max(1, Math.min(99, Math.round(Number(i.qty) || 1)))
      }))
      .filter((i) => i.productId && i.name);

    const subtotal = safeItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    const itemCount = safeItems.reduce((sum, i) => sum + i.qty, 0);
    const cartKey = user.email.toLowerCase();
    const now = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO user_carts (cart_key, user_id, user_email, user_name, items_json, subtotal, item_count, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(cart_key) DO UPDATE SET
         user_id = excluded.user_id,
         user_name = excluded.user_name,
         items_json = excluded.items_json,
         subtotal = excluded.subtotal,
         item_count = excluded.item_count,
         updated_at = excluded.updated_at`
    )
      .bind(
        cartKey,
        user.id,
        user.email.toLowerCase(),
        user.name,
        JSON.stringify(safeItems),
        subtotal,
        itemCount,
        now
      )
      .run();

    return jsonResponse({ ok: true, itemCount, subtotal, updatedAt: now }, 200);
  } catch {
    return jsonResponse({ ok: false, error: 'Gagal menyinkronkan keranjang akun.' }, 500);
  }
}
