/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Dynamic Product Detail Page (Gallery, Variants, Olfactory Pyramid,
   Layering Pair-With, Accordions, Reviews & Related Fragrances)
   ========================================================================== */

(function () {
  function initProductPage() {
    window.ZAELZO_UI.mountShell({ transparentHeader: false });

    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug') || 'cerita-popcorn';
    const product = window.ZAELZO_CATALOG.getBySlug(slug);
    let selectedVariant = window.ZAELZO_CATALOG.getDefaultVariant(product);
    let qty = 1;
    let activeImgIdx = 0;

    document.title = `${product.name} — ${product.subtitle} | ZAELZO`;

    const breadcrumbName = document.getElementById('pdp-breadcrumb-name');
    if (breadcrumbName) breadcrumbName.textContent = product.name;

    function renderGallery() {
      const mainFrame = document.getElementById('pdp-main-frame');
      const thumbsWrap = document.getElementById('pdp-thumbs');
      if (!mainFrame || !thumbsWrap) return;

      const currentSrc = product.gallery[activeImgIdx] || product.image;
      const isCover = activeImgIdx > 0 || Boolean(product.isCoverImage);
      mainFrame.classList.toggle('is-cover', isCover);
      mainFrame.innerHTML = `<img src="${currentSrc}" alt="${product.name}" />`;

      thumbsWrap.innerHTML = product.gallery
        .map(
          (src, idx) => `
          <button type="button" class="pdp-thumb-btn ${idx === activeImgIdx ? 'is-active' : ''}" data-thumb-idx="${idx}" aria-label="View image ${idx + 1}">
            <img src="${src}" alt="${product.name} view ${idx + 1}" />
          </button>
        `
        )
        .join('');

      thumbsWrap.querySelectorAll('[data-thumb-idx]').forEach((b) =>
        b.addEventListener('click', () => {
          activeImgIdx = Number(b.dataset.thumbIdx);
          renderGallery();
        })
      );
    }

    function renderDetails() {
      const infoWrap = document.getElementById('pdp-info');
      if (!infoWrap) return;

      const wish = window.ZAELZO_STORE.isWishlisted(product.id);
      const isOut = window.ZAELZO_CATALOG.isVariantOutOfStock(product, selectedVariant);
      const saveAmount = selectedVariant.compareAt
        ? selectedVariant.compareAt - selectedVariant.price
        : 0;
      const pairProd = product.pairWith
        ? window.ZAELZO_CATALOG.getBySlug(product.pairWith)
        : null;
      const pairVar = pairProd
        ? window.ZAELZO_CATALOG.getDefaultVariant(pairProd)
        : null;

      infoWrap.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
          <span class="eyebrow">${product.archetype} · ${product.scentFamily} · ${product.gender}</span>
          <span class="product-card-rating" style="font-size:0.84rem;"><span>★</span> ${product.rating.toFixed(2)} (${product.reviewCount} Reviews)</span>
        </div>

        <h1 class="pdp-title">${product.name}</h1>
        <p style="font-size:0.96rem;color:var(--ink-muted);line-height:1.75;">${product.story}</p>

        <div class="pdp-price-bar">
          <span class="pdp-price">${window.ZAELZO_CATALOG.formatIDR(selectedVariant.price)}</span>
          ${
            selectedVariant.compareAt
              ? `<span class="pdp-compare">${window.ZAELZO_CATALOG.formatIDR(selectedVariant.compareAt)}</span>`
              : ''
          }
          ${
            saveAmount > 0
              ? `<span class="pdp-save-tag">Save ${window.ZAELZO_CATALOG.formatIDRHTML(saveAmount)}</span>`
              : ''
          }
          ${isOut ? `<span class="badge badge--soldout">Stok Habis</span>` : ''}
        </div>

        <div>
          <div style="display:flex;justify-content:space-between;margin-bottom:0.6rem;">
            <span class="eyebrow eyebrow--muted">Select Bottle Size</span>
            ${
              isOut
                ? `<span style="font-size:0.74rem;color:var(--status-error);font-weight:600;">Stok Habis</span>`
                : `<span style="font-size:0.74rem;color:var(--status-success);">In Stock (<span class="nominal-num">${selectedVariant.stock}</span> tersisa)</span>`
            }
          </div>
          <div class="variant-selector-grid">
            ${product.variants
              .map((v) => {
                const vOut = window.ZAELZO_CATALOG.isVariantOutOfStock(product, v);
                return `
                <button type="button" class="variant-pill ${v.size === selectedVariant.size ? 'is-selected' : ''} ${vOut ? 'is-sold-out' : ''}" data-pdp-size="${v.size}">
                  <span class="variant-pill-size">${v.size}</span>
                  <span class="variant-pill-price">${vOut ? 'Stok Habis' : window.ZAELZO_CATALOG.formatIDR(v.price)}</span>
                </button>
              `;
              })
              .join('')}
          </div>
        </div>

        <div class="pdp-purchase-row">
          <div class="qty-stepper" style="height:46px;">
            <button type="button" id="pdp-qty-minus" style="width:40px;height:100%;" ${isOut ? 'disabled' : ''}>&minus;</button>
            <span id="pdp-qty-val" style="min-width:34px;">${qty}</span>
            <button type="button" id="pdp-qty-plus" style="width:40px;height:100%;" ${isOut ? 'disabled' : ''}>+</button>
          </div>
          <button type="button" class="btn btn-primary" id="pdp-add-bag" ${isOut ? 'disabled' : ''}>
            <span>${isOut ? 'Stok Habis' : `Add to Bag — ${window.ZAELZO_CATALOG.formatIDRHTML(selectedVariant.price * qty)}`}</span>
          </button>
          <button type="button" class="btn btn-outline" id="pdp-wishlist-btn" data-wishlist-id="${product.id}" aria-label="Save to wishlist" style="padding-inline:1rem;">
            ${window.ZAELZO_UI.ICONS.heart}
          </button>
        </div>

        <button type="button" class="btn btn-bronze btn-full" id="pdp-buy-now" ${isOut ? 'disabled' : ''}>${isOut ? 'Stok Sedang Habis' : 'Buy It Now · Express Checkout'}</button>

        <div class="pdp-perks-note">
          <strong>Complimentary 2ML Discovery Vial Included</strong>
          <span>Gratis pilih 1 vial parfum ZAELZO di halaman Bag + gratis ongkir ekspres untuk pesanan di atas <span class="nominal-num">Rp 150.000</span>.</span>
        </div>

        <!-- Olfactory Pyramid & Performance -->
        <div class="olfactory-panel">
          <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:0.5rem;">
            <span class="eyebrow">Olfactory Architecture</span>
            <span style="font-size:0.74rem;color:var(--ink-subtle);">${product.concentration}</span>
          </div>
          <div class="pyramid-tiers">
            <div class="pyramid-tier">
              <p class="pyramid-tier-label">Top Notes</p>
              <p class="pyramid-tier-notes">${product.notes.top.join(', ')}</p>
            </div>
            <div class="pyramid-tier">
              <p class="pyramid-tier-label">Heart Notes</p>
              <p class="pyramid-tier-notes">${product.notes.heart.join(', ')}</p>
            </div>
            <div class="pyramid-tier">
              <p class="pyramid-tier-label">Base Notes</p>
              <p class="pyramid-tier-notes">${product.notes.base.join(', ')}</p>
            </div>
          </div>

          <div class="accord-bars">
            ${product.accords
              .map(
                (a) => `
                <div class="accord-row">
                  <span>${a.name}</span>
                  <div class="accord-track"><div class="accord-fill" style="width:${a.pct}%"></div></div>
                  <span style="text-align:right;color:var(--ink-subtle);">${a.pct}%</span>
                </div>
              `
              )
              .join('')}
          </div>

          <div class="perf-grid">
            <div class="perf-item">
              <span>Longevity</span>
              <strong>${product.performance.longevityLabel}</strong>
            </div>
            <div class="perf-item">
              <span>Scent Trail &amp; Projection</span>
              <strong>${product.performance.sillageLabel}</strong>
            </div>
            <div class="perf-item">
              <span>Ideal Occasion</span>
              <strong>${product.performance.occasion}</strong>
            </div>
            <div class="perf-item">
              <span>BPOM Registration</span>
              <strong>${product.bpom}</strong>
            </div>
          </div>
        </div>

        ${
          pairProd
            ? `
            <div class="pdp-pair-box">
              <img src="${pairProd.image}" alt="${pairProd.name}" />
              <div style="flex:1;">
                <span class="eyebrow">Art of Layering · Pair With</span>
                <h4 class="display-serif" style="font-size:1.35rem;margin-top:0.2rem;">${pairProd.name}</h4>
                <p style="font-size:0.78rem;color:rgba(246,243,238,0.72);margin-top:0.15rem;">${pairVar.size} · ${window.ZAELZO_CATALOG.formatIDRHTML(pairVar.price)}</p>
              </div>
              <button type="button" class="btn btn-light btn-sm" id="pdp-pair-add">+ Pair</button>
            </div>
          `
            : ''
        }

        <div class="pdp-accordions">
          <div class="accordion-item is-open">
            <button type="button" class="accordion-trigger"><span>Application &amp; Layering Ritual</span><span>+</span></button>
            <div class="accordion-body">
              Semprotkan pada titik nadi (pergelangan tangan, belakang telinga, dan tulang selangka) dari jarak 15–20 cm tanpa digosok agar struktur molekul top notes tetap utuh. Untuk karakter lebih personal, lapisi dengan pasangan layering yang direkomendasikan di atas.
            </div>
          </div>
          <div class="accordion-item">
            <button type="button" class="accordion-trigger"><span>Ingredients &amp; Safety Assurance</span><span>+</span></button>
            <div class="accordion-body">
              Alcohol Denat (Food-Grade Botanical), Parfum (IFRA-Compliant Fine Fragrance Oil ${product.concentration}), Aqua, Tocopherol. Terdaftar resmi BPOM (${product.bpom}), 100% cruelty-free, bebas paraben, dan dimatangkan selama 6 minggu sebelum pengemasan.
            </div>
          </div>
          <div class="accordion-item">
            <button type="button" class="accordion-trigger"><span>Shipping, Returns &amp; Authenticity</span><span>+</span></button>
            <div class="accordion-body">
              Pesanan sebelum pukul 15.00 WIB dikirim di hari yang sama dengan proteksi kotak ganda anti-pecah. Garansi tukar baru 7 hari jika botol rusak dalam pengiriman (disertai video unboxing).
            </div>
          </div>
        </div>
      `;

      if (wish) {
        infoWrap.querySelector('#pdp-wishlist-btn')?.classList.add('is-active');
      }

      /* Bind PDP Actions */
      infoWrap.querySelectorAll('[data-pdp-size]').forEach((b) =>
        b.addEventListener('click', () => {
          const v = product.variants.find((x) => x.size === b.dataset.pdpSize);
          if (v) {
            selectedVariant = v;
            renderDetails();
          }
        })
      );

      infoWrap.querySelector('#pdp-qty-minus')?.addEventListener('click', () => {
        qty = Math.max(1, qty - 1);
        renderDetails();
      });
      infoWrap.querySelector('#pdp-qty-plus')?.addEventListener('click', () => {
        qty = Math.min(10, qty + 1);
        renderDetails();
      });

      infoWrap.querySelector('#pdp-add-bag')?.addEventListener('click', () => {
        const res = window.ZAELZO_STORE.addToCart(product.id, selectedVariant.size, qty);
        if (res) {
          window.ZAELZO_UI.openCartDrawer();
          window.ZAELZO_UI.toast(`${qty}× ${product.name} (${selectedVariant.size}) ditambahkan ke Bag.`);
        }
      });

      infoWrap.querySelector('#pdp-buy-now')?.addEventListener('click', () => {
        const res = window.ZAELZO_STORE.addToCart(product.id, selectedVariant.size, qty);
        if (res) {
          window.location.href = '/checkout/';
        }
      });

      infoWrap.querySelector('#pdp-wishlist-btn')?.addEventListener('click', () => {
        const added = window.ZAELZO_STORE.toggleWishlist(product.id);
        window.ZAELZO_UI.toast(
          added ? `${product.name} disimpan ke Wishlist.` : `${product.name} dihapus dari Wishlist.`
        );
        renderDetails();
      });

      infoWrap.querySelector('#pdp-pair-add')?.addEventListener('click', () => {
        if (pairProd && pairVar) {
          const res = window.ZAELZO_STORE.addToCart(pairProd.id, pairVar.size, 1);
          if (res) {
            window.ZAELZO_UI.openCartDrawer();
            window.ZAELZO_UI.toast(`${pairProd.name} ditambahkan untuk layering.`);
          }
        }
      });

      infoWrap.querySelectorAll('.accordion-trigger').forEach((tr) =>
        tr.addEventListener('click', () => {
          tr.parentElement.classList.toggle('is-open');
        })
      );
    }

    function renderReviews() {
      const wrap = document.getElementById('pdp-reviews-list');
      if (!wrap) return;
      const custom = window.ZAELZO_STORE.getReviewsFor(product.slug);
      const all = [...custom, ...product.reviews];
      wrap.innerHTML = all
        .map(
          (r) => `
          <article class="review-card">
            <div class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
            <p class="review-quote">"${r.text}"</p>
            <div class="review-meta">
              <div>
                <div class="review-author">${r.author}</div>
                <div>${r.city || 'Verified Buyer'} · ${r.variant}</div>
              </div>
              <span>${r.date}</span>
            </div>
          </article>
        `
        )
        .join('');
    }

    document.getElementById('pdp-review-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.ZAELZO_STORE.addReview(product.slug, {
        author: fd.get('author') || 'ZAELZO Collector',
        city: fd.get('city') || 'Indonesia',
        rating: Number(fd.get('rating') || 5),
        variant: selectedVariant.size,
        date: 'Baru saja',
        text: fd.get('text')
      });
      e.target.reset();
      renderReviews();
      window.ZAELZO_UI.toast('Terima kasih! Ulasan Anda telah dipublikasikan.');
    });

    function renderRelated() {
      const relatedGrid = document.getElementById('pdp-related-grid');
      if (!relatedGrid) return;
      const related = window.ZAELZO_CATALOG.PRODUCTS.filter(
        (p) => p.id !== product.id
      ).slice(0, 4);
      relatedGrid.innerHTML = related
        .map(window.ZAELZO_UI.createProductCardHTML)
        .join('');
      window.ZAELZO_UI.bindProductCards(relatedGrid);
    }

    renderGallery();
    renderDetails();
    renderReviews();
    renderRelated();

    window.ZAELZO_CATALOG.onCatalogUpdate(() => {
      const refreshed = window.ZAELZO_CATALOG.getBySlug(slug);
      if (refreshed) {
        Object.assign(product, refreshed);
        selectedVariant =
          product.variants.find((v) => v.size === selectedVariant.size) ||
          window.ZAELZO_CATALOG.getDefaultVariant(product);
        if (breadcrumbName) breadcrumbName.textContent = product.name;
        renderGallery();
        renderDetails();
        renderRelated();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProductPage);
  } else {
    initProductPage();
  }
})();
