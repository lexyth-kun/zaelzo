/* ==========================================================================
   ZAELZO — ADMIN ATELIER CONTROLLER (/admin/)
   Manage Products (Add/Edit/Delete), Stock & Sold-Out Controls, Orders,
   Registered Member Accounts & Live Per-Account Shopping Carts.
   Supports Cloudflare D1 (X-Admin-Key) + Seamless Local Browser Mode.
   ========================================================================== */

(function () {
  const SESSION_KEY_STORAGE = 'zaelzo_admin_session_key_v1';
  const LOCAL_PIN_STORAGE = 'zaelzo_admin_local_pin_v1';
  const DEFAULT_LOCAL_PIN = 'ZAELZO2026';

  const ORDER_STATUSES = [
    'Menunggu Pembayaran',
    'Pembayaran Terverifikasi',
    'Dikirim',
    'Selesai',
    'Dibatalkan'
  ];

  const BOTTLE_PRESETS = [
    { label: 'Pink', src: '/assets/products/product-1.png' },
    { label: 'Amber', src: '/assets/products/product-2.png' },
    { label: 'Oud', src: '/assets/products/product-3.png' },
    { label: 'Ocean', src: '/assets/products/product-4.png' },
    { label: 'Gold', src: '/assets/products/product-5.png' }
  ];

  const state = {
    unlocked: false,
    mode: 'detecting', // 'd1' | 'local'
    adminKey: '',
    activeTab: 'overview', // 'overview' | 'products' | 'orders' | 'accounts' | 'carts'
    loading: false,
    gateError: '',
    orders: [],
    users: [],
    carts: [],
    customProducts: [],
    stockOverrides: {},
    productSearch: '',
    productFilter: 'all',
    orderSearch: '',
    orderStatusFilter: 'all',
    accountSearch: '',
    cartSearch: ''
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtIDR(amount) {
    return window.ZAELZO_CATALOG.formatIDR(Number(amount) || 0);
  }

  function fmtDateTime(iso) {
    if (!iso) return '-';
    try {
      return new Date(iso).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return String(iso);
    }
  }

  function toast(message) {
    const wrap = document.getElementById('admin-toast-wrap');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span class="toast-accent"></span><span>${esc(message)}</span>`;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-visible'));
    setTimeout(() => {
      el.classList.remove('is-visible');
      setTimeout(() => el.remove(), 320);
    }, 3200);
  }

  function getLocalPin() {
    try {
      return localStorage.getItem(LOCAL_PIN_STORAGE) || DEFAULT_LOCAL_PIN;
    } catch {
      return DEFAULT_LOCAL_PIN;
    }
  }

  function statusPillClass(status) {
    const s = String(status || '').toLowerCase();
    if (s.includes('selesai') || s.includes('terverifikasi')) return 'status-pill--ok';
    if (s.includes('batal')) return 'status-pill--danger';
    if (s.includes('dikirim')) return 'status-pill--dark';
    return 'status-pill--warn';
  }

  function cleanWaPhone(phone) {
    let digits = String(phone || '').replace(/\D/g, '');
    if (digits.startsWith('0')) digits = '62' + digits.slice(1);
    return digits;
  }

  async function adminFetch(path, options = {}) {
    try {
      const res = await fetch(path, {
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Key': state.adminKey,
          ...(options.headers || {})
        },
        ...options
      });
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        return { unavailable: true };
      }
      const data = await res.json();
      if (res.status === 501 || data.fallback) {
        return { unavailable: true };
      }
      return { unavailable: false, status: res.status, data };
    } catch {
      return { unavailable: true };
    }
  }

  async function loadDashboardData(keyAttempt = null) {
    if (keyAttempt !== null) state.adminKey = String(keyAttempt).trim();
    state.loading = true;
    state.gateError = '';

    const res = await adminFetch('/api/admin/overview', { method: 'GET' });
    state.loading = false;

    if (!res.unavailable) {
      if (res.status === 200 && res.data && res.data.ok) {
        state.mode = 'd1';
        state.unlocked = true;
        try {
          sessionStorage.setItem(SESSION_KEY_STORAGE, state.adminKey);
        } catch {}
        state.orders = res.data.orders || [];
        state.users = res.data.users || [];
        state.carts = res.data.carts || [];
        state.customProducts = res.data.customProducts || [];
        state.stockOverrides = res.data.stockOverrides || {};
        window.ZAELZO_CATALOG.applyCatalogOverrides({
          customProducts: state.customProducts,
          stockOverrides: state.stockOverrides,
          persist: true
        });
        render();
        return { ok: true, mode: 'd1' };
      }

      state.mode = 'd1';
      state.unlocked = false;
      state.gateError =
        (res.data && res.data.error) || 'Kunci Admin (ADMIN_KEY) salah.';
      try {
        sessionStorage.removeItem(SESSION_KEY_STORAGE);
      } catch {}
      render();
      return { ok: false, error: state.gateError };
    }

    // D1 not connected yet -> seamless Local Browser Mode
    state.mode = 'local';
    const expectedPin = getLocalPin();
    if (!state.adminKey || state.adminKey !== expectedPin) {
      state.unlocked = false;
      if (keyAttempt !== null) {
        state.gateError = `PIN Admin lokal tidak cocok (default: ${DEFAULT_LOCAL_PIN}).`;
      }
      render();
      return { ok: false, mode: 'local', error: state.gateError };
    }

    state.unlocked = true;
    try {
      sessionStorage.setItem(SESSION_KEY_STORAGE, state.adminKey);
    } catch {}
    refreshLocalSnapshot();
    render();
    return { ok: true, mode: 'local' };
  }

  function refreshLocalSnapshot() {
    const snap = window.ZAELZO_STORE.getLocalAdminSnapshot();
    state.orders = snap.orders || [];
    state.users = snap.users || [];
    state.carts = snap.carts || [];
    state.customProducts = snap.customProducts || [];
    state.stockOverrides = snap.stockOverrides || {};
    window.ZAELZO_CATALOG.applyCatalogOverrides({
      customProducts: state.customProducts,
      stockOverrides: state.stockOverrides,
      persist: false
    });
  }

  function computeMetrics() {
    const validOrders = state.orders.filter((o) => o.status !== 'Dibatalkan');
    const totalRevenue = validOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
    const pendingCount = state.orders.filter((o) =>
      String(o.status || '').toLowerCase().includes('menunggu')
    ).length;
    const activeCartValue = state.carts.reduce((s, c) => s + (Number(c.subtotal) || 0), 0);
    const soldOutCount = window.ZAELZO_CATALOG.PRODUCTS.filter((p) =>
      window.ZAELZO_CATALOG.isProductSoldOut(p)
    ).length;

    return {
      totalRevenue,
      pendingCount,
      orderCount: state.orders.length,
      userCount: state.users.length,
      cartCount: state.carts.length,
      activeCartValue,
      totalProducts: window.ZAELZO_CATALOG.PRODUCTS.length,
      soldOutCount
    };
  }

  /* ========================================================================
     MUTATIONS (PRODUCTS, STOCK / SOLD-OUT, ORDER STATUS)
     ======================================================================== */
  async function saveStockOverride(productId, soldOut, variantsMap) {
    const cleanVariants = {};
    Object.entries(variantsMap || {}).forEach(([size, info]) => {
      const st = Math.max(0, Math.round(Number(info.stock) || 0));
      cleanVariants[size] = {
        stock: st,
        soldOut: Boolean(info.soldOut) || st <= 0
      };
    });

    if (state.mode === 'd1') {
      const res = await adminFetch('/api/admin/stock', {
        method: 'PUT',
        body: JSON.stringify({
          productId,
          soldOut: Boolean(soldOut),
          variants: cleanVariants
        })
      });
      if (res.unavailable || !res.data || !res.data.ok) {
        toast((res.data && res.data.error) || 'Gagal menyimpan status stok ke server.');
        return false;
      }
      state.stockOverrides[productId] = res.data.override;
    } else {
      state.stockOverrides[productId] = {
        soldOut: Boolean(soldOut),
        variants: cleanVariants,
        updatedAt: new Date().toISOString()
      };
    }

    window.ZAELZO_CATALOG.applyCatalogOverrides({
      customProducts: state.customProducts,
      stockOverrides: state.stockOverrides,
      persist: true
    });
    render();
    return true;
  }

  function buildVariantsMapFromProduct(product) {
    const map = {};
    (product.variants || []).forEach((v) => {
      const st = Math.max(0, Math.round(Number(v.stock) || 0));
      map[v.size] = {
        stock: st,
        soldOut: Boolean(v.soldOut) || st <= 0
      };
    });
    return map;
  }

  async function toggleWholeProductSoldOut(productId) {
    const prod = window.ZAELZO_CATALOG.getById(productId);
    if (!prod) return;
    const currentlyOut = window.ZAELZO_CATALOG.isProductSoldOut(prod);
    const nextSoldOut = !currentlyOut;
    const vMap = buildVariantsMapFromProduct(prod);
    if (!nextSoldOut) {
      // Re-enabling a sold-out product restores variants with 0 stock to 20 pcs
      Object.keys(vMap).forEach((size) => {
        vMap[size].soldOut = false;
        if (vMap[size].stock <= 0) vMap[size].stock = 20;
      });
    }
    const ok = await saveStockOverride(productId, nextSoldOut, vMap);
    if (ok) {
      toast(
        nextSoldOut
          ? `${prod.name} ditandai STOK HABIS di website.`
          : `${prod.name} diaktifkan kembali (Tersedia).`
      );
    }
  }

  async function updateVariantStock(productId, size, nextStock, forceSoldOut = null) {
    const prod = window.ZAELZO_CATALOG.getById(productId);
    if (!prod) return;
    const vMap = buildVariantsMapFromProduct(prod);
    const cleanStock = Math.max(0, Math.round(Number(nextStock) || 0));
    const isOut = forceSoldOut !== null ? Boolean(forceSoldOut) : cleanStock <= 0;
    vMap[size] = {
      stock: isOut ? 0 : Math.max(1, cleanStock),
      soldOut: isOut
    };
    const allOut = Object.values(vMap).every((v) => v.soldOut || v.stock <= 0);
    const ok = await saveStockOverride(productId, allOut, vMap);
    if (ok) {
      toast(
        isOut
          ? `${prod.name} (${size}) ditandai Stok Habis.`
          : `Stok ${prod.name} (${size}) diperbarui menjadi ${vMap[size].stock}.`
      );
    }
  }

  async function saveCustomProduct(payload, isEdit = false) {
    if (state.mode === 'd1') {
      const res = await adminFetch('/api/admin/products', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      if (res.unavailable || !res.data || !res.data.ok) {
        toast((res.data && res.data.error) || 'Gagal menyimpan produk ke Cloudflare D1.');
        return false;
      }
      const saved = res.data.product;
      const others = state.customProducts.filter((p) => p.id !== saved.id);
      state.customProducts = [saved, ...others];
    } else {
      const slugBase =
        String(payload.slug || payload.name || '')
          .toLowerCase()
          .normalize('NFKD')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || `produk-${Date.now()}`;
      const id = isEdit
        ? payload.id
        : `custom-${slugBase}-${Date.now().toString(36).slice(-4)}`;
      const existingSlug = !isEdit && window.ZAELZO_CATALOG.PRODUCTS.some((p) => p.slug === slugBase);
      const finalSlug = existingSlug
        ? `${slugBase}-${Date.now().toString(36).slice(-4)}`
        : slugBase;

      const splitNotes = (str, fb) => {
        const arr = String(str || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        return arr.length ? arr : fb;
      };

      const variants = (payload.variants || []).map((v, idx) => ({
        size: String(v.size || '').trim(),
        price: Math.max(0, Math.round(Number(v.price) || 0)),
        compareAt: v.compareAt ? Math.max(0, Math.round(Number(v.compareAt) || 0)) : null,
        stock: Math.max(0, Math.round(Number(v.stock) || 0)),
        soldOut: Math.max(0, Math.round(Number(v.stock) || 0)) <= 0,
        default: idx === 0
      }));
      const idx50 = variants.findIndex((v) => v.size.toUpperCase().includes('50ML'));
      if (idx50 >= 0) {
        variants.forEach((v, i) => (v.default = i === idx50));
      }

      const now = new Date().toISOString();
      const image = payload.image || '/assets/products/product-1.png';
      const productObj = {
        id,
        slug: isEdit ? payload.slug || finalSlug : finalSlug,
        name: payload.name.trim(),
        subtitle: payload.subtitle?.trim() || 'Extrait de Parfum',
        number: 'NEW',
        archetype: payload.archetype?.trim() || 'Edisi Khusus',
        category: payload.category || 'Extrait de Parfum',
        scentFamily: payload.scentFamily || 'Floral',
        gender: payload.gender || 'Unisex',
        characters: [String(payload.scentFamily || 'Signature').split(' ')[0]],
        concentration: payload.concentration?.trim() || '35% Extrait de Parfum',
        rating: 5.0,
        reviewCount: 1,
        badge: payload.badge?.trim() || 'New Arrival',
        badgeType: 'bronze',
        auraGlow: 'rgba(176, 141, 87, 0.24)',
        tagline:
          payload.tagline?.trim() ||
          `${payload.name.trim()} — Extrait de Parfum edisi terbaru ZAELZO.`,
        story:
          payload.story?.trim() ||
          payload.tagline?.trim() ||
          `${payload.name.trim()} diracik khusus dengan konsentrasi tinggi Extrait de Parfum.`,
        notes: {
          top: splitNotes(payload.topNotes, ['Bergamot', 'Citrus']),
          heart: splitNotes(payload.heartNotes, ['Jasmine', 'Rose']),
          base: splitNotes(payload.baseNotes, ['White Musk', 'Amber'])
        },
        accords: [
          { name: payload.scentFamily || 'Signature', pct: 92 },
          { name: 'Warm Musk', pct: 82 },
          { name: 'Ambergris', pct: 74 }
        ],
        performance: {
          longevity: 90,
          longevityLabel: '10 – 12 Jam',
          sillage: 86,
          sillageLabel: 'Moderate – Strong',
          occasion: 'Harian & Acara Spesial'
        },
        bpom: payload.bpom?.trim() || 'NA18260609999',
        image,
        cutout: image,
        gallery: [image],
        isCoverImage: false,
        pairWith: 'melati-kedaton',
        soldOut: Boolean(payload.soldOut),
        isCustom: true,
        variants,
        reviews: [],
        createdAt: now,
        updatedAt: now
      };

      const others = state.customProducts.filter((p) => p.id !== productObj.id);
      state.customProducts = [productObj, ...others];
    }

    window.ZAELZO_CATALOG.applyCatalogOverrides({
      customProducts: state.customProducts,
      stockOverrides: state.stockOverrides,
      persist: true
    });
    closeModal();
    render();
    toast(isEdit ? 'Produk berhasil diperbarui.' : 'Produk baru ditambahkan ke katalog live!');
    return true;
  }

  async function deleteCustomProduct(productId) {
    const prod = state.customProducts.find((p) => p.id === productId);
    if (!prod) return;
    if (!window.confirm(`Hapus produk kustom "${prod.name}" dari katalog?`)) return;

    if (state.mode === 'd1') {
      const res = await adminFetch(`/api/admin/products?id=${encodeURIComponent(productId)}`, {
        method: 'DELETE'
      });
      if (res.unavailable || !res.data || !res.data.ok) {
        toast((res.data && res.data.error) || 'Gagal menghapus produk.');
        return;
      }
    }

    state.customProducts = state.customProducts.filter((p) => p.id !== productId);
    delete state.stockOverrides[productId];
    window.ZAELZO_CATALOG.applyCatalogOverrides({
      customProducts: state.customProducts,
      stockOverrides: state.stockOverrides,
      persist: true
    });
    render();
    toast(`Produk "${prod.name}" dihapus.`);
  }

  async function updateOrderStatus(orderId, newStatus) {
    if (state.mode === 'd1') {
      const res = await adminFetch('/api/orders', {
        method: 'PATCH',
        body: JSON.stringify({ id: orderId, status: newStatus })
      });
      if (res.unavailable || !res.data || !res.data.ok) {
        toast((res.data && res.data.error) || 'Gagal memperbarui status pesanan.');
        return;
      }
      await loadDashboardData();
      toast(`Status pesanan #${orderId} diubah menjadi "${newStatus}".`);
      return;
    }

    const updated = window.ZAELZO_STORE.updateLocalOrderStatus(orderId, newStatus);
    if (updated) {
      refreshLocalSnapshot();
      render();
      toast(`Status pesanan #${orderId} diubah menjadi "${newStatus}".`);
    }
  }

  /* ========================================================================
     IMAGE UPLOAD COMPRESSOR (FOR CUSTOM PRODUCTS)
     ======================================================================== */
  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
        img.onload = () => {
          const maxDim = 760;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/webp', 0.82);
          resolve(dataUrl.startsWith('data:image/webp') ? dataUrl : canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ========================================================================
     ADD / EDIT PRODUCT MODAL
     ======================================================================== */
  function closeModal() {
    const root = document.getElementById('admin-modal-root');
    if (root) root.innerHTML = '';
    document.body.classList.remove('no-scroll');
  }

  function openProductModal(editProduct = null) {
    const root = document.getElementById('admin-modal-root');
    if (!root) return;
    document.body.classList.add('no-scroll');

    const isEdit = Boolean(editProduct);
    const defaultVariants = isEdit
      ? editProduct.variants.map((v) => ({
          size: v.size,
          price: v.price,
          stock: Number(v.stock) || 0
        }))
      : [
          { size: '2ML Vial', price: 12000, stock: 50 },
          { size: '35ML', price: 60000, stock: 30 },
          { size: '50ML', price: 80000, stock: 40 },
          { size: '100ML', price: 145000, stock: 20 }
        ];

    let selectedImage = isEdit ? editProduct.image : BOTTLE_PRESETS[0].src;

    root.innerHTML = `
      <div class="admin-modal-backdrop" id="admin-product-modal">
        <div class="admin-modal-dialog" role="dialog" aria-modal="true" aria-label="${isEdit ? 'Edit Produk' : 'Tambah Produk Baru'}">
          <div class="admin-modal-head">
            <div>
              <span class="eyebrow">${isEdit ? 'Edit Produk Kustom' : 'Katalog Baru'}</span>
              <h2 class="display-serif" style="font-size:1.75rem;margin-top:0.2rem;">${isEdit ? esc(editProduct.name) : 'Tambah Produk ZAELZO'}</h2>
            </div>
            <button type="button" class="drawer-close-btn" id="close-admin-modal" aria-label="Tutup">&times;</button>
          </div>

          <form id="admin-product-form" style="display:flex;flex-direction:column;gap:1rem;">
            <div class="admin-two-col">
              <div class="field">
                <label for="ap-name">Nama Produk *</label>
                <input id="ap-name" name="name" required value="${esc(editProduct?.name || '')}" placeholder="Contoh: Senja di Ubud" />
              </div>
              <div class="field">
                <label for="ap-subtitle">Subjudul / Konsentrasi</label>
                <input id="ap-subtitle" name="subtitle" value="${esc(editProduct?.subtitle || 'Extrait de Parfum')}" placeholder="Extrait de Parfum" />
              </div>
            </div>

            <div class="admin-two-col">
              <div class="field">
                <label for="ap-category">Kategori</label>
                <select id="ap-category" name="category">
                  <option value="Extrait de Parfum" ${editProduct?.category === 'Extrait de Parfum' ? 'selected' : ''}>Extrait de Parfum</option>
                  <option value="Discovery & Bundles" ${editProduct?.category === 'Discovery & Bundles' ? 'selected' : ''}>Discovery &amp; Bundles</option>
                </select>
              </div>
              <div class="field">
                <label for="ap-gender">Target Gender</label>
                <select id="ap-gender" name="gender">
                  <option value="Unisex" ${editProduct?.gender === 'Unisex' ? 'selected' : ''}>Unisex</option>
                  <option value="For Her" ${editProduct?.gender === 'For Her' ? 'selected' : ''}>For Her</option>
                  <option value="For Him" ${editProduct?.gender === 'For Him' ? 'selected' : ''}>For Him</option>
                </select>
              </div>
            </div>

            <div class="admin-two-col">
              <div class="field">
                <label for="ap-family">Keluarga Aroma (Scent Family)</label>
                <select id="ap-family" name="scentFamily">
                  ${['Floral', 'Gourmand', 'Woody', 'Fresh', 'Oriental', 'Amber & Spice', 'Citrus']
                    .map(
                      (fam) =>
                        `<option value="${fam}" ${editProduct?.scentFamily === fam ? 'selected' : ''}>${fam}</option>`
                    )
                    .join('')}
                </select>
              </div>
              <div class="field">
                <label for="ap-badge">Label Badge (Opsional)</label>
                <input id="ap-badge" name="badge" value="${esc(editProduct?.badge || 'New Arrival')}" placeholder="New Arrival / Limited / Best Seller" />
              </div>
            </div>

            <div class="field">
              <label for="ap-tagline">Tagline Singkat</label>
              <input id="ap-tagline" name="tagline" value="${esc(editProduct?.tagline || '')}" placeholder="Aroma hangat kayu cendana & rempah tropis..." />
            </div>

            <div class="field">
              <label for="ap-story">Deskripsi Lengkap</label>
              <textarea id="ap-story" name="story" placeholder="Cerita komposisi parfum dan kesan aroma...">${esc(editProduct?.story || '')}</textarea>
            </div>

            <div class="admin-two-col">
              <div class="field">
                <label for="ap-top">Top Notes (pisahkan koma)</label>
                <input id="ap-top" name="topNotes" value="${esc((editProduct?.notes?.top || ['Bergamot', 'Mandarin']).join(', '))}" />
              </div>
              <div class="field">
                <label for="ap-heart">Heart Notes (pisahkan koma)</label>
                <input id="ap-heart" name="heartNotes" value="${esc((editProduct?.notes?.heart || ['Jasmine', 'Rose']).join(', '))}" />
              </div>
              <div class="field">
                <label for="ap-base">Base Notes (pisahkan koma)</label>
                <input id="ap-base" name="baseNotes" value="${esc((editProduct?.notes?.base || ['Sandalwood', 'White Musk']).join(', '))}" />
              </div>
              <div class="field">
                <label for="ap-bpom">Nomor BPOM</label>
                <input id="ap-bpom" name="bpom" value="${esc(editProduct?.bpom || 'NA18260609999')}" />
              </div>
            </div>

            <div class="field">
              <label>Foto Produk (Upload, URL, atau Pilih Botol ZAELZO)</label>
              <div style="display:flex;gap:0.85rem;align-items:center;flex-wrap:wrap;">
                <img id="ap-img-preview" src="${esc(selectedImage)}" alt="Preview" style="width:68px;height:80px;object-fit:contain;background:var(--alabaster);border:1px solid var(--ink-border);padding:4px;" />
                <div style="flex:1;min-width:210px;display:flex;flex-direction:column;gap:0.45rem;">
                  <input id="ap-image-url" name="image" value="${esc(selectedImage)}" placeholder="/assets/products/product-1.png atau https://..." />
                  <input id="ap-image-file" type="file" accept="image/*" style="padding:0.4rem;font-size:0.78rem;" />
                </div>
              </div>
              <div class="admin-photo-presets">
                ${BOTTLE_PRESETS.map(
                  (bp) => `
                  <button type="button" class="admin-preset-btn ${bp.src === selectedImage ? 'is-selected' : ''}" data-preset-src="${bp.src}" title="Botol ${bp.label}">
                    <img src="${bp.src}" alt="${bp.label}" />
                  </button>
                `
                ).join('')}
              </div>
            </div>

            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.55rem;">
                <span class="eyebrow eyebrow--muted">Varian Ukuran, Harga (Rp) &amp; Stok *</span>
                <button type="button" class="btn btn-outline btn-sm" id="ap-add-variant">+ Tambah Varian</button>
              </div>
              <div id="ap-variants-wrap" style="display:flex;flex-direction:column;gap:0.5rem;"></div>
            </div>

            <div id="ap-form-error" class="auth-error-box" style="display:none;"></div>

            <div style="display:flex;justify-content:flex-end;gap:0.65rem;flex-wrap:wrap;padding-top:0.5rem;border-top:1px solid var(--ink-border);">
              <button type="button" class="btn btn-outline btn-sm" id="cancel-admin-modal">Batal</button>
              <button type="submit" class="btn btn-primary btn-sm" id="ap-submit-btn">${isEdit ? 'Simpan Perubahan' : 'Publikasikan Produk'}</button>
            </div>
          </form>
        </div>
      </div>
    `;

    const variantsWrap = document.getElementById('ap-variants-wrap');
    function addVariantRow(v = { size: '', price: 80000, stock: 25 }) {
      const row = document.createElement('div');
      row.className = 'admin-variant-editor-row';
      row.innerHTML = `
        <input type="text" data-v-size placeholder="Ukuran (mis. 50ML)" value="${esc(v.size)}" required />
        <input type="number" data-v-price class="nominal-num" placeholder="Harga (mis. 80000)" min="1000" step="500" value="${Number(v.price) || ''}" required />
        <input type="number" data-v-stock class="nominal-num" placeholder="Stok" min="0" value="${Number(v.stock) ?? 25}" required />
        <button type="button" class="btn btn-danger-outline btn-sm" data-remove-vrow style="padding:0.45rem 0.7rem;">&times;</button>
      `;
      row.querySelector('[data-remove-vrow]')?.addEventListener('click', () => {
        if (variantsWrap.children.length > 1) row.remove();
      });
      variantsWrap.appendChild(row);
    }
    defaultVariants.forEach(addVariantRow);

    document.getElementById('ap-add-variant')?.addEventListener('click', () =>
      addVariantRow({ size: '', price: 80000, stock: 25 })
    );

    const urlInput = document.getElementById('ap-image-url');
    const previewImg = document.getElementById('ap-img-preview');
    urlInput?.addEventListener('input', (e) => {
      selectedImage = e.target.value.trim() || BOTTLE_PRESETS[0].src;
      if (previewImg) previewImg.src = selectedImage;
    });

    document.getElementById('ap-image-file')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await compressImageFile(file);
        selectedImage = dataUrl;
        if (urlInput) urlInput.value = dataUrl;
        if (previewImg) previewImg.src = dataUrl;
        toast('Foto produk berhasil dimuat & dikompresi.');
      } catch (err) {
        toast(err.message || 'Gagal memuat foto.');
      }
    });

    root.querySelectorAll('[data-preset-src]').forEach((btn) =>
      btn.addEventListener('click', () => {
        selectedImage = btn.dataset.presetSrc;
        if (urlInput) urlInput.value = selectedImage;
        if (previewImg) previewImg.src = selectedImage;
        root.querySelectorAll('[data-preset-src]').forEach((b) =>
          b.classList.toggle('is-selected', b === btn)
        );
      })
    );

    document.getElementById('close-admin-modal')?.addEventListener('click', closeModal);
    document.getElementById('cancel-admin-modal')?.addEventListener('click', closeModal);
    document.getElementById('admin-product-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'admin-product-modal') closeModal();
    });

    document.getElementById('admin-product-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('ap-form-error');
      const fd = new FormData(e.target);

      const variants = Array.from(variantsWrap.querySelectorAll('.admin-variant-editor-row'))
        .map((r) => ({
          size: r.querySelector('[data-v-size]')?.value.trim(),
          price: Number(r.querySelector('[data-v-price]')?.value || 0),
          stock: Math.max(0, Number(r.querySelector('[data-v-stock]')?.value || 0))
        }))
        .filter((v) => v.size && v.price > 0);

      if (!variants.length) {
        errBox.style.display = 'block';
        errBox.textContent = 'Tambahkan minimal 1 varian ukuran dengan harga yang valid.';
        return;
      }

      const submitBtn = document.getElementById('ap-submit-btn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Menyimpan...';
      }

      const ok = await saveCustomProduct(
        {
          id: editProduct?.id,
          slug: editProduct?.slug,
          name: String(fd.get('name') || '').trim(),
          subtitle: String(fd.get('subtitle') || '').trim(),
          category: String(fd.get('category') || 'Extrait de Parfum'),
          gender: String(fd.get('gender') || 'Unisex'),
          scentFamily: String(fd.get('scentFamily') || 'Floral'),
          badge: String(fd.get('badge') || '').trim(),
          tagline: String(fd.get('tagline') || '').trim(),
          story: String(fd.get('story') || '').trim(),
          topNotes: String(fd.get('topNotes') || ''),
          heartNotes: String(fd.get('heartNotes') || ''),
          baseNotes: String(fd.get('baseNotes') || ''),
          bpom: String(fd.get('bpom') || '').trim(),
          image: String(fd.get('image') || selectedImage).trim(),
          variants
        },
        isEdit
      );

      if (!ok && submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = isEdit ? 'Simpan Perubahan' : 'Publikasikan Produk';
      }
    });
  }

  /* ========================================================================
     TAB RENDERERS
     ======================================================================== */
  function renderOverviewTab(metrics) {
    const recentOrders = state.orders.slice(0, 5);
    const activeCarts = state.carts.slice(0, 5);

    return `
      <div class="admin-kpi-grid">
        <div class="admin-kpi-card">
          <span class="admin-kpi-label">Total Omzet Pesanan</span>
          <strong class="admin-kpi-value nominal-num">${fmtIDR(metrics.totalRevenue)}</strong>
          <span class="admin-kpi-meta"><span class="nominal-num">${metrics.orderCount}</span> total pesanan masuk</span>
        </div>
        <div class="admin-kpi-card">
          <span class="admin-kpi-label">Menunggu Verifikasi</span>
          <strong class="admin-kpi-value nominal-num" style="color:var(--bronze-dark);">${metrics.pendingCount}</strong>
          <span class="admin-kpi-meta">Perlu cek mutasi &amp; konfirmasi</span>
        </div>
        <div class="admin-kpi-card">
          <span class="admin-kpi-label">Akun Member Terdaftar</span>
          <strong class="admin-kpi-value nominal-num">${metrics.userCount}</strong>
          <span class="admin-kpi-meta">Anggota ZAELZO Club</span>
        </div>
        <div class="admin-kpi-card">
          <span class="admin-kpi-label">Keranjang Akun Aktif</span>
          <strong class="admin-kpi-value nominal-num">${metrics.cartCount}</strong>
          <span class="admin-kpi-meta">Potensi <span class="nominal-num">${fmtIDR(metrics.activeCartValue)}</span></span>
        </div>
        <div class="admin-kpi-card">
          <span class="admin-kpi-label">Katalog &amp; Stok Habis</span>
          <strong class="admin-kpi-value nominal-num">${metrics.totalProducts} <span style="font-size:0.95rem;color:var(--status-error);">(${metrics.soldOutCount} habis)</span></strong>
          <span class="admin-kpi-meta"><span class="nominal-num">${state.customProducts.length}</span> produk kustom admin</span>
        </div>
      </div>

      <div class="admin-two-col">
        <section class="admin-panel">
          <div class="admin-panel-head">
            <h2 class="admin-panel-title">Pesanan Terbaru</h2>
            <button type="button" class="link-underline" data-switch-tab="orders">Lihat Semua</button>
          </div>
          ${
            recentOrders.length
              ? `<div class="admin-items-list">
                  ${recentOrders
                    .map(
                      (o) => `
                    <div class="admin-item-line" style="padding-block:0.45rem;border-bottom:1px solid var(--ink-border);">
                      <div>
                        <strong class="nominal-num">#${esc(o.id)}</strong>
                        <div style="font-size:0.76rem;color:var(--ink-muted);">${esc(o.customer?.name || '-')} · ${esc(o.date || '')}</div>
                      </div>
                      <div style="text-align:right;">
                        <strong class="nominal-num">${fmtIDR(o.total)}</strong>
                        <div><span class="status-pill ${statusPillClass(o.status)}">${esc(o.status)}</span></div>
                      </div>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
              : `<div class="admin-empty">Belum ada pesanan masuk.</div>`
          }
        </section>

        <section class="admin-panel">
          <div class="admin-panel-head">
            <h2 class="admin-panel-title">Sedang Di-keranjangin Akun</h2>
            <button type="button" class="link-underline" data-switch-tab="carts">Lihat Semua</button>
          </div>
          ${
            activeCarts.length
              ? `<div class="admin-items-list">
                  ${activeCarts
                    .map(
                      (c) => `
                    <div class="admin-item-line" style="padding-block:0.45rem;border-bottom:1px solid var(--ink-border);">
                      <div>
                        <strong>${esc(c.name)}</strong>
                        <div style="font-size:0.75rem;color:var(--ink-muted);">${esc(c.email)} · <span class="nominal-num">${c.itemCount}</span> item</div>
                      </div>
                      <strong class="nominal-num">${fmtIDR(c.subtotal)}</strong>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
              : `<div class="admin-empty">Belum ada akun yang menyimpan produk di keranjang saat ini.</div>`
          }
        </section>
      </div>
    `;
  }

  function renderProductsTab() {
    const q = state.productSearch.trim().toLowerCase();
    const list = window.ZAELZO_CATALOG.PRODUCTS.filter((p) => {
      const soldOut = window.ZAELZO_CATALOG.isProductSoldOut(p);
      if (state.productFilter === 'soldout' && !soldOut) return false;
      if (state.productFilter === 'available' && soldOut) return false;
      if (state.productFilter === 'custom' && !p.isCustom) return false;
      if (q) {
        const hay = `${p.name} ${p.scentFamily} ${p.category} ${p.gender} ${p.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return `
      <div class="admin-toolbar">
        <input type="search" class="admin-search-input" id="admin-product-search" placeholder="Cari nama parfum, aroma, atau kategori..." value="${esc(state.productSearch)}" />
        <div class="admin-filter-chips">
          ${[
            ['all', 'Semua'],
            ['available', 'Tersedia'],
            ['soldout', 'Stok Habis'],
            ['custom', 'Produk Kustom']
          ]
            .map(
              ([val, label]) =>
                `<button type="button" class="admin-chip ${state.productFilter === val ? 'is-active' : ''}" data-prod-filter="${val}">${label}</button>`
            )
            .join('')}
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-open-add-product">+ Tambah Produk</button>
      </div>

      ${
        list.length
          ? `<div class="admin-product-list">
              ${list
                .map((p) => {
                  const isSoldOut = window.ZAELZO_CATALOG.isProductSoldOut(p);
                  const defVar = window.ZAELZO_CATALOG.getDefaultVariant(p);
                  return `
                    <article class="admin-product-card ${isSoldOut ? 'is-sold-out' : ''}" data-admin-prod="${esc(p.id)}">
                      <div class="admin-product-top">
                        <div class="admin-product-thumb">
                          <img src="${esc(p.image)}" alt="${esc(p.name)}" />
                        </div>
                        <div style="min-width:0;">
                          <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;margin-bottom:0.25rem;">
                            <span class="status-pill ${isSoldOut ? 'status-pill--danger' : 'status-pill--ok'}">${isSoldOut ? 'Stok Habis' : 'Tersedia'}</span>
                            ${p.isCustom ? '<span class="status-pill status-pill--warn">Produk Kustom</span>' : '<span class="status-pill status-pill--dark">Katalog Utama</span>'}
                            <span style="font-size:0.74rem;color:var(--ink-subtle);">${esc(p.scentFamily)} · ${esc(p.gender)}</span>
                          </div>
                          <h3 class="display-serif" style="font-size:1.45rem;line-height:1.15;">${esc(p.name)}</h3>
                          <p style="font-size:0.78rem;color:var(--ink-muted);margin-top:0.2rem;">
                            Harga utama (${esc(defVar.size)}): <strong class="nominal-num">${fmtIDR(defVar.price)}</strong> ·
                            <a href="/product/?slug=${encodeURIComponent(p.slug)}" target="_blank" style="text-decoration:underline;">Buka halaman produk</a>
                          </p>
                        </div>
                        <div class="admin-product-actions">
                          <button type="button" class="btn btn-sm ${isSoldOut ? 'btn-success-outline' : 'btn-danger-outline'}" data-toggle-soldout="${esc(p.id)}">
                            ${isSoldOut ? 'Aktifkan Stok' : 'Tandai Stok Habis'}
                          </button>
                          ${
                            p.isCustom
                              ? `
                              <button type="button" class="btn btn-outline btn-sm" data-edit-prod="${esc(p.id)}">Edit</button>
                              <button type="button" class="btn btn-danger-outline btn-sm" data-del-prod="${esc(p.id)}">Hapus</button>
                            `
                              : ''
                          }
                        </div>
                      </div>

                      <div class="admin-variant-grid">
                        ${(p.variants || [])
                          .map((v) => {
                            const vOut = window.ZAELZO_CATALOG.isVariantOutOfStock(p, v);
                            return `
                              <div class="admin-variant-row ${vOut ? 'is-out' : ''}">
                                <div class="admin-variant-top">
                                  <strong>${esc(v.size)}</strong>
                                  <span class="nominal-num" style="font-weight:600;">${fmtIDR(v.price)}</span>
                                </div>
                                <div class="admin-variant-controls">
                                  <label style="font-size:0.72rem;color:var(--ink-muted);">Stok:</label>
                                  <input type="number" min="0" class="admin-stock-input" data-stock-input="${esc(p.id)}" data-stock-size="${esc(v.size)}" value="${vOut ? 0 : Number(v.stock) || 0}" />
                                  <button type="button" class="btn btn-outline btn-sm" style="padding:0.35rem 0.6rem;font-size:0.64rem;" data-save-vstock="${esc(p.id)}" data-vsize="${esc(v.size)}">Simpan</button>
                                  <button type="button" class="btn btn-sm ${vOut ? 'btn-success-outline' : 'btn-danger-outline'}" style="padding:0.35rem 0.6rem;font-size:0.64rem;" data-toggle-vout="${esc(p.id)}" data-vsize="${esc(v.size)}" data-is-out="${vOut ? '1' : '0'}">
                                    ${vOut ? 'Ada' : 'Habis'}
                                  </button>
                                </div>
                              </div>
                            `;
                          })
                          .join('')}
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>`
          : `<div class="admin-empty">Tidak ada produk yang cocok dengan filter pencarian.</div>`
      }
    `;
  }

  function renderOrdersTab() {
    const q = state.orderSearch.trim().toLowerCase();
    const list = state.orders.filter((o) => {
      if (state.orderStatusFilter !== 'all' && o.status !== state.orderStatusFilter) return false;
      if (q) {
        const hay = `${o.id} ${o.customer?.name || ''} ${o.customer?.email || ''} ${o.customer?.phone || ''} ${o.customer?.address || ''} ${o.payment || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return `
      <div class="admin-toolbar">
        <input type="search" class="admin-search-input" id="admin-order-search" placeholder="Cari No. Pesanan, nama pembeli, email, WA, alamat..." value="${esc(state.orderSearch)}" />
        <div class="admin-filter-chips">
          <button type="button" class="admin-chip ${state.orderStatusFilter === 'all' ? 'is-active' : ''}" data-order-filter="all">Semua</button>
          ${ORDER_STATUSES.map(
            (st) =>
              `<button type="button" class="admin-chip ${state.orderStatusFilter === st ? 'is-active' : ''}" data-order-filter="${esc(st)}">${esc(st)}</button>`
          ).join('')}
        </div>
      </div>

      ${
        list.length
          ? `<div class="admin-cards-stack">
              ${list
                .map((o) => {
                  const waDigits = cleanWaPhone(o.customer?.phone);
                  const waText = encodeURIComponent(
                    `Halo ${o.customer?.name || ''}, kami dari Admin ZAELZO terkait pesanan #${o.id} sebesar ${fmtIDR(o.total)}.`
                  );
                  return `
                    <article class="admin-record-card">
                      <div class="admin-record-head">
                        <div>
                          <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">
                            <strong class="nominal-num" style="font-size:1.05rem;">#${esc(o.id)}</strong>
                            <span class="status-pill ${statusPillClass(o.status)}">${esc(o.status)}</span>
                          </div>
                          <span style="font-size:0.78rem;color:var(--ink-muted);">${esc(o.date || fmtDateTime(o.createdAt))} · ${esc(o.payment || '-')}</span>
                        </div>
                        <div style="text-align:right;">
                          <span class="admin-mini-label">Total Transfer</span>
                          <strong class="nominal-num" style="font-size:1.35rem;">${fmtIDR(o.total)}</strong>
                          ${o.uniqueCode ? `<div style="font-size:0.74rem;color:var(--bronze-dark);">Kode Unik: <span class="nominal-num">+Rp ${esc(o.uniqueCode)}</span></div>` : ''}
                        </div>
                      </div>

                      <div class="admin-record-grid">
                        <div>
                          <span class="admin-mini-label">Pelanggan</span>
                          <strong>${esc(o.customer?.name || '-')}</strong>
                          <div style="color:var(--ink-muted);">${esc(o.customer?.email || '-')}</div>
                          <div class="nominal-num" style="color:var(--ink-muted);">${esc(o.customer?.phone || '-')}</div>
                        </div>
                        <div>
                          <span class="admin-mini-label">Alamat Pengiriman &amp; Kurir</span>
                          <div>${esc(o.customer?.address || '-')}</div>
                          <div style="font-size:0.78rem;color:var(--ink-muted);margin-top:0.25rem;">
                            Kurir: <strong>${esc(o.shippingMethod || '-')}</strong> (${Number(o.shipping) === 0 ? 'FREE' : `<span class="nominal-num">${fmtIDR(o.shipping)}</span>`})
                          </div>
                        </div>
                      </div>

                      <div class="admin-items-list">
                        ${(o.items || [])
                          .map(
                            (i) => `
                            <div class="admin-item-line">
                              <span>${esc(i.name)} (${esc(i.size)}) × <strong class="nominal-num">${Number(i.qty) || 1}</strong></span>
                              <span class="nominal-num" style="font-weight:600;">${fmtIDR((Number(i.price) || 0) * (Number(i.qty) || 1))}</span>
                            </div>
                          `
                          )
                          .join('')}
                        ${o.vial ? `<div style="font-size:0.76rem;color:var(--status-success);">+ Free 2ML Vial: ${esc(o.vial)}</div>` : ''}
                        ${o.giftNote ? `<div style="font-size:0.76rem;color:var(--ink-muted);">+ Gift Note: "${esc(o.giftNote)}"</div>` : ''}
                      </div>

                      <div class="admin-record-foot">
                        <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">
                          <label style="font-size:0.74rem;color:var(--ink-muted);">Ubah Status:</label>
                          <select class="admin-status-select" data-order-status="${esc(o.id)}">
                            ${ORDER_STATUSES.map(
                              (st) =>
                                `<option value="${esc(st)}" ${o.status === st ? 'selected' : ''}>${esc(st)}</option>`
                            ).join('')}
                          </select>
                        </div>
                        ${
                          waDigits
                            ? `<a href="https://wa.me/${waDigits}?text=${waText}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">Hubungi via WhatsApp</a>`
                            : ''
                        }
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>`
          : `<div class="admin-empty">Belum ada pesanan yang sesuai filter.</div>`
      }
    `;
  }

  function renderAccountsTab() {
    const q = state.accountSearch.trim().toLowerCase();
    const list = state.users.filter((u) => {
      if (!q) return true;
      return `${u.name} ${u.email} ${u.tier}`.toLowerCase().includes(q);
    });

    return `
      <div class="admin-toolbar">
        <input type="search" class="admin-search-input" id="admin-account-search" placeholder="Cari nama member atau email..." value="${esc(state.accountSearch)}" />
        <span style="font-size:0.82rem;color:var(--ink-muted);">Total <strong class="nominal-num">${list.length}</strong> akun terdaftar</span>
      </div>

      ${
        list.length
          ? `<div class="admin-cards-stack">
              ${list
                .map((u) => {
                  const hasCart = u.cart && Array.isArray(u.cart.items) && u.cart.items.length > 0;
                  return `
                    <article class="admin-record-card">
                      <div class="admin-record-head">
                        <div>
                          <div style="display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap;">
                            <h3 class="display-serif" style="font-size:1.45rem;line-height:1.1;">${esc(u.name)}</h3>
                            <span class="status-pill status-pill--dark">${esc(u.tier || 'Club Member')}</span>
                            ${
                              hasCart
                                ? `<span class="status-pill status-pill--warn"><span>Keranjang Aktif (<span class="nominal-num">${u.cart.itemCount}</span>)</span></span>`
                                : `<span class="status-pill status-pill--ok">Keranjang Kosong</span>`
                            }
                          </div>
                          <div style="font-size:0.82rem;color:var(--ink-muted);margin-top:0.2rem;">${esc(u.email)} · Bergabung ${esc(u.joinedAt || '-')}</div>
                        </div>
                        <div style="display:flex;gap:1.5rem;flex-wrap:wrap;text-align:right;">
                          <div>
                            <span class="admin-mini-label">Poin Member</span>
                            <strong class="nominal-num" style="font-size:1.1rem;color:var(--bronze-dark);">${Number(u.points || 0).toLocaleString('id-ID')} pts</strong>
                          </div>
                          <div>
                            <span class="admin-mini-label">Pesanan</span>
                            <strong class="nominal-num" style="font-size:1.1rem;">${Number(u.orderCount) || 0}</strong>
                          </div>
                          <div>
                            <span class="admin-mini-label">Total Belanja</span>
                            <strong class="nominal-num" style="font-size:1.1rem;">${fmtIDR(u.totalSpent || 0)}</strong>
                          </div>
                        </div>
                      </div>

                      ${
                        hasCart
                          ? `
                            <div class="admin-cart-embed">
                              <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.65rem;">
                                <span class="eyebrow" style="font-size:0.64rem;">Sedang Di-keranjangin Oleh Akun Ini · Update ${esc(fmtDateTime(u.cart.updatedAt))}</span>
                                <strong class="nominal-num">Subtotal: ${fmtIDR(u.cart.subtotal)}</strong>
                              </div>
                              <div class="admin-items-list" style="background:var(--paper);">
                                ${u.cart.items
                                  .map(
                                    (item) => `
                                    <div class="admin-item-line">
                                      <div class="admin-item-thumb-wrap">
                                        <img class="admin-item-thumb" src="${esc(item.image || '/assets/products/product-1.png')}" alt="${esc(item.name)}" />
                                        <span><strong>${esc(item.name)}</strong> (${esc(item.size)}) × <span class="nominal-num">${Number(item.qty) || 1}</span></span>
                                      </div>
                                      <span class="nominal-num" style="font-weight:600;">${fmtIDR((Number(item.price) || 0) * (Number(item.qty) || 1))}</span>
                                    </div>
                                  `
                                  )
                                  .join('')}
                              </div>
                            </div>
                          `
                          : `<p style="font-size:0.78rem;color:var(--ink-subtle);">Akun ini belum menambahkan produk ke keranjang saat ini.</p>`
                      }
                    </article>
                  `;
                })
                .join('')}
            </div>`
          : `<div class="admin-empty">Belum ada akun member yang terdaftar.</div>`
      }
    `;
  }

  function renderCartsTab() {
    const q = state.cartSearch.trim().toLowerCase();
    const list = state.carts.filter((c) => {
      if (!q) return true;
      const itemNames = (c.items || []).map((i) => i.name).join(' ');
      return `${c.name} ${c.email} ${itemNames}`.toLowerCase().includes(q);
    });

    const totalPotential = list.reduce((s, c) => s + (Number(c.subtotal) || 0), 0);

    return `
      <div class="admin-toolbar">
        <input type="search" class="admin-search-input" id="admin-cart-search" placeholder="Cari nama akun, email, atau nama parfum di keranjang..." value="${esc(state.cartSearch)}" />
        <span style="font-size:0.84rem;color:var(--ink-muted);">
          <strong class="nominal-num">${list.length}</strong> keranjang aktif · Potensi <strong class="nominal-num">${fmtIDR(totalPotential)}</strong>
        </span>
      </div>

      ${
        list.length
          ? `<div class="admin-cards-stack">
              ${list
                .map(
                  (c) => `
                  <article class="admin-record-card">
                    <div class="admin-record-head">
                      <div>
                        <h3 class="display-serif" style="font-size:1.45rem;line-height:1.1;">${esc(c.name)}</h3>
                        <div style="font-size:0.8rem;color:var(--ink-muted);margin-top:0.2rem;">
                          ${esc(c.email)} · Terakhir diperbarui ${esc(fmtDateTime(c.updatedAt))}
                        </div>
                      </div>
                      <div style="text-align:right;">
                        <span class="admin-mini-label">Nilai Keranjang (<span class="nominal-num">${Number(c.itemCount) || 0}</span> item)</span>
                        <strong class="nominal-num" style="font-size:1.3rem;">${fmtIDR(c.subtotal)}</strong>
                      </div>
                    </div>

                    <div class="admin-items-list">
                      ${(c.items || [])
                        .map(
                          (item) => `
                          <div class="admin-item-line">
                            <div class="admin-item-thumb-wrap">
                              <img class="admin-item-thumb" src="${esc(item.image || '/assets/products/product-1.png')}" alt="${esc(item.name)}" />
                              <div>
                                <strong>${esc(item.name)}</strong>
                                <div style="font-size:0.75rem;color:var(--ink-muted);">${esc(item.size)} · <span class="nominal-num">${fmtIDR(item.price)}</span> × <span class="nominal-num">${Number(item.qty) || 1}</span></div>
                              </div>
                            </div>
                            <strong class="nominal-num">${fmtIDR((Number(item.price) || 0) * (Number(item.qty) || 1))}</strong>
                          </div>
                        `
                        )
                        .join('')}
                    </div>
                  </article>
                `
                )
                .join('')}
            </div>`
          : `<div class="admin-empty">Belum ada akun yang menyimpan produk di keranjang saat ini. Saat member login dan menambahkan produk ke Bag, isinya akan langsung tampil di sini.</div>`
      }
    `;
  }

  /* ========================================================================
     MAIN RENDERER & EVENT BINDING
     ======================================================================== */
  function renderGate() {
    const app = document.getElementById('admin-app');
    if (!app) return;

    const isLocalMode = state.mode === 'local';
    app.innerHTML = `
      <div class="admin-gate-wrap">
        <div class="admin-gate-card">
          <div class="admin-gate-brand">
            <img src="/assets/brand/wordmark-dark.png" alt="ZAELZO" />
            <span class="eyebrow">Admin Atelier · Private Access</span>
            <h1 class="admin-gate-title">Masuk Panel Admin</h1>
            <p class="admin-gate-sub">
              Kelola produk, stok habis, pesanan masuk, akun member, dan keranjang belanja aktif ZAELZO.
            </p>
          </div>

          ${
            state.gateError
              ? `<div class="auth-error-box" style="margin-bottom:1rem;">${esc(state.gateError)}</div>`
              : ''
          }

          <form id="admin-gate-form" style="display:flex;flex-direction:column;gap:1rem;">
            <div class="field">
              <label for="admin-key-input">${isLocalMode ? 'PIN Admin (Mode Lokal)' : 'Kunci Admin (ADMIN_KEY)'}</label>
              <input
                id="admin-key-input"
                name="key"
                type="password"
                required
                autocomplete="current-password"
                placeholder="${isLocalMode ? 'Masukkan PIN lokal (default: ZAELZO2026)' : 'Masukkan ADMIN_KEY Cloudflare Pages'}"
              />
            </div>
            <button type="submit" class="btn btn-primary btn-full" id="admin-gate-submit">
              ${state.loading ? 'Memverifikasi...' : 'Buka Dashboard Admin'}
            </button>
          </form>

          <div class="admin-gate-hint">
            ${
              isLocalMode
                ? `<strong>Mode Lokal Browser Aktif:</strong> Database Cloudflare D1 belum terhubung pada server ini. Gunakan PIN default <code>${DEFAULT_LOCAL_PIN}</code> untuk uji coba lokal, atau hubungkan D1 + Secret <code>ADMIN_KEY</code> di Cloudflare Pages (lihat <code>CLOUDFLARE-D1-SETUP.md</code>).`
                : `Gunakan Secret <code>ADMIN_KEY</code> yang Anda atur di <strong>Cloudflare Pages → Settings → Variables and Secrets</strong>.`
            }
          </div>

          <div style="text-align:center;margin-top:1.15rem;">
            <a href="/" class="link-underline" style="font-size:0.72rem;">Kembali ke Website ZAELZO</a>
          </div>
        </div>
      </div>
    `;

    document.getElementById('admin-gate-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const val = document.getElementById('admin-key-input')?.value || '';
      await loadDashboardData(val);
    });
  }

  function render() {
    const app = document.getElementById('admin-app');
    if (!app) return;
    if (!state.unlocked) {
      renderGate();
      return;
    }

    const metrics = computeMetrics();
    const tabMeta = {
      overview: 'Ringkasan Atelier',
      products: 'Produk & Kontrol Stok',
      orders: 'Daftar Pesanan',
      accounts: 'Akun Member Terdaftar',
      carts: 'Keranjang Belanja Akun'
    };

    let tabHTML = '';
    if (state.activeTab === 'overview') tabHTML = renderOverviewTab(metrics);
    else if (state.activeTab === 'products') tabHTML = renderProductsTab();
    else if (state.activeTab === 'orders') tabHTML = renderOrdersTab();
    else if (state.activeTab === 'accounts') tabHTML = renderAccountsTab();
    else if (state.activeTab === 'carts') tabHTML = renderCartsTab();

    app.innerHTML = `
      <div class="admin-shell">
        <aside class="admin-sidebar">
          <div>
            <div class="admin-brand-box">
              <a href="/" class="admin-brand-lockup" aria-label="ZAELZO Home">
                <img src="/assets/brand/wordmark-gold.png" alt="ZAELZO" />
                <span class="admin-brand-tag">Admin Atelier</span>
              </a>
            </div>

            <nav class="admin-nav" aria-label="Admin Navigation">
              <button type="button" class="admin-nav-btn ${state.activeTab === 'overview' ? 'is-active' : ''}" data-admin-tab="overview">
                <span class="admin-nav-left">Ringkasan</span>
              </button>
              <button type="button" class="admin-nav-btn ${state.activeTab === 'products' ? 'is-active' : ''}" data-admin-tab="products">
                <span class="admin-nav-left">Produk &amp; Stok</span>
                <span class="admin-nav-pill">${metrics.totalProducts}</span>
              </button>
              <button type="button" class="admin-nav-btn ${state.activeTab === 'orders' ? 'is-active' : ''}" data-admin-tab="orders">
                <span class="admin-nav-left">Pesanan</span>
                <span class="admin-nav-pill">${metrics.orderCount}</span>
              </button>
              <button type="button" class="admin-nav-btn ${state.activeTab === 'accounts' ? 'is-active' : ''}" data-admin-tab="accounts">
                <span class="admin-nav-left">Akun Member</span>
                <span class="admin-nav-pill">${metrics.userCount}</span>
              </button>
              <button type="button" class="admin-nav-btn ${state.activeTab === 'carts' ? 'is-active' : ''}" data-admin-tab="carts">
                <span class="admin-nav-left">Keranjang Akun</span>
                <span class="admin-nav-pill">${metrics.cartCount}</span>
              </button>
            </nav>
          </div>

          <div class="admin-sidebar-footer">
            <div class="admin-mode-badge ${state.mode === 'd1' ? 'is-d1' : ''}">
              <span class="admin-mode-dot"></span>
              <span>${state.mode === 'd1' ? 'Cloudflare D1 Live' : 'Mode Lokal Browser'}</span>
            </div>
            <a href="/" class="btn btn-outline-light btn-sm btn-full">Lihat Website</a>
            <button type="button" class="btn btn-sm btn-full" id="admin-lock-btn" style="color:rgba(246,243,238,0.62);border:1px solid var(--noir-border);">Kunci / Keluar</button>
          </div>
        </aside>

        <main class="admin-main">
          <header class="admin-topbar">
            <div>
              <span class="eyebrow">ZAELZO Control Center</span>
              <h1 class="admin-topbar-title">${tabMeta[state.activeTab] || 'Admin'}</h1>
            </div>
            <div class="admin-topbar-actions">
              <button type="button" class="btn btn-outline btn-sm" id="admin-refresh-btn">Muat Ulang</button>
              <button type="button" class="btn btn-primary btn-sm" id="admin-top-add-prod">+ Tambah Produk</button>
            </div>
          </header>

          <div class="admin-content">
            ${
              state.mode === 'local'
                ? `
                  <div class="admin-notice-banner">
                    <span><strong>Mode Lokal Browser:</strong> Perubahan produk, stok habis, pesanan, akun, &amp; keranjang tersimpan di browser ini. Hubungkan binding <code>DB</code> (Cloudflare D1) + Secret <code>ADMIN_KEY</code> di Cloudflare Pages agar seluruh perangkat sinkron permanen.</span>
                  </div>
                `
                : ''
            }
            ${tabHTML}
          </div>
        </main>
      </div>
    `;

    bindEvents();
  }

  function bindEvents() {
    document.querySelectorAll('[data-admin-tab]').forEach((btn) =>
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.adminTab;
        render();
      })
    );
    document.querySelectorAll('[data-switch-tab]').forEach((btn) =>
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.switchTab;
        render();
      })
    );

    document.getElementById('admin-refresh-btn')?.addEventListener('click', async () => {
      await loadDashboardData(state.adminKey);
      toast('Data dashboard diperbarui.');
    });

    document.getElementById('admin-top-add-prod')?.addEventListener('click', () =>
      openProductModal(null)
    );
    document.getElementById('btn-open-add-product')?.addEventListener('click', () =>
      openProductModal(null)
    );

    document.getElementById('admin-lock-btn')?.addEventListener('click', () => {
      state.unlocked = false;
      state.adminKey = '';
      try {
        sessionStorage.removeItem(SESSION_KEY_STORAGE);
      } catch {}
      render();
    });

    // Products tab bindings
    const prodSearch = document.getElementById('admin-product-search');
    prodSearch?.addEventListener('input', (e) => {
      state.productSearch = e.target.value;
      const caret = e.target.selectionStart;
      render();
      const next = document.getElementById('admin-product-search');
      if (next) {
        next.focus();
        next.setSelectionRange(caret, caret);
      }
    });

    document.querySelectorAll('[data-prod-filter]').forEach((btn) =>
      btn.addEventListener('click', () => {
        state.productFilter = btn.dataset.prodFilter;
        render();
      })
    );

    document.querySelectorAll('[data-toggle-soldout]').forEach((btn) =>
      btn.addEventListener('click', () => toggleWholeProductSoldOut(btn.dataset.toggleSoldout))
    );

    document.querySelectorAll('[data-save-vstock]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const pid = btn.dataset.saveVstock;
        const size = btn.dataset.vsize;
        const inp = document.querySelector(
          `[data-stock-input="${CSS.escape(pid)}"][data-stock-size="${CSS.escape(size)}"]`
        );
        updateVariantStock(pid, size, Number(inp?.value || 0), null);
      })
    );

    document.querySelectorAll('[data-toggle-vout]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const pid = btn.dataset.toggleVout;
        const size = btn.dataset.vsize;
        const currentlyOut = btn.dataset.isOut === '1';
        updateVariantStock(pid, size, currentlyOut ? 20 : 0, !currentlyOut);
      })
    );

    document.querySelectorAll('[data-edit-prod]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const found = state.customProducts.find((p) => p.id === btn.dataset.editProd);
        if (found) openProductModal(found);
      })
    );

    document.querySelectorAll('[data-del-prod]').forEach((btn) =>
      btn.addEventListener('click', () => deleteCustomProduct(btn.dataset.delProd))
    );

    // Orders tab bindings
    const ordSearch = document.getElementById('admin-order-search');
    ordSearch?.addEventListener('input', (e) => {
      state.orderSearch = e.target.value;
      const caret = e.target.selectionStart;
      render();
      const next = document.getElementById('admin-order-search');
      if (next) {
        next.focus();
        next.setSelectionRange(caret, caret);
      }
    });

    document.querySelectorAll('[data-order-filter]').forEach((btn) =>
      btn.addEventListener('click', () => {
        state.orderStatusFilter = btn.dataset.orderFilter;
        render();
      })
    );

    document.querySelectorAll('[data-order-status]').forEach((sel) =>
      sel.addEventListener('change', () => updateOrderStatus(sel.dataset.orderStatus, sel.value))
    );

    // Accounts tab bindings
    const accSearch = document.getElementById('admin-account-search');
    accSearch?.addEventListener('input', (e) => {
      state.accountSearch = e.target.value;
      const caret = e.target.selectionStart;
      render();
      const next = document.getElementById('admin-account-search');
      if (next) {
        next.focus();
        next.setSelectionRange(caret, caret);
      }
    });

    // Carts tab bindings
    const cartSearch = document.getElementById('admin-cart-search');
    cartSearch?.addEventListener('input', (e) => {
      state.cartSearch = e.target.value;
      const caret = e.target.selectionStart;
      render();
      const next = document.getElementById('admin-cart-search');
      if (next) {
        next.focus();
        next.setSelectionRange(caret, caret);
      }
    });
  }

  async function boot() {
    let savedKey = '';
    try {
      savedKey = sessionStorage.getItem(SESSION_KEY_STORAGE) || '';
    } catch {}

    // Detect mode (D1 vs Local) cleanly
    const probe = await adminFetch('/api/admin/overview', {
      method: 'GET',
      headers: savedKey ? { 'X-Admin-Key': savedKey } : {}
    });

    if (probe.unavailable) {
      state.mode = 'local';
      if (savedKey && savedKey === getLocalPin()) {
        await loadDashboardData(savedKey);
        return;
      }
      render();
      return;
    }

    state.mode = 'd1';
    if (probe.status === 200 && probe.data && probe.data.ok) {
      state.adminKey = savedKey;
      state.unlocked = true;
      state.orders = probe.data.orders || [];
      state.users = probe.data.users || [];
      state.carts = probe.data.carts || [];
      state.customProducts = probe.data.customProducts || [];
      state.stockOverrides = probe.data.stockOverrides || {};
      window.ZAELZO_CATALOG.applyCatalogOverrides({
        customProducts: state.customProducts,
        stockOverrides: state.stockOverrides,
        persist: true
      });
      render();
      return;
    }

    if (probe.data && probe.data.code === 'ADMIN_KEY_NOT_CONFIGURED') {
      state.gateError = probe.data.error;
    }
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
