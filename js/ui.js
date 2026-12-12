/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Global UI Shell: Header, Search Overlay, Cart Drawer,
   Mobile Drawer, Quick-Choose Modal, Product Card Renderer & Luxury Footer
   ========================================================================== */

window.ZAELZO_UI = (function () {
  const SOCIAL = {
    instagram: 'https://www.instagram.com/zaelzo.parfum',
    tiktok: 'https://www.tiktok.com/@zaelzo.parfum'
  };

  const ICONS = {
    menu: `<svg viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><path d="M0 8h26M0 16h26"/></svg>`,
    search: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>`,
    user: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>`,
    bag: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 8h12l1 12H5L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`,
    close: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="16" height="16" stroke-width="1.6"><path d="M12 20.5s-7.5-4.7-9.2-9.2C1.6 8 3.8 5 7 5c1.9 0 3.6 1 5 2.7C13.4 6 15.1 5 17 5c3.2 0 5.4 3 4.2 6.3-1.7 4.5-9.2 9.2-9.2 9.2z"/></svg>`,
    arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="15" height="15" stroke-width="1.6"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/></svg>`
  };

  function getActiveRoute() {
    const p = window.location.pathname;
    if (p.includes('/collection')) return 'collection';
    if (p.includes('/scent-finder')) return 'scent-finder';
    if (p.includes('/about')) return 'about';
    if (p.includes('/login')) return 'login';
    if (p.includes('/account')) return 'account';
    if (p.includes('/cart')) return 'cart';
    if (p.includes('/checkout')) return 'checkout';
    if (p.includes('/product')) return 'product';
    return 'home';
  }

  // Only the five house bottles have local WebP derivatives. Keep custom URLs intact.
  function catalogImage(src) {
    return (src || '').replace(/^\/assets\/products\/(product-[1-5]|bottle-[1-5]-cutout)\.png(\?.*)?$/, '/assets/catalog/$1.webp');
  }

  function bindCarousel({ root, stage, previous, next, slides, onChange }) {
    let index = 0;
    function step(direction) {
      const from = slides[index];
      index = (index + direction + slides.length) % slides.length;
      const to = slides[index];
      const keepFocus = from.contains(document.activeElement);
      if (window.ZAELZO_MOTION) window.ZAELZO_MOTION.swap(from, to, direction);
      else {
        from.hidden = true;
        to.hidden = false;
      }
      if (keepFocus) to.querySelector('a')?.focus({ preventScroll: true });
      onChange(index, to);
    }
    previous.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    root.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
    });
    let start;
    stage.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || event.target.closest('a, button')) return;
      start = event;
      stage.setPointerCapture(event.pointerId);
    });
    stage.addEventListener('pointercancel', () => { start = null; });
    stage.addEventListener('pointerup', event => {
      if (start?.pointerId !== event.pointerId) return;
      const dx = event.clientX - start.clientX;
      const dy = event.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
    });
  }

  /* ---- Toast Notification ---- */
  function toast(message) {
    let wrap = document.getElementById('zaelzo-toast-container');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'zaelzo-toast-container';
      wrap.className = 'toast-container';
      wrap.setAttribute('role', 'status');
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<span class="toast-accent"></span><span></span>';
    el.lastElementChild.textContent = message;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-visible'));
    setTimeout(() => {
      el.classList.remove('is-visible');
      setTimeout(() => el.remove(), 350);
    }, 3000);
  }

  /* ---- Global Shell Injection (Header, Overlays, Footer) ---- */
  function mountShell(options = {}) {
    const route = getActiveRoute();
    const isTransparent = Boolean(options.transparentHeader);
    const user = window.ZAELZO_STORE.getUser();

    const headerMount = document.getElementById('zaelzo-header-mount');
    if (headerMount) {
      headerMount.innerHTML = `
        <header class="site-header ${isTransparent ? 'header-transparent' : ''}" id="site-header">
          <div class="container header-inner">
            <nav class="nav-left" aria-label="Navigasi utama">
              <button class="mobile-menu-btn" id="open-mobile-menu" aria-label="Buka menu" aria-controls="mobile-drawer">
                ${ICONS.menu}
              </button>
              <a href="/collection/" class="nav-link ${route === 'collection' ? 'is-active' : ''}">Koleksi</a>
              <a href="/scent-finder/" class="nav-link ${route === 'scent-finder' ? 'is-active' : ''}">Scent Finder</a>
            </nav>

            <a href="/" class="brand-wordmark brand-logo-link" aria-label="ZAELZO Home">
              <img
                src="${isTransparent ? '/assets/brand/wordmark-gold.png' : '/assets/brand/wordmark-dark.png'}"
                alt="ZAELZO"
                id="header-brand-logo"
                class="brand-logo-img"
                width="900" height="183"
              />
            </a>

            <div class="nav-right">
              <button class="header-icon-btn" id="open-search-btn" aria-label="Cari parfum" aria-controls="search-overlay">
                ${ICONS.search}
                <span class="icon-label">Search</span>
              </button>
              <a href="${user ? '/account/' : '/login/'}" class="header-icon-btn" id="header-auth-link" aria-label="Akun">
                ${ICONS.user}
                <span class="icon-label" id="header-auth-label">Akun</span>
              </a>
              <button class="header-icon-btn" id="open-cart-btn" aria-label="Keranjang" aria-controls="cart-drawer">
                ${ICONS.bag}
                <span class="icon-label">Bag</span>
                <span class="cart-badge" id="header-cart-badge" data-count="0">0</span>
              </button>
            </div>
          </div>
        </header>
      `;
    }

    const footerMount = document.getElementById('zaelzo-footer-mount');
    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-top">
              <div>
                <a href="/" class="footer-brand-lockup" aria-label="ZAELZO Home">
                  <img src="/assets/brand/logo-monogram-transparent.svg" alt="" class="footer-monogram-img" aria-hidden="true" />
                  <img src="/assets/brand/wordmark-gold.png" alt="ZAELZO" class="footer-wordmark-img" />
                </a>
                <p class="footer-brand-desc">
                  Rumah parfum Indonesia. Setiap Extrait de Parfum kami racik dalam jumlah kecil dan kami matangkan selama enam minggu.
                </p>
              </div>

              <div>
                <h3 class="footer-col-title">Koleksi</h3>
                <ul class="footer-links">
                  <li><a href="/collection/">Semua parfum</a></li>
                  <li><a href="/collection/?category=Discovery+%26+Bundles">Kotak Penjelajah &amp; Paket</a></li>
                  <li><a href="/collection/?gender=For+Her">For Her</a></li>
                  <li><a href="/collection/?gender=For+Him">For Him</a></li>
                  <li><a href="/scent-finder/">Scent Advisor</a></li>
                </ul>
              </div>

              <div>
                <h3 class="footer-col-title">Layanan</h3>
                <ul class="footer-links">
                  <li><a href="/about/">Tentang ZAELZO</a></li>
                  <li><a href="/cart/">Keranjang</a></li>
                  <li><a href="/login/">Akun ZAELZO</a></li>
                  <li><a href="/about/#boutiques">Toko resmi</a></li>
                  <li><a href="/about/#authenticity">BPOM &amp; Keaslian</a></li>
                </ul>
              </div>

              <div>
                <h3 class="footer-col-title">Keistimewaan</h3>
                <p class="footer-newsletter-text">Gunakan kode <strong>ZAELZO15</strong> untuk potongan 15%. Pilih satu vial 2 ml gratis untuk setiap pesanan.</p>
                <a class="link-underline" href="/#bundle-builder">Rangkai Trio</a>
              </div>
            </div>

            <div class="footer-bottom">
              <p>&copy; 2026 ZAELZO House of Perfume. All rights reserved.</p>
              <nav class="footer-social-links" aria-label="Social Media">
                <a href="${SOCIAL.instagram}" target="_blank" rel="noopener noreferrer">Instagram</a>
                <a href="${SOCIAL.tiktok}" target="_blank" rel="noopener noreferrer">TikTok</a>
              </nav>
            </div>
          </div>
        </footer>
      `;
    }

    mountOverlays();
    bindShellEvents(isTransparent);
    syncGlobalCounters();
    if (route !== 'login' && route !== 'account' && !window.__zaelzoSessionSynced) {
      window.__zaelzoSessionSynced = true;
      window.ZAELZO_STORE.syncSession().then(syncGlobalCounters);
    }
    window.ZAELZO_CATALOG.onCatalogUpdate(() => {
      if (activeOverlay?.id === 'cart-drawer') renderCartDrawer();
      if (activeOverlay?.id === 'search-overlay') renderSearchResults(document.getElementById('global-search-input').value);
    });
    window.ZAELZO_STORE.subscribe(() => {
      syncGlobalCounters();
      renderCartDrawer();
      refreshWishlistButtons();
    });
  }

  function mountOverlays() {
    if (document.getElementById('zaelzo-global-overlays')) return;
    const div = document.createElement('div');
    div.id = 'zaelzo-global-overlays';
    div.innerHTML = `
      <div class="global-backdrop" id="global-backdrop"></div>

      <!-- Menu utama Drawer -->
      <aside class="mobile-drawer" id="mobile-drawer" aria-label="Menu utama">
        <div class="drawer-header">
          <a href="/" class="drawer-brand-lockup" aria-label="ZAELZO Home">
            <img src="/assets/brand/wordmark-gold.png" alt="ZAELZO" class="drawer-wordmark-img" style="height:17px;max-height:18px;width:auto;display:block;object-fit:contain;" />
          </a>
          <button class="drawer-close-btn" data-close-overlay aria-label="Tutup menu">${ICONS.close}</button>
        </div>
        <nav class="mobile-nav-list">
          <a href="/" class="mobile-nav-link"><span>Beranda</span>${ICONS.arrow}</a>
          <a href="/collection/" class="mobile-nav-link"><span>Koleksi</span>${ICONS.arrow}</a>
          <a href="/scent-finder/" class="mobile-nav-link"><span>Scent Finder</span>${ICONS.arrow}</a>
          <a href="/collection/?category=Discovery+%26+Bundles" class="mobile-nav-link"><span>Discovery &amp; Bundles</span>${ICONS.arrow}</a>
          <a href="/about/" class="mobile-nav-link"><span>Tentang ZAELZO</span>${ICONS.arrow}</a>
          <a href="/cart/" class="mobile-nav-link"><span>Keranjang</span>${ICONS.arrow}</a>
          <a href="/login/" class="mobile-nav-link" id="mobile-auth-link"><span>Akun / Masuk</span>${ICONS.arrow}</a>
        </nav>
        <div class="mobile-nav-footer">
          <div class="mobile-social-row">
            <a href="${SOCIAL.instagram}" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="${SOCIAL.tiktok}" target="_blank" rel="noopener noreferrer">TikTok</a>
          </div>
        </div>
      </aside>

      <!-- Global Search Overlay -->
      <section class="search-overlay" id="search-overlay" aria-label="Search Catalog">
        <div class="container search-overlay-inner">
          <div class="search-input-row">
            ${ICONS.search}
            <input type="search" id="global-search-input" aria-label="Cari nama parfum atau aroma" placeholder="Cari nama parfum atau aroma" autocomplete="off" />
            <button class="drawer-close-btn" data-close-overlay aria-label="Tutup pencarian">${ICONS.close}</button>
          </div>
          <div class="search-quick-tags">
            <button class="search-tag-btn" data-search-term="Cinta Pertama">Cinta Pertama</button>
            <button class="search-tag-btn" data-search-term="Melati">Melati Kedaton</button>
            <button class="search-tag-btn" data-search-term="Gourmand">Cerita Popcorn</button>
            <button class="search-tag-btn" data-search-term="Hutan">Hutan Hujan Amazon</button>
            <button class="search-tag-btn" data-search-term="Pantai">Tepi Pantai</button>
            <button class="search-tag-btn" data-search-term="Penjelajah">Kotak Penjelajah</button>
          </div>
          <div class="search-results-grid" id="global-search-results"></div>
        </div>
      </section>

      <!-- Slide-Out Shopping Bag Drawer -->
      <aside class="cart-drawer" id="cart-drawer" aria-label="Shopping Bag">
        <div class="cart-drawer-header">
          <h2>Keranjang (<span id="drawer-cart-count">0</span>)</h2>
          <button class="drawer-close-btn" data-close-overlay aria-label="Tutup keranjang">${ICONS.close}</button>
        </div>
        <div class="cart-perk-bar">
          <div class="cart-perk-text">
            <span id="drawer-perk-msg">Free 2ML Vial included · Free Shipping at <span class="nominal-num">Rp 150.000</span></span>
            <strong id="drawer-perk-pct" class="nominal-num">0%</strong>
          </div>
          <div class="cart-perk-track"><div class="cart-perk-fill" id="drawer-perk-fill" style="width:0%"></div></div>
        </div>
        <div class="cart-drawer-body" id="cart-drawer-body"></div>
        <div class="cart-drawer-footer" id="cart-drawer-footer">
          <div class="drawer-discount" id="drawer-discount" hidden></div>
          <div class="drawer-subtotal-row">
            <span class="drawer-subtotal-label">Subtotal</span>
            <span class="drawer-subtotal-val" id="drawer-subtotal-val">Rp 0</span>
          </div>
          <p class="drawer-note">Pilih vial gratis di keranjang. Ongkir dihitung saat checkout.</p>
          <div class="drawer-actions">
            <a href="/cart/" class="btn btn-outline btn-sm">Keranjang</a>
            <a href="/checkout/" class="btn btn-primary btn-sm">Checkout</a>
          </div>
        </div>
      </aside>

      <!-- Quick Choose Options Modal -->
      <div class="quick-modal" id="quick-modal" role="dialog" aria-label="Choose Fragrance Options"></div>
    `;
    document.body.appendChild(div);
  }

  let activeOverlay, restoreFocus;
  function closeAllOverlays() {
    document.body.classList.remove('no-scroll');
    if (activeOverlay) {
      activeOverlay.removeAttribute('aria-modal');
      activeOverlay = null;
      restoreFocus?.focus({ preventScroll: true });
      restoreFocus = null;
    }
    document.getElementById('global-backdrop')?.classList.remove('is-open');
    document.getElementById('mobile-drawer')?.classList.remove('is-open');
    document.getElementById('search-overlay')?.classList.remove('is-open');
    document.getElementById('cart-drawer')?.classList.remove('is-open');
    document.getElementById('quick-modal')?.classList.remove('is-open');
    document.getElementById('collection-filter-sidebar')?.classList.remove('is-open');
  }

  function openOverlay(id) {
    closeAllOverlays();
    document.body.classList.add('no-scroll');
    document.getElementById('global-backdrop')?.classList.add('is-open');
    activeOverlay = document.getElementById(id);
    restoreFocus = document.activeElement;
    activeOverlay.setAttribute('role', 'dialog');
    activeOverlay.setAttribute('aria-modal', 'true');
    activeOverlay.classList.add('is-open');
    const entry = activeOverlay.querySelector('input[type=search], [data-close-overlay]');
    entry?.focus({ preventScroll: true });
  }

  function openCartDrawer() {
    renderCartDrawer();
    openOverlay('cart-drawer');
  }

  function openSearchOverlay() {
    renderSearchResults(document.getElementById('global-search-input').value);
    openOverlay('search-overlay');
  }

  function openQuickModal(productId) {
    const product = window.ZAELZO_CATALOG.getById(productId);
    if (!product) return;
    const modal = document.getElementById('quick-modal');
    if (!modal) return;
    let selectedVariant = window.ZAELZO_CATALOG.getDefaultVariant(product);

    function render() {
      const selOut = window.ZAELZO_CATALOG.isVariantOutOfStock(product, selectedVariant);
      modal.innerHTML = `
        <div class="quick-modal-grid">
          <div class="quick-modal-media ${product.isCoverImage ? 'media-cover' : ''}">
            <img src="${catalogImage(product.image)}" alt="${product.name}" />
          </div>
          <div class="quick-modal-content">
            <button class="quick-modal-close" data-close-overlay aria-label="Close">${ICONS.close}</button>
            <span class="eyebrow">${product.archetype} · ${product.scentFamily}</span>
            <h3 class="display-serif" style="font-size:2rem;">${product.name}</h3>
            <p style="font-size:0.86rem;color:var(--ink-muted);">${product.tagline}</p>
            <div class="price-group">
              <span class="pdp-price" style="font-size:1.5rem;">${window.ZAELZO_CATALOG.formatIDR(selectedVariant.price)}</span>
              ${
                selectedVariant.compareAt
                  ? `<span class="price-compare">${window.ZAELZO_CATALOG.formatIDR(selectedVariant.compareAt)}</span>`
                  : ''
              }
              ${selOut ? `<span class="badge badge--soldout">Stok Habis</span>` : ''}
            </div>
            <div>
              <p class="eyebrow eyebrow--muted" style="margin-bottom:0.55rem;">Pilih ukuran</p>
              <div class="variant-selector-grid" style="grid-template-columns:repeat(2,1fr);">
                ${product.variants
                  .map((v) => {
                    const out = window.ZAELZO_CATALOG.isVariantOutOfStock(product, v);
                    return `
                    <button type="button" class="variant-pill ${v.size === selectedVariant.size ? 'is-selected' : ''} ${out ? 'is-sold-out' : ''}" data-qm-size="${v.size}">
                      <span class="variant-pill-size">${v.size}</span>
                      <span class="variant-pill-price">${out ? 'Stok Habis' : window.ZAELZO_CATALOG.formatIDR(v.price)}</span>
                    </button>
                  `;
                  })
                  .join('')}
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:0.55rem;margin-top:0.5rem;">
              <button type="button" class="btn btn-primary btn-full" id="qm-add-btn" ${selOut ? 'disabled' : ''}>
                <span>${selOut ? 'Stok Habis' : `Tambahkan · ${window.ZAELZO_CATALOG.formatIDRHTML(selectedVariant.price)}`}</span>
              </button>
              <a href="/product/?slug=${product.slug}" class="btn btn-outline btn-full btn-sm">Lihat detail parfum</a>
            </div>
          </div>
        </div>
      `;

      modal.querySelectorAll('[data-close-overlay]').forEach((b) =>
        b.addEventListener('click', closeAllOverlays)
      );
      modal.querySelectorAll('[data-qm-size]').forEach((b) =>
        b.addEventListener('click', () => {
          const found = product.variants.find((v) => v.size === b.dataset.qmSize);
          if (found) {
            selectedVariant = found;
            render();
            modal.querySelector('.is-selected')?.focus({ preventScroll: true });
          }
        })
      );
      modal.querySelector('#qm-add-btn')?.addEventListener('click', () => {
        const res = window.ZAELZO_STORE.addToCart(product.id, selectedVariant.size, 1);
        if (res) {
          closeAllOverlays();
          openCartDrawer();
          toast(`${product.name} (${selectedVariant.size}) ditambahkan ke keranjang.`);
        }
      });
    }

    render();
    openOverlay('quick-modal');
  }

  function renderSearchResults(query) {
    const container = document.getElementById('global-search-results');
    if (!container) return;
    const q = String(query || '').trim().toLowerCase();
    const matches = window.ZAELZO_CATALOG.PRODUCTS.filter((p) => {
      if (!q) return true;
      const haystack = [
        p.name,
        p.archetype,
        p.scentFamily,
        p.category,
        p.gender,
        p.tagline,
        ...p.characters,
        ...p.notes.top,
        ...p.notes.heart,
        ...p.notes.base
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    }).slice(0, 8);

    if (!matches.length) {
      const message = document.createElement('p');
      message.className = 'search-empty';
      message.textContent = `Tidak ada parfum yang cocok untuk “${query}”. Coba cari gaharu, melati, atau jeruk.`;
      container.replaceChildren(message);
      return;
    }

    container.innerHTML = matches
      .map((p) => {
        const def = window.ZAELZO_CATALOG.getDefaultVariant(p);
        return `
          <a href="/product/?slug=${p.slug}" class="search-result-card">
            <img src="${catalogImage(p.image)}" alt="${p.name}" />
            <div class="search-result-info">
              <h4>${p.name}</h4>
              <p>${p.scentFamily} · ${window.ZAELZO_CATALOG.formatIDRHTML(def.price)}</p>
            </div>
          </a>
        `;
      })
      .join('');
  }

  function renderCartDrawer() {
    const body = document.getElementById('cart-drawer-body');
    const footer = document.getElementById('cart-drawer-footer');
    if (!body) return;

    const items = window.ZAELZO_STORE.getCart();
    const count = window.ZAELZO_STORE.getCartCount();
    const subtotal = window.ZAELZO_STORE.getSubtotal();
    const threshold = window.ZAELZO_STORE.FREE_SHIPPING_THRESHOLD;

    const countEl = document.getElementById('drawer-cart-count');
    if (countEl) countEl.textContent = count;

    const pct = Math.min(100, Math.round((subtotal / threshold) * 100));
    const fill = document.getElementById('drawer-perk-fill');
    const msg = document.getElementById('drawer-perk-msg');
    const pctEl = document.getElementById('drawer-perk-pct');
    if (fill) fill.style.width = pct + '%';
    if (pctEl) pctEl.textContent = pct + '%';
    if (msg) {
      if (subtotal >= threshold) {
        msg.textContent = 'Gratis ongkir dan satu vial 2 ml';
      } else {
        const rem = threshold - subtotal;
        msg.innerHTML = `Tambah ${window.ZAELZO_CATALOG.formatIDRHTML(rem)} lagi untuk gratis ongkir`;
      }
    }

    const subEl = document.getElementById('drawer-subtotal-val');
    const discount = window.ZAELZO_STORE.getDiscountAmount(subtotal);
    const discountLine = document.getElementById('drawer-discount');
    discountLine.hidden = !discount;
    discountLine.textContent = discount ? `Diskon ${window.ZAELZO_STORE.getPromo().code} −${window.ZAELZO_CATALOG.formatIDR(discount)}` : '';
    if (subEl) subEl.textContent = window.ZAELZO_CATALOG.formatIDR(subtotal - discount);

    if (!items.length) {
      if (footer) footer.style.display = 'none';
      body.innerHTML = `
        <div class="cart-empty-state">
          <span class="eyebrow">Keranjang</span>
          <h3>Keranjang Anda kosong</h3>
          <p>Mulai jelajahi koleksi Extrait de Parfum ZAELZO atau temukan aroma khas Anda lewat Scent Advisor.</p>
          <a href="/collection/" class="btn btn-primary btn-sm">Jelajahi koleksi</a>
          <a href="/scent-finder/" class="link-underline">Coba Scent Finder</a>
        </div>
      `;
      return;
    }

    if (footer) footer.style.display = 'flex';

    // Pick a "Pair With" recommendation not currently in cart
    const inCartIds = new Set(items.map((i) => i.productId));
    const catalog = window.ZAELZO_CATALOG;
    const upsell = catalog.PRODUCTS.find(p => !inCartIds.has(p.id) && !catalog.isProductSoldOut(p));
    const upsellVar = upsell && catalog.getDefaultVariant(upsell);

    body.innerHTML = `
      ${items
        .map(
          (item) => `
          <div class="drawer-item">
            <a href="/product/?slug=${item.slug}" class="drawer-item-img">
              <img src="${catalogImage(item.image)}" alt="${item.name}" />
            </a>
            <div class="drawer-item-info">
              <div class="drawer-item-top">
                <a href="/product/?slug=${item.slug}" class="drawer-item-title">${item.name}</a>
                <button class="drawer-item-remove" data-remove-id="${item.productId}" data-remove-size="${item.size}">Hapus</button>
              </div>
              <span class="drawer-item-variant">${item.subtitle} · ${item.size}</span>
              <div class="drawer-item-bottom">
                <div class="qty-stepper">
                  <button type="button" data-qty-id="${item.productId}" data-qty-size="${item.size}" data-qty-delta="-1" aria-label="Decrease quantity">&minus;</button>
                  <span>${item.qty}</span>
                  <button type="button" data-qty-id="${item.productId}" data-qty-size="${item.size}" data-qty-delta="1" aria-label="Increase quantity">+</button>
                </div>
                <strong>${window.ZAELZO_CATALOG.formatIDR(item.price * item.qty)}</strong>
              </div>
            </div>
          </div>
        `
        )
        .join('')}

      ${upsell ? `
      <div class="drawer-pair-section">
        <p class="drawer-pair-title">Aroma pendamping</p>
        <div class="drawer-pair-card">
          <img src="${catalogImage(upsell.image)}" alt="${upsell.name}" />
          <div class="drawer-pair-card-info">
            <h4>${upsell.name}</h4>
            <p>${upsellVar.size} · ${window.ZAELZO_CATALOG.formatIDRHTML(upsellVar.price)}</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-upsell-id="${upsell.id}" data-upsell-size="${upsellVar.size}">Tambah</button>
        </div>
      </div>
      ` : ''}
    `;

    body.querySelectorAll('[data-qty-id]').forEach((btn) =>
      btn.addEventListener('click', () => {
        window.ZAELZO_STORE.updateQty(
          btn.dataset.qtyId,
          btn.dataset.qtySize,
          Number(btn.dataset.qtyDelta)
        );
      })
    );
    body.querySelectorAll('[data-remove-id]').forEach((btn) =>
      btn.addEventListener('click', () => {
        window.ZAELZO_STORE.removeFromCart(
          btn.dataset.removeId,
          btn.dataset.removeSize
        );
      })
    );
    body.querySelectorAll('[data-upsell-id]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const added = window.ZAELZO_STORE.addToCart(
          btn.dataset.upsellId,
          btn.dataset.upsellSize,
          1
        );
        if (added) toast(`${upsell.name} ditambahkan untuk layering.`);
      })
    );
  }

  function syncGlobalCounters() {
    const count = window.ZAELZO_STORE.getCartCount();
    const badge = document.getElementById('header-cart-badge');
    if (badge) {
      badge.textContent = count;
      badge.setAttribute('data-count', String(count));
      badge.parentElement.setAttribute('aria-label', `Keranjang, ${count} item`);
    }
    const user = window.ZAELZO_STORE.getUser();
    const authLink = document.getElementById('header-auth-link');
    const authLabel = document.getElementById('header-auth-label');
    const mobileAuth = document.getElementById('mobile-auth-link');
    if (authLink) authLink.setAttribute('href', user ? '/account/' : '/login/');
    if (authLabel) authLabel.textContent = user ? user.name.split(' ')[0] : 'Login';
    if (mobileAuth) {
      mobileAuth.setAttribute('href', user ? '/account/' : '/login/');
      const sp = mobileAuth.querySelector('span');
      if (sp) sp.textContent = user ? `Account (${user.name.split(' ')[0]})` : 'Akun / Masuk';
    }
  }

  function refreshWishlistButtons() {
    document.querySelectorAll('[data-wishlist-id]').forEach((btn) => {
      const active = window.ZAELZO_STORE.isWishlisted(btn.dataset.wishlistId);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function bindShellEvents(isTransparent) {
    document.getElementById('open-mobile-menu')?.addEventListener('click', () => openOverlay('mobile-drawer'));
    document.getElementById('open-search-btn')?.addEventListener('click', openSearchOverlay);
    document.getElementById('open-cart-btn')?.addEventListener('click', openCartDrawer);
    document.getElementById('global-backdrop')?.addEventListener('click', closeAllOverlays);

    document.querySelectorAll('[data-close-overlay]').forEach((btn) =>
      btn.addEventListener('click', closeAllOverlays)
    );

    const searchInput = document.getElementById('global-search-input');
    searchInput?.addEventListener('input', (e) => renderSearchResults(e.target.value));
    document.querySelectorAll('[data-search-term]').forEach((btn) =>
      btn.addEventListener('click', () => {
        if (searchInput) searchInput.value = btn.dataset.searchTerm;
        renderSearchResults(btn.dataset.searchTerm);
      })
    );

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllOverlays();
      if (e.key !== 'Tab' || !activeOverlay) return;
      const controls = [...activeOverlay.querySelectorAll('a[href], button:enabled, input:enabled, select:enabled, textarea:enabled')]
        .filter(el => el.getClientRects().length);
      if (!controls.length) return;
      const first = controls[0], last = controls[controls.length - 1];
      if (!activeOverlay.contains(document.activeElement) ||
          document.activeElement === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    });

    const header = document.getElementById('site-header');
    if (header) {
      let lastScrollY = window.scrollY;
      let ticking = false;

      const updateHeaderOnScroll = () => {
        ticking = false;
        const y = Math.max(0, window.scrollY);
        const isMobile = window.innerWidth <= 860;
        const overlayOpen = document.body.classList.contains('no-scroll');

        if (isTransparent) {
          header.classList.toggle('is-scrolled', y > 26);
          const lightTrigger = document.getElementById('light-surface-start');
          let isLight = false;
          if (lightTrigger) {
            const rect = lightTrigger.getBoundingClientRect();
            isLight = rect.top <= header.offsetHeight;
            header.classList.toggle('is-light-surface', isLight);
          }
          const brandImg = document.getElementById('header-brand-logo');
          if (brandImg) {
            const targetSrc = isLight
              ? '/assets/brand/wordmark-dark.png'
              : '/assets/brand/wordmark-gold.png';
            if (brandImg.getAttribute('src') !== targetSrc) {
              brandImg.setAttribute('src', targetSrc);
            }
          }
        }

        if (!isMobile || overlayOpen || y <= 56) {
          header.classList.remove('is-header-hidden');
        } else {
          const delta = y - lastScrollY;
          if (delta > 8 && y > 88) {
            header.classList.add('is-header-hidden');
          } else if (delta < -10) {
            header.classList.remove('is-header-hidden');
          }
        }
        lastScrollY = y;
      };

      const onScroll = () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateHeaderOnScroll);
        }
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', () => {
        if (window.innerWidth > 860) {
          header.classList.remove('is-header-hidden');
        }
      });
      updateHeaderOnScroll();
    }
  }

  /* ---- Reusable Marketplace Product Card HTML + Binding ---- */
  function createProductCardHTML(product) {
    const def = window.ZAELZO_CATALOG.getDefaultVariant(product);
    const wish = window.ZAELZO_STORE.isWishlisted(product.id);
    const allSoldOut = window.ZAELZO_CATALOG.isProductSoldOut(product);
    const defSoldOut = window.ZAELZO_CATALOG.isVariantOutOfStock(product, def);
    const discountPct = def.compareAt
      ? Math.round(((def.compareAt - def.price) / def.compareAt) * 100)
      : 0;
    const badgeClass =
      product.badgeType === 'sale'
        ? 'badge--sale'
        : product.badgeType === 'bronze'
        ? 'badge--bronze'
        : '';

    return `
      <article class="product-card ${allSoldOut ? 'is-sold-out' : ''}" data-product-card="${product.id}">
        <div class="product-card-media ${product.isCoverImage ? 'media-cover' : ''}">
          <div class="product-badges">
            ${allSoldOut ? `<span class="badge badge--soldout">Stok Habis</span>` : ''}
            ${!allSoldOut && product.badge ? `<span class="badge ${badgeClass}">${product.badge}</span>` : ''}
            ${!allSoldOut && discountPct > 0 && product.badgeType !== 'sale' ? `<span class="badge badge--light">-${discountPct}%</span>` : ''}
          </div>
          <button type="button" class="wishlist-btn ${wish ? 'is-active' : ''}" data-wishlist-id="${product.id}" aria-label="Simpan ke favorit" aria-pressed="${wish}">
            ${ICONS.heart}
          </button>
          <a href="/product/?slug=${product.slug}" style="display:flex;width:100%;height:100%;align-items:center;justify-content:center;">
            <img src="${catalogImage(product.image)}" alt="${product.name} — ${product.subtitle}" loading="lazy" />
          </a>

          <div class="product-card-quickbar">
            <div class="quick-sizes">
              ${product.variants
                .map((v) => {
                  const vOut = window.ZAELZO_CATALOG.isVariantOutOfStock(product, v);
                  return `
                  <button type="button" class="quick-size-btn ${v.size === def.size ? 'is-selected' : ''} ${vOut ? 'is-sold-out' : ''}" aria-pressed="${v.size === def.size}" data-card-size="${v.size}" data-card-price="${v.price}" data-card-compare="${v.compareAt || ''}" data-card-soldout="${vOut ? '1' : '0'}">
                    ${v.size.replace(' Vial', '').replace(' Coffret', '').replace(' Collector Vault', '')}
                  </button>
                `;
                })
                .join('')}
            </div>
            <button type="button" class="quick-add-btn" data-quick-add="${product.id}" data-selected-size="${def.size}" ${defSoldOut ? 'disabled' : ''}>
              ${defSoldOut ? 'Stok Habis' : `Tambah · ${window.ZAELZO_CATALOG.formatIDRHTML(def.price)}`}
            </button>
          </div>
        </div>

        <div class="product-card-body">
          <div class="product-card-meta">
            <span>${product.scentFamily} · ${product.gender}</span>
            <span class="product-card-rating"><span>★</span> ${product.rating.toFixed(2)}</span>
          </div>
          <h3 class="product-card-title">
            <a href="/product/?slug=${product.slug}">${product.name}</a>
          </h3>
          <p class="product-card-notes">${product.notes.top.slice(0, 2).join(', ')} · ${product.notes.base[0]}</p>

          <div class="product-card-footer">
            <div class="price-group">
              <span class="price-current" data-display-price>${window.ZAELZO_CATALOG.formatIDR(def.price)}</span>
              ${
                def.compareAt
                  ? `<span class="price-compare" data-display-compare>${window.ZAELZO_CATALOG.formatIDR(def.compareAt)}</span>`
                  : `<span class="price-compare" data-display-compare style="display:none"></span>`
              }
            </div>
            <span data-display-size>${allSoldOut ? 'Stok Habis' : def.size}</span>
          </div>

          <div class="product-card-mobile-cta">
            <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-mobile-quick-add="${product.id}" data-size="${def.size}" ${defSoldOut ? 'disabled' : ''}>${defSoldOut ? 'Stok Habis' : 'Tambah'}</button>
            <button type="button" class="btn btn-outline btn-sm" data-open-quick-modal="${product.id}">Ukuran</button>
          </div>
        </div>
      </article>
    `;
  }

  function bindProductCards(scope = document) {
    scope.querySelectorAll('[data-product-card]').forEach((card) => {
      const prodId = card.dataset.productCard;
      const quickBtn = card.querySelector('[data-quick-add]');
      const priceEl = card.querySelector('[data-display-price]');
      const compEl = card.querySelector('[data-display-compare]');

      card.querySelectorAll('[data-card-size]').forEach((sizeBtn) => {
        sizeBtn.addEventListener('click', (e) => {
          e.preventDefault();
          card.querySelectorAll('[data-card-size]').forEach(b => {
            b.classList.toggle('is-selected', b === sizeBtn);
            b.setAttribute('aria-pressed', b === sizeBtn);
          });
          const price = Number(sizeBtn.dataset.cardPrice);
          const comp = Number(sizeBtn.dataset.cardCompare || 0);
          const isOut = sizeBtn.dataset.cardSoldout === '1';
          card.querySelector('[data-display-size]').textContent = isOut ? 'Stok Habis' : sizeBtn.dataset.cardSize;
          const mobileAdd = card.querySelector('[data-mobile-quick-add]');
          mobileAdd.dataset.size = sizeBtn.dataset.cardSize;
          mobileAdd.disabled = isOut;
          mobileAdd.textContent = isOut ? 'Stok Habis' : 'Tambah';
          if (quickBtn) {
            quickBtn.dataset.selectedSize = sizeBtn.dataset.cardSize;
            quickBtn.disabled = isOut;
            quickBtn.innerHTML = isOut
              ? 'Stok Habis'
              : `Tambah · ${window.ZAELZO_CATALOG.formatIDRHTML(price)}`;
          }
          if (priceEl) priceEl.textContent = window.ZAELZO_CATALOG.formatIDR(price);
          if (compEl) {
            if (comp > price) {
              compEl.style.display = 'inline';
              compEl.textContent = window.ZAELZO_CATALOG.formatIDR(comp);
            } else {
              compEl.style.display = 'none';
            }
          }
        });
      });

      quickBtn?.addEventListener('click', () => {
        const size = quickBtn.dataset.selectedSize;
        const res = window.ZAELZO_STORE.addToCart(prodId, size, 1);
        if (res) {
          openCartDrawer();
          toast(`${res.product.name} (${size}) ditambahkan ke keranjang.`);
        }
      });

      card.querySelector('[data-mobile-quick-add]')?.addEventListener('click', (e) => {
        const btn = e.currentTarget;
        const res = window.ZAELZO_STORE.addToCart(prodId, btn.dataset.size, 1);
        if (res) {
          openCartDrawer();
          toast(`${res.product.name} (${btn.dataset.size}) ditambahkan ke keranjang.`);
        }
      });

      card.querySelector('[data-open-quick-modal]')?.addEventListener('click', () => {
        openQuickModal(prodId);
      });

      card.querySelector('[data-wishlist-id]')?.addEventListener('click', (e) => {
        e.preventDefault();
        const added = window.ZAELZO_STORE.toggleWishlist(prodId);
        const prod = window.ZAELZO_CATALOG.getById(prodId);
        toast(added ? `${prod.name} disimpan ke Wishlist.` : `${prod.name} dihapus dari Wishlist.`);
      });
    });
  }

  return {
    SOCIAL,
    ICONS,
    catalogImage,
    bindCarousel,
    mountShell,
    openCartDrawer,
    openSearchOverlay,
    openQuickModal,
    openOverlay,
    closeAllOverlays,
    createProductCardHTML,
    bindProductCards,
    toast
  };
})();
