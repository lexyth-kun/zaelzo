import {
  SESSION_COOKIE,
  buildClearSessionCookie,
  dbUnavailableResponse,
  getCookie,
  jsonResponse
} from '../../_lib/db.js';

export async function onRequestPost({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  try {
    const token = getCookie(request, SESSION_COOKIE);
    if (token) {
      await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
    }
    const isHttps = new URL(request.url).protocol === 'https:';
    return jsonResponse(
      { ok: true },
      200,
      { 'Set-Cookie': buildClearSessionCookie(isHttps) }
    );
  } catch {
    return jsonResponse({ ok: false }, 500);
  }
}
