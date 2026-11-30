/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Global UI Shell: Announcement Bar, Header, Search Overlay, Cart Drawer,
   Mobile Drawer, Quick-Choose Modal, Product Card Renderer & Luxury Footer
   ========================================================================== */

window.ZAELZO_UI = (function () {
  const SOCIAL = {
    instagram: 'https://www.instagram.com/zaelzo.parfum',
    tiktok: 'https://www.tiktok.com/@zaelzo.parfum'
  };

  const ICONS = {
    menu: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="3" y1="7" x2="21" y2="7"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="17" x2="15" y2="17"/></svg>`,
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

  /* ---- Toast Notification ---- */
  function toast(message) {
    let wrap = document.getElementById('zaelzo-toast-container');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'zaelzo-toast-container';
      wrap.className = 'toast-container';
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span class="toast-accent"></span><span>${message}</span>`;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-visible'));
    setTimeout(() => {
      el.classList.remove('is-visible');
      setTimeout(() => el.remove(), 350);
    }, 3000);
  }

  /* ---- Global Shell Injection (Marquee, Header, Overlays, Footer) ---- */
  function mountShell(options = {}) {
    const route = getActiveRoute();
    const isTransparent = Boolean(options.transparentHeader);
    const user = window.ZAELZO_STORE.getUser();

    const headerMount = document.getElementById('zaelzo-header-mount');
    if (headerMount) {
      const marqueeItems = [
        'All 50ML Extrait de Parfum · <span class="nominal-num">Rp 80.000</span>',
        'Free Express Shipping Across Indonesia Over <span class="nominal-num">Rp 150.000</span>',
        'Complimentary 2ML Discovery Vial With Every Order',
        'Use Code ZAELZO15 For 15% Welcome Privilege'
      ];
      const marqueeHTML = [...marqueeItems, ...marqueeItems]
        .map(
          (t) =>
            `<span class="announcement-item"><span>${t}</span><span class="announcement-dot"></span></span>`
        )
        .join('');

      headerMount.innerHTML = `
        <div class="announcement-bar" role="region" aria-label="ZAELZO Privileges">
          <div class="announcement-track">${marqueeHTML}</div>
        </div>
        <header class="site-header ${isTransparent ? 'header-transparent' : ''}" id="site-header">
          <div class="container header-inner">
            <nav class="nav-left" aria-label="Primary Navigation">
              <button class="mobile-menu-btn" id="open-mobile-menu" aria-label="Open menu">
                ${ICONS.menu}
              </button>
              <a href="/collection/" class="nav-link ${route === 'collection' ? 'is-active' : ''}">Collection</a>
              <a href="/scent-finder/" class="nav-link ${route === 'scent-finder' ? 'is-active' : ''}">Scent Finder</a>
              <a href="/about/" class="nav-link ${route === 'about' ? 'is-active' : ''}">About</a>
            </nav>

            <a href="/" class="brand-wordmark brand-logo-link" aria-label="ZAELZO Home">
              <img
                src="${isTransparent ? '/assets/brand/wordmark-gold.png' : '/assets/brand/wordmark-dark.png'}"
                alt="ZAELZO"
                id="header-brand-logo"
                class="brand-logo-img"
                style="max-height:26px;width:auto;display:block;object-fit:contain;"
              />
            </a>

            <div class="nav-right">
              <button class="header-icon-btn" id="open-search-btn" aria-label="Search fragrances">
                ${ICONS.search}
                <span class="icon-label">Search</span>
              </button>
              <a href="${user ? '/account/' : '/login/'}" class="header-icon-btn" id="header-auth-link" aria-label="Account">
                ${ICONS.user}
                <span class="icon-label" id="header-auth-label">${user ? user.name.split(' ')[0] : 'Login'}</span>
              </a>
              <button class="header-icon-btn" id="open-cart-btn" aria-label="Shopping bag">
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
                  Indonesian fine perfumery crafted in small calibrated batches. High-concentration Extrait de Parfum sculpted for enduring presence.
                </p>
              </div>

              <div>
                <h3 class="footer-col-title">Shop</h3>
                <ul class="footer-links">
                  <li><a href="/collection/">All Fragrances</a></li>
                  <li><a href="/collection/?category=Discovery+%26+Bundles">Kotak Penjelajah &amp; Bundles</a></li>
                  <li><a href="/collection/?gender=For+Her">For Her</a></li>
                  <li><a href="/collection/?gender=For+Him">For Him</a></li>
                  <li><a href="/scent-finder/">Scent Advisor</a></li>
                </ul>
              </div>

              <div>
                <h3 class="footer-col-title">Client Care</h3>
                <ul class="footer-links">
                  <li><a href="/about/">Our Story &amp; Craft</a></li>
                  <li><a href="/cart/">Shopping Bag</a></li>
                  <li><a href="/login/">ZAELZO Club Account</a></li>
                  <li><a href="/about/#boutiques">Official Stores</a></li>
                  <li><a href="/about/#authenticity">BPOM &amp; Authenticity</a></li>
                </ul>
              </div>

              <div>
                <h3 class="footer-col-title">Private List</h3>
                <p class="footer-newsletter-text">
                  Receive private invitations to numbered releases, complimentary samples, and seasonal launches.
                </p>
                <form class="footer-newsletter-form" id="footer-newsletter-form">
                  <input type="email" required placeholder="Your email address" aria-label="Email address" />
                  <button type="submit">Join</button>
                </form>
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

      <!-- Mobile Navigation Drawer -->
      <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile Navigation">
        <div class="drawer-header">
          <a href="/" class="drawer-brand-lockup" aria-label="ZAELZO Home">
            <img src="/assets/brand/wordmark-gold.png" alt="ZAELZO" class="drawer-wordmark-img" style="height:17px;max-height:18px;width:auto;display:block;object-fit:contain;" />
          </a>
          <button class="drawer-close-btn" data-close-overlay aria-label="Close menu">${ICONS.close}</button>
        </div>
        <nav class="mobile-nav-list">
          <a href="/" class="mobile-nav-link"><span>Home</span>${ICONS.arrow}</a>
          <a href="/collection/" class="mobile-nav-link"><span>Collection</span>${ICONS.arrow}</a>
          <a href="/scent-finder/" class="mobile-nav-link"><span>Scent Finder</span>${ICONS.arrow}</a>
          <a href="/collection/?category=Discovery+%26+Bundles" class="mobile-nav-link"><span>Discovery &amp; Bundles</span>${ICONS.arrow}</a>
          <a href="/about/" class="mobile-nav-link"><span>About ZAELZO</span>${ICONS.arrow}</a>
          <a href="/cart/" class="mobile-nav-link"><span>Shopping Bag</span>${ICONS.arrow}</a>
          <a href="/login/" class="mobile-nav-link" id="mobile-auth-link"><span>Account / Login</span>${ICONS.arrow}</a>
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
            <input type="search" id="global-search-input" placeholder="Cari varian atau aroma (Cinta Pertama, Melati Kedaton, Cerita Popcorn, Oud)..." autocomplete="off" />
            <button class="drawer-close-btn" data-close-overlay aria-label="Close search">${ICONS.close}</button>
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
          <h2>Your Bag (<span id="drawer-cart-count">0</span>)</h2>
          <button class="drawer-close-btn" data-close-overlay aria-label="Close bag">${ICONS.close}</button>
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
          <div class="drawer-subtotal-row">
            <span class="drawer-subtotal-label">Subtotal</span>
            <span class="drawer-subtotal-val" id="drawer-subtotal-val">Rp 0</span>
          </div>
          <p class="drawer-note">Complimentary 2ML Discovery Vial &amp; tax included. Shipping calculated at checkout.</p>
          <div class="drawer-actions">
            <a href="/cart/" class="btn btn-outline btn-sm">View Bag</a>
            <a href="/checkout/" class="btn btn-primary btn-sm">Checkout</a>
          </div>
        </div>
      </aside>

      <!-- Quick Choose Options Modal -->
      <div class="quick-modal" id="quick-modal" role="dialog" aria-modal="true" aria-label="Choose Fragrance Options"></div>
    `;
    document.body.appendChild(div);
  }

  function closeAllOverlays() {
    document.body.classList.remove('no-scroll');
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
    document.getElementById(id)?.classList.add('is-open');
  }

  function openCartDrawer() {
    renderCartDrawer();
    openOverlay('cart-drawer');
  }

  function openSearchOverlay() {
    renderSearchResults('');
    openOverlay('search-overlay');
    setTimeout(() => document.getElementById('global-search-input')?.focus(), 180);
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
            <img src="${product.image}" alt="${product.name}" />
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
              <p class="eyebrow eyebrow--muted" style="margin-bottom:0.55rem;">Select Size</p>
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
                <span>${selOut ? 'Stok Habis' : `Add to Bag — ${window.ZAELZO_CATALOG.formatIDRHTML(selectedVariant.price)}`}</span>
              </button>
              <a href="/product/?slug=${product.slug}" class="btn btn-outline btn-full btn-sm">View Full Olfactory Profile</a>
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
          }
        })
      );
      modal.querySelector('#qm-add-btn')?.addEventListener('click', () => {
        const res = window.ZAELZO_STORE.addToCart(product.id, selectedVariant.size, 1);
        if (res) {
          closeAllOverlays();
          openCartDrawer();
          toast(`${product.name} (${selectedVariant.size}) ditambahkan ke bag.`);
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
      container.innerHTML = `<p style="grid-column:1/-1;color:var(--ink-muted);padding-block:1rem;">Tidak ada parfum yang cocok untuk "${query}". Coba kata kunci: Oud, Rose, Amber, Fresh, atau Citrus.</p>`;
      return;
    }

    container.innerHTML = matches
      .map((p) => {
        const def = window.ZAELZO_CATALOG.getDefaultVariant(p);
        return `
          <a href="/product/?slug=${p.slug}" class="search-result-card">
            <img src="${p.image}" alt="${p.name}" />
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
        msg.textContent = 'Unlocked: Free Express Shipping + Complimentary 2ML Vial';
      } else {
        const rem = threshold - subtotal;
        msg.innerHTML = `Tambah ${window.ZAELZO_CATALOG.formatIDRHTML(rem)} lagi untuk Free Express Shipping`;
      }
    }

    const subEl = document.getElementById('drawer-subtotal-val');
    if (subEl) subEl.textContent = window.ZAELZO_CATALOG.formatIDR(subtotal);

    if (!items.length) {
      if (footer) footer.style.display = 'none';
      body.innerHTML = `
        <div class="cart-empty-state">
          <span class="eyebrow">Shopping Bag</span>
          <h3>Your Bag is Empty</h3>
          <p>Mulai jelajahi koleksi Extrait de Parfum ZAELZO atau temukan aroma khas Anda lewat Scent Advisor.</p>
          <a href="/collection/" class="btn btn-primary btn-sm">Explore Collection</a>
          <a href="/scent-finder/" class="link-underline">Take Scent Finder</a>
        </div>
      `;
      return;
    }

    if (footer) footer.style.display = 'flex';

    // Pick a "Pair With" recommendation not currently in cart
    const inCartIds = new Set(items.map((i) => i.productId));
    const upsell =
      window.ZAELZO_CATALOG.PRODUCTS.find((p) => !inCartIds.has(p.id)) ||
      window.ZAELZO_CATALOG.getBySlug('kotak-penjelajah');
    const upsellVar = window.ZAELZO_CATALOG.getDefaultVariant(upsell);

    body.innerHTML = `
      ${items
        .map(
          (item) => `
          <div class="drawer-item">
            <a href="/product/?slug=${item.slug}" class="drawer-item-img">
              <img src="${item.image}" alt="${item.name}" />
            </a>
            <div class="drawer-item-info">
              <div class="drawer-item-top">
                <a href="/product/?slug=${item.slug}" class="drawer-item-title">${item.name}</a>
                <button class="drawer-item-remove" data-remove-id="${item.productId}" data-remove-size="${item.size}">Remove</button>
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

      <div class="drawer-pair-section">
        <p class="drawer-pair-title">Pair With · Recommended Layering</p>
        <div class="drawer-pair-card">
          <img src="${upsell.image}" alt="${upsell.name}" />
          <div class="drawer-pair-card-info">
            <h4>${upsell.name}</h4>
            <p>${upsellVar.size} · ${window.ZAELZO_CATALOG.formatIDRHTML(upsellVar.price)}</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-upsell-id="${upsell.id}" data-upsell-size="${upsellVar.size}">+ Add</button>
        </div>
      </div>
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
        window.ZAELZO_STORE.addToCart(
          btn.dataset.upsellId,
          btn.dataset.upsellSize,
          1
        );
        toast(`${upsell.name} ditambahkan untuk layering.`);
      })
    );
  }

  function syncGlobalCounters() {
    const count = window.ZAELZO_STORE.getCartCount();
    const badge = document.getElementById('header-cart-badge');
    if (badge) {
      badge.textContent = count;
      badge.setAttribute('data-count', String(count));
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
      if (sp) sp.textContent = user ? `Account (${user.name.split(' ')[0]})` : 'Account / Login';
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

    document.getElementById('footer-newsletter-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      e.target.reset();
      toast('Selamat datang di ZAELZO Private List. Kode sambutan: ZAELZO15');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllOverlays();
    });

    /* Prevent pinch zoom & double-tap zoom on mobile touch devices */
    if (!window.__zaelzoZoomLocked) {
      window.__zaelzoZoomLocked = true;
      ['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
        document.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
      });
      document.addEventListener(
        'touchmove',
        (e) => {
          if (e.touches && e.touches.length > 1) {
            e.preventDefault();
          }
        },
        { passive: false }
      );
      let lastTouchEnd = 0;
      document.addEventListener(
        'touchend',
        (e) => {
          const now = Date.now();
          if (now - lastTouchEnd <= 280) {
            const tag = (e.target && e.target.tagName) || '';
            if (!['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(tag)) {
              e.preventDefault();
            }
          }
          lastTouchEnd = now;
        },
        { passive: false }
      );
    }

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
            isLight = rect.top <= 72;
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
          <button type="button" class="wishlist-btn ${wish ? 'is-active' : ''}" data-wishlist-id="${product.id}" aria-label="Save to wishlist" aria-pressed="${wish}">
            ${ICONS.heart}
          </button>
          <a href="/product/?slug=${product.slug}" style="display:flex;width:100%;height:100%;align-items:center;justify-content:center;">
            <img src="${product.image}" alt="${product.name} — ${product.subtitle}" loading="lazy" />
          </a>

          <div class="product-card-quickbar">
            <div class="quick-sizes">
              ${product.variants
                .map((v) => {
                  const vOut = window.ZAELZO_CATALOG.isVariantOutOfStock(product, v);
                  return `
                  <button type="button" class="quick-size-btn ${v.size === def.size ? 'is-selected' : ''} ${vOut ? 'is-sold-out' : ''}" data-card-size="${v.size}" data-card-price="${v.price}" data-card-compare="${v.compareAt || ''}" data-card-soldout="${vOut ? '1' : '0'}">
                    ${v.size.replace(' Vial', '').replace(' Coffret', '').replace(' Collector Vault', '')}
                  </button>
                `;
                })
                .join('')}
            </div>
            <button type="button" class="quick-add-btn" data-quick-add="${product.id}" data-selected-size="${def.size}" ${defSoldOut ? 'disabled' : ''}>
              ${defSoldOut ? 'Stok Habis' : `Quick Add · ${window.ZAELZO_CATALOG.formatIDRHTML(def.price)}`}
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
            <span style="font-size:0.68rem;letter-spacing:0.12em;text-transform:uppercase;color:${allSoldOut ? 'var(--status-error)' : 'var(--ink-subtle)'};">${allSoldOut ? 'Stok Habis' : def.size}</span>
          </div>

          <div class="product-card-mobile-cta">
            <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-mobile-quick-add="${product.id}" data-size="${def.size}" ${defSoldOut ? 'disabled' : ''}>${defSoldOut ? 'Stok Habis' : 'Add'}</button>
            <button type="button" class="btn btn-outline btn-sm" data-open-quick-modal="${product.id}">Options</button>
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
          card.querySelectorAll('[data-card-size]').forEach((b) => b.classList.remove('is-selected'));
          sizeBtn.classList.add('is-selected');
          const price = Number(sizeBtn.dataset.cardPrice);
          const comp = Number(sizeBtn.dataset.cardCompare || 0);
          const isOut = sizeBtn.dataset.cardSoldout === '1';
          if (quickBtn) {
            quickBtn.dataset.selectedSize = sizeBtn.dataset.cardSize;
            quickBtn.disabled = isOut;
            quickBtn.innerHTML = isOut
              ? 'Stok Habis'
              : `Quick Add · ${window.ZAELZO_CATALOG.formatIDRHTML(price)}`;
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
          toast(`${res.product.name} (${size}) ditambahkan ke Shopping Bag.`);
        }
      });

      card.querySelector('[data-mobile-quick-add]')?.addEventListener('click', (e) => {
        const btn = e.currentTarget;
        const res = window.ZAELZO_STORE.addToCart(prodId, btn.dataset.size, 1);
        if (res) {
          openCartDrawer();
          toast(`${res.product.name} (${btn.dataset.size}) ditambahkan ke Shopping Bag.`);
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
