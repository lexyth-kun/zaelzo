/* ==========================================================================
   ZAELZO — Admin Stock & Sold-Out Control Endpoint (/api/admin/stock)
   Protected by X-Admin-Key. Marks any product or variant out of stock
   or updates exact stock counts in real time across the storefront.
   ========================================================================== */

import {
  adminUnauthorizedResponse,
  dbUnavailableResponse,
  ensureAdminTables,
  jsonResponse,
  verifyAdminKey
} from '../../_lib/db.js';

export async function onRequestPut({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  const auth = verifyAdminKey(request, env);
  if (!auth.ok) return adminUnauthorizedResponse(auth);

  try {
    await ensureAdminTables(env.DB);
    const body = await request.json();
    const productId = String(body.productId || '').trim();
    if (!productId) {
      return jsonResponse({ ok: false, error: 'productId wajib diisi.' }, 400);
    }

    const soldOut = Boolean(body.soldOut);
    const rawVariants =
      body.variants && typeof body.variants === 'object' ? body.variants : {};
    const cleanVariants = {};
    Object.entries(rawVariants).forEach(([size, info]) => {
      if (!info || typeof info !== 'object') return;
      const stockVal = Math.max(0, Math.round(Number(info.stock) || 0));
      cleanVariants[String(size).slice(0, 60)] = {
        stock: stockVal,
        soldOut: Boolean(info.soldOut) || stockVal <= 0
      };
    });

    const now = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO stock_overrides (product_id, sold_out, variants_json, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(product_id) DO UPDATE SET
         sold_out = excluded.sold_out,
         variants_json = excluded.variants_json,
         updated_at = excluded.updated_at`
    )
      .bind(productId, soldOut ? 1 : 0, JSON.stringify(cleanVariants), now)
      .run();

    return jsonResponse(
      {
        ok: true,
        productId,
        override: { soldOut, variants: cleanVariants, updatedAt: now }
      },
      200
    );
  } catch {
    return jsonResponse({ ok: false, error: 'Gagal menyimpan status stok.' }, 500);
  }
}
