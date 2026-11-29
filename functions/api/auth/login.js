import {
  buildSessionCookie,
  createSession,
  dbUnavailableResponse,
  jsonResponse,
  sanitizeUser,
  verifyPassword
} from '../../_lib/db.js';

export async function onRequestPost({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  try {
    const body = await request.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return jsonResponse({ ok: false, error: 'Email dan kata sandi wajib diisi.' }, 400);
    }

    const row = await env.DB.prepare(
      'SELECT id, name, email, password_hash, password_salt, points, created_at FROM users WHERE email = ?'
    )
      .bind(email)
      .first();

    if (!row) {
      return jsonResponse(
        { ok: false, error: 'Akun tidak ditemukan. Silakan daftar melalui Create Account.' },
        401
      );
    }

    const valid = await verifyPassword(password, row.password_hash, row.password_salt);
    if (!valid) {
      return jsonResponse({ ok: false, error: 'Email atau kata sandi salah.' }, 401);
    }

    const token = await createSession(env.DB, row.id);
    const isHttps = new URL(request.url).protocol === 'https:';

    return jsonResponse(
      { ok: true, user: sanitizeUser(row) },
      200,
      { 'Set-Cookie': buildSessionCookie(token, isHttps) }
    );
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Gagal memproses login. Coba lagi.' }, 500);
  }
}
