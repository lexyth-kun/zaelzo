/* ==========================================================================
   ZAELZO — Public Live Catalog Overrides Endpoint (/api/catalog)
   Returns custom admin-added products & real-time stock/sold-out overrides
   ========================================================================== */

import {
  dbUnavailableResponse,
  ensureAdminTables,
  jsonResponse
} from '../_lib/db.js';

export async function onRequestGet({ env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  try {
    await ensureAdminTables(env.DB);

    const [customRes, stockRes] = await Promise.all([
      env.DB.prepare(
        'SELECT id, slug, data_json, created_at, updated_at FROM custom_products ORDER BY created_at DESC'
      ).all(),
      env.DB.prepare(
        'SELECT product_id, sold_out, variants_json, updated_at FROM stock_overrides'
      ).all()
    ]);

    const customProducts = (customRes.results || [])
      .map((row) => {
        try {
          return {
            ...JSON.parse(row.data_json),
            id: row.id,
            slug: row.slug,
            isCustom: true,
            createdAt: row.created_at,
            updatedAt: row.updated_at
          };
        } catch {
          return null;
        }
      })
      .filter(Boolean);

    const stockOverrides = {};
    (stockRes.results || []).forEach((row) => {
      let variants = {};
      try {
        variants = JSON.parse(row.variants_json || '{}');
      } catch {
        variants = {};
      }
      stockOverrides[row.product_id] = {
        soldOut: Number(row.sold_out) === 1,
        variants,
        updatedAt: row.updated_at
      };
    });

    return jsonResponse({ ok: true, customProducts, stockOverrides }, 200);
  } catch {
    return jsonResponse({ ok: false, error: 'Gagal memuat pembaruan katalog.' }, 500);
  }
}
