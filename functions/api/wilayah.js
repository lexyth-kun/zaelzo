/* ==========================================================================
   ZAELZO — Cloudflare Pages Function: Indonesian Regions Proxy (/api/wilayah)
   Official 38 Provinsi, 514 Kota/Kabupaten, 7.285 Kecamatan, 83.762 Kelurahan
   Primary: emsifa v2 · Secondary: wilayah.id · Edge Cached 7 Days
   ========================================================================== */

const LEVEL_PATTERNS = {
  provinces: null,
  regencies: /^\d{2}$/,
  districts: /^\d{2}\.\d{2}$/,
  villages: /^\d{2}\.\d{2}\.\d{2}$/
};

function jsonRes(body, status = 200, maxAge = 604800) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': status === 200 ? `public, max-age=${maxAge}, s-maxage=${maxAge}` : 'no-store'
    }
  });
}

function normalizeList(payload) {
  const arr = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
  return arr
    .map((item) => ({
      code: String(item.code || item.id || '').trim(),
      name: String(item.name || '').trim()
    }))
    .filter((item) => item.code && item.name)
    .sort((a, b) => a.name.localeCompare(b.name, 'id'));
}

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const level = (url.searchParams.get('level') || '').trim();
  const code = (url.searchParams.get('code') || '').trim();

  if (!Object.prototype.hasOwnProperty.call(LEVEL_PATTERNS, level)) {
    return jsonRes({ ok: false, error: 'Parameter level tidak valid.' }, 400);
  }

  const pattern = LEVEL_PATTERNS[level];
  if (pattern && !pattern.test(code)) {
    return jsonRes({ ok: false, error: 'Format kode wilayah tidak valid.' }, 400);
  }

  const path = level === 'provinces' ? 'provinces.json' : `${level}/${code}.json`;
  const upstreams = [
    `https://www.emsifa.com/api-wilayah-indonesia/v2/${path}`,
    `https://wilayah.id/api/${path}`
  ];

  for (const target of upstreams) {
    try {
      const resp = await fetch(target, {
        headers: { Accept: 'application/json' },
        cf: { cacheTtl: 604800, cacheEverything: true }
      });
      if (!resp.ok) continue;
      const raw = await resp.json();
      const data = normalizeList(raw);
      if (data.length) {
        return jsonRes({ ok: true, level, code: code || null, data }, 200);
      }
    } catch {
      /* try next upstream */
    }
  }

  return jsonRes({ ok: false, error: 'Gagal memuat data wilayah Indonesia.' }, 502);
}
