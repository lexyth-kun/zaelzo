import {
  buildSessionCookie,
  createSession,
  dbUnavailableResponse,
  hashPassword,
  jsonResponse,
  randomToken,
  sanitizeUser
} from '../../_lib/db.js';

export async function onRequestPost({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!name || !email || !email.includes('@')) {
      return jsonResponse({ ok: false, error: 'Nama dan alamat email valid wajib diisi.' }, 400);
    }
    if (password.length < 6) {
      return jsonResponse({ ok: false, error: 'Kata sandi minimal 6 karakter.' }, 400);
    }

    const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?')
      .bind(email)
      .first();
    if (existing) {
      return jsonResponse(
        { ok: false, error: 'Email sudah terdaftar. Silakan masuk melalui tab Sign In.' },
        409
      );
    }

    const id = 'usr_' + randomToken(12);
    const { hash, salt } = await hashPassword(password);
    const createdAt = new Date().toISOString();

    await env.DB.prepare(
      'INSERT INTO users (id, name, email, password_hash, password_salt, points, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)'
    )
      .bind(id, name, email, hash, salt, createdAt)
      .run();

    const token = await createSession(env.DB, id);
    const isHttps = new URL(request.url).protocol === 'https:';
    const user = sanitizeUser({ id, name, email, points: 0, created_at: createdAt });

    return jsonResponse(
      { ok: true, user },
      201,
      { 'Set-Cookie': buildSessionCookie(token, isHttps) }
    );
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Gagal membuat akun. Coba lagi.' }, 500);
  }
}
