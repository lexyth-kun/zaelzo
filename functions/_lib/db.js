/* ==========================================================================
   ZAELZO — Cloudflare Pages Functions Shared Utilities
   Web Crypto PBKDF2 Password Hashing, HttpOnly Session Cookies & D1 Helpers
   ========================================================================== */

export const SESSION_COOKIE = 'zaelzo_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 hari

export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });
}

export function dbUnavailableResponse() {
  return jsonResponse(
    {
      ok: false,
      fallback: true,
      error: 'Database D1 belum terhubung di Cloudflare Pages.'
    },
    501
  );
}

export function computeTier(points = 0) {
  const pts = Number(points) || 0;
  if (pts >= 3000) return 'Privé Noir';
  if (pts >= 1500) return 'Privé Gold';
  if (pts >= 500) return 'Privé Silver';
  return 'Privé Member';
}

export function formatJoinedMonth(isoStr) {
  try {
    return new Date(isoStr).toLocaleDateString('id-ID', {
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return '2026';
  }
}

export function sanitizeUser(row) {
  if (!row) return null;
  const pts = Number(row.points) || 0;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    points: pts,
    tier: computeTier(pts),
    joinedAt: formatJoinedMonth(row.created_at)
  };
}

function toHex(buf) {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export function randomToken(byteLen = 24) {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

export async function hashPassword(password, existingSaltHex = null) {
  const saltBytes = existingSaltHex
    ? fromHex(existingSaltHex)
    : crypto.getRandomValues(new Uint8Array(16));
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(String(password)),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  );
  return {
    hash: toHex(derived),
    salt: toHex(saltBytes)
  };
}

export async function verifyPassword(password, storedHash, storedSalt) {
  const { hash } = await hashPassword(password, storedSalt);
  if (hash.length !== storedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < hash.length; i++) {
    diff |= hash.charCodeAt(i) ^ storedHash.charCodeAt(i);
  }
  return diff === 0;
}

export function getCookie(request, name) {
  const cookieHeader = request.headers.get('Cookie') || '';
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

export function buildSessionCookie(token, isHttps = true) {
  const attrs = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_MAX_AGE}`
  ];
  if (isHttps) attrs.push('Secure');
  return attrs.join('; ');
}

export function buildClearSessionCookie(isHttps = true) {
  const attrs = [
    `${SESSION_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0'
  ];
  if (isHttps) attrs.push('Secure');
  return attrs.join('; ');
}

export async function createSession(db, userId) {
  const token = randomToken(32);
  const now = new Date().toISOString();
  const expiresAt = Date.now() + SESSION_MAX_AGE * 1000;
  await db
    .prepare(
      'INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
    )
    .bind(token, userId, expiresAt, now)
    .run();
  return token;
}

export async function getSessionUser(request, db) {
  const token = getCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const row = await db
    .prepare(
      `SELECT u.id, u.name, u.email, u.points, u.created_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .bind(token)
    .first();
  if (!row) return null;
  if (Number(row.expires_at) < Date.now()) {
    await db.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
    return null;
  }
  return sanitizeUser(row);
}

export function formatOrderRow(row) {
  let items = [];
  try {
    items = JSON.parse(row.items_json || '[]');
  } catch {
    items = [];
  }
  const dateStr = (() => {
    try {
      return new Date(row.created_at).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return row.created_at;
    }
  })();
  return {
    id: row.id,
    date: dateStr,
    createdAt: row.created_at,
    status: row.status,
    customer: {
      name: row.customer_name,
      email: row.customer_email,
      phone: row.customer_phone,
      city: row.customer_city,
      address: row.customer_address
    },
    shippingMethod: row.shipping_method,
    shipping: Number(row.shipping_cost) || 0,
    paymentChannel: row.payment_channel,
    payment: row.payment_method,
    vial: row.vial || '',
    giftNote: row.gift_note || '',
    subtotal: Number(row.subtotal) || 0,
    discount: Number(row.discount) || 0,
    giftFee: Number(row.gift_fee) || 0,
    uniqueCode: Number(row.unique_code) || 0,
    total: Number(row.total_transfer) || 0,
    items
  };
}
