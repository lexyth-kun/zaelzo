/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Production Store (Cart, Wishlist, Clean Accounts, Orders & Cloudflare D1 Sync)
   Zero dummy orders · Zero dummy points · Seamless Cloudflare Pages Functions API
   ========================================================================== */

window.ZAELZO_STORE = (function () {
  const KEYS = {
    CART: 'zaelzo_cart_v1',
    WISHLIST: 'zaelzo_wishlist_v1',
    VIAL: 'zaelzo_free_vial_v1',
    PROMO: 'zaelzo_promo_v1',
    GIFT: 'zaelzo_gift_note_v1',
    USER: 'zaelzo_user_v2',
    ACCOUNTS: 'zaelzo_accounts_v2',
    ORDERS: 'zaelzo_orders_v2',
    SCENT: 'zaelzo_scent_profile_v1',
    REVIEWS: 'zaelzo_custom_reviews_v1',
    CLEAN_FLAG: 'zaelzo_cleaned_legacy_v2'
  };

  // One-time cleanup of legacy demo keys so existing browsers don't keep dummy orders/points
  try {
    if (!localStorage.getItem(KEYS.CLEAN_FLAG)) {
      localStorage.removeItem('zaelzo_orders_v1');
      localStorage.removeItem('zaelzo_user_v1');
      localStorage.setItem(KEYS.CLEAN_FLAG, '1');
    }
  } catch {
    /* ignore storage restrictions */
  }

  const FREE_SHIPPING_THRESHOLD = 500000;
  const listeners = new Set();

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore quota errors */
    }
  }

  function emit(eventName = 'change') {
    listeners.forEach((fn) => {
      try {
        fn(eventName);
      } catch (e) {
        console.error(e);
      }
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function computeTier(points = 0) {
    const pts = Number(points) || 0;
    if (pts >= 3000) return 'Privé Noir';
    if (pts >= 1500) return 'Privé Gold';
    if (pts >= 500) return 'Privé Silver';
    return 'Privé Member';
  }

  function formatCurrentMonth() {
    return new Date().toLocaleDateString('id-ID', {
      month: 'short',
      year: 'numeric'
    });
  }

  async function apiRequest(path, options = {}) {
    try {
      const res = await fetch(path, {
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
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

  /* ---- CART ---- */
  function getCart() {
    return readJSON(KEYS.CART, []);
  }

  function saveCart(items) {
    writeJSON(KEYS.CART, items);
    emit('cart');
  }

  function addToCart(productId, variantSize, qty = 1) {
    const product = window.ZAELZO_CATALOG.getById(productId);
    if (!product) return null;
    const variant =
      product.variants.find((v) => v.size === variantSize) ||
      window.ZAELZO_CATALOG.getDefaultVariant(product);
    const items = getCart();
    const existing = items.find(
      (i) => i.productId === product.id && i.size === variant.size
    );
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        subtitle: product.subtitle,
        size: variant.size,
        price: variant.price,
        compareAt: variant.compareAt || null,
        image: product.image,
        qty
      });
    }
    saveCart(items);
    return { product, variant };
  }

  function updateQty(productId, size, delta) {
    const items = getCart();
    const idx = items.findIndex((i) => i.productId === productId && i.size === size);
    if (idx === -1) return;
    items[idx].qty += delta;
    if (items[idx].qty <= 0) {
      items.splice(idx, 1);
    }
    saveCart(items);
  }

  function removeFromCart(productId, size) {
    const items = getCart().filter(
      (i) => !(i.productId === productId && i.size === size)
    );
    saveCart(items);
  }

  function clearCart() {
    saveCart([]);
    try {
      localStorage.removeItem(KEYS.PROMO);
      localStorage.removeItem(KEYS.GIFT);
    } catch {
      /* ignore */
    }
    emit('cart');
  }

  function getCartCount() {
    return getCart().reduce((sum, item) => sum + item.qty, 0);
  }

  function getSubtotal() {
    return getCart().reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  /* ---- FREE VIAL, PROMO & GIFT NOTE ---- */
  function getFreeVial() {
    return readJSON(KEYS.VIAL, window.ZAELZO_CATALOG.FREE_VIALS[1].id);
  }

  function setFreeVial(vialId) {
    writeJSON(KEYS.VIAL, vialId);
    emit('vial');
  }

  function getPromo() {
    return readJSON(KEYS.PROMO, null);
  }

  function applyPromo(codeInput) {
    const code = String(codeInput || '').trim().toUpperCase();
    const match = window.ZAELZO_CATALOG.PROMO_CODES[code];
    if (!match) return { ok: false, message: 'Kode promo tidak ditemukan.' };
    writeJSON(KEYS.PROMO, { code, ...match });
    emit('promo');
    return { ok: true, promo: { code, ...match } };
  }

  function removePromo() {
    try {
      localStorage.removeItem(KEYS.PROMO);
    } catch {
      /* ignore */
    }
    emit('promo');
  }

  function getDiscountAmount(subtotal) {
    const promo = getPromo();
    if (!promo || subtotal <= 0) return 0;
    if (promo.type === 'percent') {
      return Math.round((subtotal * promo.value) / 100);
    }
    return Math.min(subtotal, promo.value);
  }

  function getGiftState() {
    return readJSON(KEYS.GIFT, { enabled: false, note: '' });
  }

  function setGiftState(state) {
    writeJSON(KEYS.GIFT, state);
    emit('gift');
  }

  /* ---- WISHLIST ---- */
  function getWishlist() {
    return readJSON(KEYS.WISHLIST, []);
  }

  function isWishlisted(productId) {
    return getWishlist().includes(productId);
  }

  function toggleWishlist(productId) {
    const list = getWishlist();
    const idx = list.indexOf(productId);
    let added = false;
    if (idx === -1) {
      list.push(productId);
      added = true;
    } else {
      list.splice(idx, 1);
    }
    writeJSON(KEYS.WISHLIST, list);
    emit('wishlist');
    return added;
  }

  /* ---- AUTH & ACCOUNT (CLEAN — 0 POINTS & 0 ORDERS ON NEW ACCOUNT) ---- */
  function getUser() {
    return readJSON(KEYS.USER, null);
  }

  function setLocalUser(user) {
    if (user) {
      writeJSON(KEYS.USER, user);
    } else {
      try {
        localStorage.removeItem(KEYS.USER);
      } catch {
        /* ignore */
      }
    }
    emit('auth');
  }

  async function syncSession() {
    const res = await apiRequest('/api/auth/me', { method: 'GET' });
    if (res.unavailable) {
      return getUser();
    }
    if (res.data && res.data.ok) {
      setLocalUser(res.data.user || null);
      return res.data.user || null;
    }
    return getUser();
  }

  async function registerUser({ name, email, password }) {
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '');

    if (!cleanName || !cleanEmail) {
      return { ok: false, error: 'Nama dan email wajib diisi.' };
    }
    if (cleanPassword.length < 6) {
      return { ok: false, error: 'Kata sandi minimal 6 karakter.' };
    }

    // Try Cloudflare D1 API first
    const res = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: cleanName,
        email: cleanEmail,
        password: cleanPassword
      })
    });

    if (!res.unavailable) {
      if (res.data && res.data.ok && res.data.user) {
        setLocalUser(res.data.user);
        return { ok: true, user: res.data.user, source: 'd1' };
      }
      return {
        ok: false,
        error: (res.data && res.data.error) || 'Gagal membuat akun.'
      };
    }

    // Local browser fallback (when Cloudflare D1 is not bound yet)
    const accounts = readJSON(KEYS.ACCOUNTS, {});
    if (accounts[cleanEmail]) {
      return {
        ok: false,
        error: 'Email sudah terdaftar. Silakan masuk melalui tab Sign In.'
      };
    }
    const newAccount = {
      id: 'local_' + Date.now(),
      email: cleanEmail,
      name: cleanName,
      password: cleanPassword,
      points: 0,
      tier: computeTier(0),
      joinedAt: formatCurrentMonth()
    };
    accounts[cleanEmail] = newAccount;
    writeJSON(KEYS.ACCOUNTS, accounts);

    const publicUser = {
      id: newAccount.id,
      email: newAccount.email,
      name: newAccount.name,
      points: 0,
      tier: computeTier(0),
      joinedAt: newAccount.joinedAt
    };
    setLocalUser(publicUser);
    return { ok: true, user: publicUser, source: 'local' };
  }

  async function loginUser({ email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '');

    if (!cleanEmail || !cleanPassword) {
      return { ok: false, error: 'Email dan kata sandi wajib diisi.' };
    }

    // Try Cloudflare D1 API first
    const res = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: cleanEmail, password: cleanPassword })
    });

    if (!res.unavailable) {
      if (res.data && res.data.ok && res.data.user) {
        setLocalUser(res.data.user);
        return { ok: true, user: res.data.user, source: 'd1' };
      }
      return {
        ok: false,
        error: (res.data && res.data.error) || 'Email atau kata sandi salah.'
      };
    }

    // Local browser fallback
    const accounts = readJSON(KEYS.ACCOUNTS, {});
    const existing = accounts[cleanEmail];
    if (!existing) {
      return {
        ok: false,
        error: 'Akun belum terdaftar. Silakan daftar terlebih dahulu di tab Create Account.'
      };
    }
    if (existing.password && existing.password !== cleanPassword) {
      return { ok: false, error: 'Email atau kata sandi salah.' };
    }

    const publicUser = {
      id: existing.id,
      email: existing.email,
      name: existing.name,
      points: Number(existing.points) || 0,
      tier: computeTier(existing.points),
      joinedAt: existing.joinedAt || formatCurrentMonth()
    };
    setLocalUser(publicUser);
    return { ok: true, user: publicUser, source: 'local' };
  }

  async function logoutUser() {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    setLocalUser(null);
  }

  /* ---- ORDERS (CLEAN — NO DUMMY ORDERS, SCOPED BY ACCOUNT / D1) ---- */
  function getOrders() {
    const allOrders = readJSON(KEYS.ORDERS, []);
    const user = getUser();
    if (!user || !user.email) return [];
    const email = user.email.toLowerCase();
    return allOrders.filter(
      (o) =>
        (o.ownerEmail && o.ownerEmail.toLowerCase() === email) ||
        (o.customer &&
          o.customer.email &&
          o.customer.email.toLowerCase() === email)
    );
  }

  async function syncOrders() {
    const res = await apiRequest('/api/orders', { method: 'GET' });
    if (res.unavailable || !res.data || !res.data.ok) {
      return getOrders();
    }
    const serverOrders = Array.isArray(res.data.orders) ? res.data.orders : [];
    const user = getUser();
    if (user && user.email) {
      const email = user.email.toLowerCase();
      const existing = readJSON(KEYS.ORDERS, []);
      const otherUsersOrders = existing.filter(
        (o) =>
          (o.ownerEmail || o.customer?.email || '').toLowerCase() !== email
      );
      const tagged = serverOrders.map((o) => ({ ...o, ownerEmail: email }));
      writeJSON(KEYS.ORDERS, [...tagged, ...otherUsersOrders]);
      emit('orders');
    }
    return serverOrders;
  }

  function makeLocalOrderId() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `ZLZ-${y}${m}${d}-${rand}`;
  }

  async function placeOrder(orderPayload) {
    const user = getUser();
    const ownerEmail = (
      (user && user.email) ||
      (orderPayload.customer && orderPayload.customer.email) ||
      ''
    ).toLowerCase();

    // Try saving permanently to Cloudflare D1 first
    const res = await apiRequest('/api/orders', {
      method: 'POST',
      body: JSON.stringify(orderPayload)
    });

    let record = null;
    if (!res.unavailable && res.data && res.data.ok && res.data.order) {
      record = { ...res.data.order, ownerEmail, persistedInD1: true };
    } else {
      const now = new Date();
      const dateStr = now.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
      record = {
        id: makeLocalOrderId(),
        date: dateStr,
        createdAt: now.toISOString(),
        status: 'Menunggu Pembayaran',
        ownerEmail,
        persistedInD1: false,
        ...orderPayload
      };
    }

    const allOrders = readJSON(KEYS.ORDERS, []);
    const deduped = allOrders.filter((o) => o.id !== record.id);
    deduped.unshift(record);
    writeJSON(KEYS.ORDERS, deduped);

    clearCart();
    emit('orders');
    return record;
  }

  /* ---- SCENT PROFILE ---- */
  function getScentProfile() {
    return readJSON(KEYS.SCENT, null);
  }

  function saveScentProfile(profile) {
    writeJSON(KEYS.SCENT, profile);
    emit('scent');
  }

  /* ---- CUSTOM REVIEWS ---- */
  function getReviewsFor(slug) {
    const all = readJSON(KEYS.REVIEWS, {});
    return all[slug] || [];
  }

  function addReview(slug, review) {
    const all = readJSON(KEYS.REVIEWS, {});
    if (!all[slug]) all[slug] = [];
    all[slug].unshift(review);
    writeJSON(KEYS.REVIEWS, all);
    emit('reviews');
  }

  return {
    FREE_SHIPPING_THRESHOLD,
    subscribe,
    getCart,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
    getCartCount,
    getSubtotal,
    getFreeVial,
    setFreeVial,
    getPromo,
    applyPromo,
    removePromo,
    getDiscountAmount,
    getGiftState,
    setGiftState,
    getWishlist,
    isWishlisted,
    toggleWishlist,
    getUser,
    syncSession,
    registerUser,
    loginUser,
    logoutUser,
    getOrders,
    syncOrders,
    placeOrder,
    getScentProfile,
    saveScentProfile,
    getReviewsFor,
    addReview
  };
})();
