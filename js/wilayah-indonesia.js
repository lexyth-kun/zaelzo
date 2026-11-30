/* ==========================================================================
   ZAELZO — Indonesian Administrative Region Loader (38 Provinsi -> Kelurahan)
   Uses same-origin /api/wilayah on Cloudflare Pages with automatic CORS
   fallback to emsifa v2 static JSON API + sessionStorage caching.
   ========================================================================== */

window.ZAELZO_WILAYAH = (function () {
  const memCache = new Map();
  const STORAGE_PREFIX = 'zaelzo_wilayah_v1_';

  function readCache(key) {
    if (memCache.has(key)) return memCache.get(key);
    try {
      const raw = sessionStorage.getItem(STORAGE_PREFIX + key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          memCache.set(key, parsed);
          return parsed;
        }
      }
    } catch {
      /* ignore storage errors */
    }
    return null;
  }

  function writeCache(key, data) {
    memCache.set(key, data);
    try {
      sessionStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data));
    } catch {
      /* ignore quota errors */
    }
  }

  function normalize(payload) {
    const arr = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
      ? payload.data
      : [];
    return arr
      .map((item) => ({
        code: String(item.code || item.id || '').trim(),
        name: String(item.name || '').trim()
      }))
      .filter((item) => item.code && item.name)
      .sort((a, b) => a.name.localeCompare(b.name, 'id'));
  }

  async function fetchLevel(level, code) {
    const cacheKey = code ? `${level}_${code}` : level;
    const cached = readCache(cacheKey);
    if (cached) return cached;

    const query = code
      ? `/api/wilayah?level=${encodeURIComponent(level)}&code=${encodeURIComponent(code)}`
      : `/api/wilayah?level=${encodeURIComponent(level)}`;
    const emsifaPath =
      level === 'provinces' ? 'provinces.json' : `${level}/${encodeURIComponent(code)}.json`;

    const sources = [
      query,
      `https://www.emsifa.com/api-wilayah-indonesia/v2/${emsifaPath}`
    ];

    for (const url of sources) {
      try {
        const resp = await fetch(url, { headers: { Accept: 'application/json' } });
        if (!resp.ok) continue;
        const json = await resp.json();
        const list = normalize(json);
        if (list.length) {
          writeCache(cacheKey, list);
          return list;
        }
      } catch {
        /* fallback to next source */
      }
    }

    throw new Error('Gagal memuat data wilayah Indonesia.');
  }

  return {
    getProvinces: () => fetchLevel('provinces', ''),
    getRegencies: (provinceCode) => fetchLevel('regencies', provinceCode),
    getDistricts: (regencyCode) => fetchLevel('districts', regencyCode),
    getVillages: (districtCode) => fetchLevel('villages', districtCode)
  };
})();
