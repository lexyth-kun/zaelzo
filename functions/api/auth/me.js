import {
  dbUnavailableResponse,
  getSessionUser,
  jsonResponse
} from '../../_lib/db.js';

export async function onRequestGet({ request, env }) {
  if (!env || !env.DB) return dbUnavailableResponse();

  try {
    const user = await getSessionUser(request, env.DB);
    return jsonResponse({ ok: true, user });
  } catch {
    return jsonResponse({ ok: false, user: null }, 500);
  }
}
