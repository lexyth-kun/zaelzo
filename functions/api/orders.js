import {
  adminUnauthorizedResponse,
  dbUnavailableResponse,
  ensureAdminTables,
  formatOrderRow,
  getSessionUser,
  jsonResponse,
  verifyAdminKey
} from '../_lib/db.js';

function makeOrderId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ZLZ-${y}${m}${d}-${rand}`;
}

export async function onRequestGet({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  try {
    // Admin key check (optional): header X-Admin-Key matching Cloudflare env ADMIN_KEY
    if (request.headers.get('X-Admin-Key')) {
      const auth = verifyAdminKey(request, env);
      if (auth.ok) {
        const { results } = await env.DB.prepare(
          'SELECT * FROM orders ORDER BY created_at DESC LIMIT 300'
        ).all();
        return jsonResponse({ ok: true, orders: (results || []).map(formatOrderRow) });
      }
      return adminUnauthorizedResponse(auth);
    }

    const user = await getSessionUser(request, env.DB);
    if (!user) {
      return jsonResponse({ ok: true, orders: [] });
    }

    const { results } = await env.DB.prepare(
      'SELECT * FROM orders WHERE user_id = ? OR LOWER(customer_email) = ? ORDER BY created_at DESC LIMIT 100'
    )
      .bind(user.id, user.email.toLowerCase())
      .all();

    return jsonResponse({ ok: true, orders: (results || []).map(formatOrderRow) });
  } catch {
    return jsonResponse({ ok: false, error: 'Gagal memuat pesanan.' }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  try {
    const body = await request.json();
    const user = await getSessionUser(request, env.DB);

    const customer = body.customer || {};
    const name = String(customer.name || '').trim();
    const email = String(customer.email || '').trim().toLowerCase();
    const phone = String(customer.phone || '').trim();
    const city = String(customer.city || '').trim();
    const address = String(customer.address || '').trim();
    const items = Array.isArray(body.items) ? body.items : [];

    if (!name || !email || !phone || !city || !address || !items.length) {
      return jsonResponse({ ok: false, error: 'Data pengiriman atau produk belum lengkap.' }, 400);
    }

    const subtotal = Math.max(0, Math.round(Number(body.subtotal) || 0));
    const discount = Math.max(0, Math.round(Number(body.discount) || 0));
    const giftFee = Math.max(0, Math.round(Number(body.giftFee) || 0));
    const shippingCost = Math.max(0, Math.round(Number(body.shipping) || 0));
    let uniqueCode = Math.round(Number(body.uniqueCode) || 0);
    if (uniqueCode < 101 || uniqueCode > 999) {
      uniqueCode = Math.floor(101 + Math.random() * 899);
    }
    const totalTransfer = Math.max(0, subtotal - discount + giftFee + shippingCost + uniqueCode);

    const orderId = makeOrderId();
    const createdAt = new Date().toISOString();
    const status = 'Menunggu Pembayaran';

    await env.DB.prepare(
      `INSERT INTO orders (
        id, user_id, customer_email, customer_name, customer_phone,
        customer_city, customer_address, shipping_method, shipping_cost,
        payment_channel, payment_method, vial, gift_note,
        subtotal, discount, gift_fee, unique_code, total_transfer,
        status, items_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        orderId,
        user ? user.id : null,
        email,
        name,
        phone,
        city,
        address,
        String(body.shippingMethod || 'JNE YES / Express Insured'),
        shippingCost,
        String(body.paymentChannel || 'qris'),
        String(body.payment || 'QRIS Statis'),
        String(body.vial || ''),
        String(body.giftNote || ''),
        subtotal,
        discount,
        giftFee,
        uniqueCode,
        totalTransfer,
        status,
        JSON.stringify(items),
        createdAt
      )
      .run();

    const saved = await env.DB.prepare('SELECT * FROM orders WHERE id = ?')
      .bind(orderId)
      .first();

    // Clear logged-in user's live cart snapshot in D1 after checkout succeeds
    try {
      await ensureAdminTables(env.DB);
      const cartKey = (user ? user.email : email).toLowerCase();
      if (cartKey) {
        await env.DB.prepare(
          'UPDATE user_carts SET items_json = ?, subtotal = 0, item_count = 0, updated_at = ? WHERE cart_key = ?'
        )
          .bind('[]', createdAt, cartKey)
          .run();
      }
    } catch {
      /* ignore non-critical cart clear failure */
    }

    return jsonResponse({ ok: true, order: formatOrderRow(saved) }, 201);
  } catch {
    return jsonResponse({ ok: false, error: 'Gagal menyimpan pesanan.' }, 500);
  }
}

export async function onRequestPatch({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  const auth = verifyAdminKey(request, env);
  if (!auth.ok) return adminUnauthorizedResponse(auth);

  try {
    const body = await request.json();
    const orderId = String(body.id || '').trim();
    const status = String(body.status || '').trim();
    const allowed = [
      'Menunggu Pembayaran',
      'Pembayaran Terverifikasi',
      'Dikirim',
      'Selesai',
      'Dibatalkan'
    ];
    if (!orderId || !allowed.includes(status)) {
      return jsonResponse({ ok: false, error: 'ID pesanan atau status tidak valid.' }, 400);
    }

    const existing = await env.DB.prepare('SELECT * FROM orders WHERE id = ?')
      .bind(orderId)
      .first();
    if (!existing) {
      return jsonResponse({ ok: false, error: 'Pesanan tidak ditemukan.' }, 404);
    }

    await env.DB.prepare('UPDATE orders SET status = ? WHERE id = ?')
      .bind(status, orderId)
      .run();

    // Award loyalty points once when verified as paid
    if (
      status === 'Pembayaran Terverifikasi' &&
      existing.status !== 'Pembayaran Terverifikasi' &&
      existing.user_id
    ) {
      const earnedPts = Math.round((Number(existing.subtotal) || 0) / 1000);
      if (earnedPts > 0) {
        await env.DB.prepare('UPDATE users SET points = points + ? WHERE id = ?')
          .bind(earnedPts, existing.user_id)
          .run();
      }
    }

    const updated = await env.DB.prepare('SELECT * FROM orders WHERE id = ?')
      .bind(orderId)
      .first();

    return jsonResponse({ ok: true, order: formatOrderRow(updated) });
  } catch {
    return jsonResponse({ ok: false, error: 'Gagal memperbarui status pesanan.' }, 500);
  }
}
