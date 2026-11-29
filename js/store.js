/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Persistent Client Store (Cart, Wishlist, Auth, Orders, Scent Profile)
   ========================================================================== */

window.ZAELZO_STORE = (function () {
  const KEYS = {
    CART: 'zaelzo_cart_v1',
    WISHLIST: 'zaelzo_wishlist_v1',
    VIAL: 'zaelzo_free_vial_v1',
    PROMO: 'zaelzo_promo_v1',
    GIFT: 'zaelzo_gift_note_v1',
    USER: 'zaelzo_user_v1',
    ORDERS: 'zaelzo_orders_v1',
    SCENT: 'zaelzo_scent_profile_v1',
    REVIEWS: 'zaelzo_custom_reviews_v1'
  };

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
    localStorage.removeItem(KEYS.PROMO);
    localStorage.removeItem(KEYS.GIFT);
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
    localStorage.removeItem(KEYS.PROMO);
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

  /* ---- AUTH & ACCOUNT ---- */
  function getUser() {
    return readJSON(KEYS.USER, null);
  }

  function loginUser({ email, name }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const displayName =
      (name && name.trim()) ||
      cleanEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    const user = {
      email: cleanEmail,
      name: displayName || 'ZAELZO Member',
      tier: 'Privé Gold',
      points: 1240,
      joinedAt: 'Nov 2026'
    };
    writeJSON(KEYS.USER, user);
    emit('auth');
    return user;
  }

  function logoutUser() {
    localStorage.removeItem(KEYS.USER);
    emit('auth');
  }

  /* ---- ORDERS ---- */
  function getOrders() {
    const defaults = [
      {
        id: 'ZLZ-2026-8419',
        date: '12 Nov 2026',
        status: 'Delivered',
        total: 518000,
        shipping: 0,
        payment: 'QRIS Instant',
        vial: 'Solaris Ambre (2ml)',
        items: [
          {
            name: 'Roséa Velours',
            size: '50ML',
            qty: 1,
            price: 349000,
            image: '/assets/products/product-1.png'
          },
          {
            name: 'The Discovery Coffret',
            size: '5 × 2ML Coffret',
            qty: 1,
            price: 139000,
            image: '/assets/editorial/discovery-coffret.jpg'
          }
        ]
      }
    ];
    return readJSON(KEYS.ORDERS, defaults);
  }

  function placeOrder(orderPayload) {
    const orders = getOrders();
    const orderId =
      'ZLZ-2026-' + String(Math.floor(1000 + Math.random() * 9000));
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
    const record = {
      id: orderId,
      date: dateStr,
      status: 'Confirmed · Preparing Dispatch',
      ...orderPayload
    };
    orders.unshift(record);
    writeJSON(KEYS.ORDERS, orders);
    const user = getUser();
    if (user) {
      user.points = (user.points || 0) + Math.round(orderPayload.total / 1000);
      writeJSON(KEYS.USER, user);
    }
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
    loginUser,
    logoutUser,
    getOrders,
    placeOrder,
    getScentProfile,
    saveScentProfile,
    getReviewsFor,
    addReview
  };
})();
