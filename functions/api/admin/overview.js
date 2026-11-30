/* ==========================================================================
   ZAELZO — Admin Overview Endpoint (/api/admin/overview)
   Protected by X-Admin-Key. Returns all orders, registered accounts,
   active account carts, custom products, and stock overrides.
   ========================================================================== */

import {
  adminUnauthorizedResponse,
  computeTier,
  dbUnavailableResponse,
  ensureAdminTables,
  formatJoinedMonth,
  formatOrderRow,
  jsonResponse,
  verifyAdminKey
} from '../../_lib/db.js';

export async function onRequestGet({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  const auth = verifyAdminKey(request, env);
  if (!auth.ok) return adminUnauthorizedResponse(auth);

  try {
    await ensureAdminTables(env.DB);

    const [ordersRes, usersRes, cartsRes, customRes, stockRes] = await Promise.all([
      env.DB.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 300').all(),
      env.DB.prepare(
        'SELECT id, name, email, points, created_at FROM users ORDER BY created_at DESC LIMIT 500'
      ).all(),
      env.DB.prepare(
        'SELECT cart_key, user_id, user_email, user_name, items_json, subtotal, item_count, updated_at FROM user_carts ORDER BY updated_at DESC LIMIT 300'
      ).all(),
      env.DB.prepare(
        'SELECT id, slug, data_json, created_at, updated_at FROM custom_products ORDER BY created_at DESC'
      ).all(),
      env.DB.prepare(
        'SELECT product_id, sold_out, variants_json, updated_at FROM stock_overrides'
      ).all()
    ]);

    const orders = (ordersRes.results || []).map(formatOrderRow);

    const cartsByEmail = new Map();
    const carts = (cartsRes.results || []).map((row) => {
      let items = [];
      try {
        const parsed = JSON.parse(row.items_json || '[]');
        if (Array.isArray(parsed)) items = parsed;
      } catch {
        items = [];
      }
      const entry = {
        cartKey: row.cart_key,
        userId: row.user_id || '',
        email: row.user_email,
        name: row.user_name,
        items,
        subtotal: Number(row.subtotal) || 0,
        itemCount: Number(row.item_count) || 0,
        updatedAt: row.updated_at
      };
      cartsByEmail.set(String(row.user_email || '').toLowerCase(), entry);
      return entry;
    });

    const ordersByEmail = new Map();
    orders.forEach((o) => {
      const em = String(o.customer?.email || '').toLowerCase();
      if (!em) return;
      if (!ordersByEmail.has(em)) ordersByEmail.set(em, []);
      ordersByEmail.get(em).push(o);
    });

    const users = (usersRes.results || []).map((row) => {
      const em = String(row.email || '').toLowerCase();
      const userOrders = ordersByEmail.get(em) || [];
      const totalSpent = userOrders
        .filter((o) => o.status !== 'Dibatalkan')
        .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
      const pts = Number(row.points) || 0;
      const cart = cartsByEmail.get(em) || null;
      return {
        id: row.id,
        name: row.name,
        email: row.email,
        points: pts,
        tier: computeTier(pts),
        joinedAt: formatJoinedMonth(row.created_at),
        createdAt: row.created_at,
        orderCount: userOrders.length,
        totalSpent,
        cart: cart && cart.itemCount > 0 ? cart : null
      };
    });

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

    return jsonResponse(
      {
        ok: true,
        mode: 'd1',
        orders,
        users,
        carts: carts.filter((c) => c.itemCount > 0),
        customProducts,
        stockOverrides
      },
      200
    );
  } catch {
    return jsonResponse({ ok: false, error: 'Gagal memuat data dashboard admin.' }, 500);
  }
}
