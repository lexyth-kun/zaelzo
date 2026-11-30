/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Dedicated Shopping Bag Page (/cart/)
   ========================================================================== */

(function () {
  function initCartPage() {
    window.ZAELZO_UI.mountShell({ transparentHeader: false });
    renderCartPage();
    window.ZAELZO_STORE.subscribe(renderCartPage);
  }

  function renderCartPage() {
    const root = document.getElementById('cart-page-root');
    if (!root) return;

    const items = window.ZAELZO_STORE.getCart();
    const subtotal = window.ZAELZO_STORE.getSubtotal();
    const promo = window.ZAELZO_STORE.getPromo();
    const discount = window.ZAELZO_STORE.getDiscountAmount(subtotal);
    const gift = window.ZAELZO_STORE.getGiftState();
    const giftFee = gift.enabled ? 25000 : 0;
    const freeShip = subtotal >= window.ZAELZO_STORE.FREE_SHIPPING_THRESHOLD;
    const estShipping = items.length ? (freeShip ? 0 : 25000) : 0;
    const total = Math.max(0, subtotal - discount + giftFee + estShipping);
    const selectedVialId = window.ZAELZO_STORE.getFreeVial();

    if (!items.length) {
      root.innerHTML = `
        <div style="text-align:center;padding:5rem 1.5rem;background:var(--paper);border:1px solid var(--ink-border);margin-block:2.5rem 4rem;">
          <span class="eyebrow">Shopping Bag</span>
          <h2 class="section-heading" style="margin-top:0.75rem;">Your Bag is Currently Empty</h2>
          <p class="section-sub" style="margin:0.85rem auto 1.75rem;">Temukan Extrait de Parfum ZAELZO pilihan Anda atau mulai dengan Kotak Penjelajah 5×2ML.</p>
          <div style="display:flex;justify-content:center;gap:0.85rem;flex-wrap:wrap;">
            <a href="/collection/" class="btn btn-primary">Explore Collection</a>
            <a href="/scent-finder/" class="btn btn-outline">Take Scent Finder</a>
          </div>
        </div>
      `;
      return;
    }

    const pct = Math.min(
      100,
      Math.round((subtotal / window.ZAELZO_STORE.FREE_SHIPPING_THRESHOLD) * 100)
    );

    root.innerHTML = `
      <div class="commerce-grid">
        <div>
          <!-- Free Shipping Progress -->
          <div class="cart-perk-bar" style="margin-bottom:1.5rem;border:1px solid var(--ink-border);">
            <div class="cart-perk-text">
              <span>${
                freeShip
                  ? 'Complimentary Express Shipping Unlocked + Free 2ML Discovery Vial'
                  : `Tambah ${window.ZAELZO_CATALOG.formatIDRHTML(
                      window.ZAELZO_STORE.FREE_SHIPPING_THRESHOLD - subtotal
                    )} lagi untuk Gratis Ongkir Ekspres`
              }</span>
              <strong class="nominal-num">${pct}%</strong>
            </div>
            <div class="cart-perk-track"><div class="cart-perk-fill" style="width:${pct}%"></div></div>
          </div>

          <div class="cart-table-list">
            ${items
              .map(
                (item) => `
                <article class="cart-row-card">
                  <a href="/product/?slug=${item.slug}" class="cart-row-img">
                    <img src="${item.image}" alt="${item.name}" />
                  </a>
                  <div style="display:flex;flex-direction:column;gap:0.3rem;">
                    <span class="eyebrow eyebrow--muted" style="font-size:0.62rem;">${item.subtitle}</span>
                    <h3 class="display-serif" style="font-size:1.45rem;">
                      <a href="/product/?slug=${item.slug}">${item.name}</a>
                    </h3>
                    <p style="font-size:0.82rem;color:var(--ink-muted);">Size: ${item.size} · ${window.ZAELZO_CATALOG.formatIDRHTML(item.price)}</p>
                    <div style="display:flex;align-items:center;gap:1.15rem;margin-top:0.55rem;flex-wrap:wrap;">
                      <div class="qty-stepper">
                        <button type="button" data-cart-qty="${item.productId}" data-cart-size="${item.size}" data-delta="-1">&minus;</button>
                        <span>${item.qty}</span>
                        <button type="button" data-cart-qty="${item.productId}" data-cart-size="${item.size}" data-delta="1">+</button>
                      </div>
                      <button type="button" class="drawer-item-remove" data-cart-rem="${item.productId}" data-cart-size="${item.size}">Remove</button>
                    </div>
                  </div>
                  <div style="text-align:right;">
                    <strong class="cart-row-total" style="font-size:1.3rem;font-weight:600;">${window.ZAELZO_CATALOG.formatIDR(item.price * item.qty)}</strong>
                  </div>
                </article>
              `
              )
              .join('')}
          </div>

          <!-- Complimentary Free 2ML Vial Picker (Mykonos / Luxury Boutique Feature) -->
          <div class="vial-selector-box">
            <span class="eyebrow">Complimentary Privilege · <span class="nominal-num">Rp 0</span></span>
            <h3 class="display-serif" style="font-size:1.5rem;margin-top:0.25rem;">Pilih 1 Gratis 2ML Discovery Vial</h3>
            <p style="font-size:0.82rem;color:var(--ink-muted);margin-top:0.2rem;">Setiap pesanan ZAELZO mendapatkan satu vial 2ML pilihan Anda tanpa biaya tambahan.</p>
            <div class="vial-options-grid">
              ${window.ZAELZO_CATALOG.FREE_VIALS.map(
                (v) => `
                <button type="button" class="vial-option-btn ${v.id === selectedVialId ? 'is-selected' : ''}" data-pick-vial="${v.id}">
                  <strong>${v.name}</strong>
                  <span>${v.note}</span>
                </button>
              `
              ).join('')}
            </div>
          </div>

          <!-- Gift Presentation Option -->
          <div style="background:var(--paper);border:1px solid var(--ink-border);padding:1.25rem;margin-top:1.25rem;">
            <label class="filter-check" style="color:var(--ink);font-weight:500;">
              <input type="checkbox" id="gift-wrap-toggle" ${gift.enabled ? 'checked' : ''} />
              <span>Tambahkan ZAELZO Signature Ribbon Box &amp; Kartu Ucapan (+ <span class="nominal-num">Rp 25.000</span>)</span>
            </label>
            <div id="gift-note-wrap" style="margin-top:0.85rem;display:${gift.enabled ? 'block' : 'none'};">
              <div class="field">
                <label for="gift-note-input">Pesan Pribadi (Dicetak di Kertas Katun)</label>
                <textarea id="gift-note-input" placeholder="Tulis pesan pribadi untuk penerima...">${gift.note || ''}</textarea>
              </div>
            </div>
          </div>
        </div>

        <!-- Order Summary Sidebar -->
        <aside class="summary-card">
          <h2 class="display-serif" style="font-size:1.7rem;padding-bottom:0.85rem;border-bottom:1px solid var(--ink-border);">Order Summary</h2>

          <div class="summary-line">
            <span>Subtotal (<span class="nominal-num">${window.ZAELZO_STORE.getCartCount()}</span> items)</span>
            <span class="nominal-num">${window.ZAELZO_CATALOG.formatIDR(subtotal)}</span>
          </div>
          <div class="summary-line">
            <span>Complimentary 2ML Vial</span>
            <span style="color:var(--status-success);">FREE</span>
          </div>
          ${
            gift.enabled
              ? `<div class="summary-line"><span>Signature Gift Box &amp; Card</span><span class="nominal-num">${window.ZAELZO_CATALOG.formatIDR(giftFee)}</span></div>`
              : ''
          }
          ${
            promo
              ? `<div class="summary-line" style="color:var(--status-success);">
                  <span>Promo (${promo.code}) <button type="button" id="remove-promo-btn" style="text-decoration:underline;font-size:0.72rem;margin-left:6px;">Hapus</button></span>
                  <span class="nominal-num">-${window.ZAELZO_CATALOG.formatIDR(discount)}</span>
                </div>`
              : ''
          }
          <div class="summary-line">
            <span>Estimated Shipping</span>
            ${estShipping === 0 ? '<span>Complimentary</span>' : window.ZAELZO_CATALOG.formatIDRHTML(estShipping)}
          </div>
          <div class="summary-line is-total">
            <span>Total</span>
            <span class="nominal-num" style="font-size:1.55rem;font-weight:700;">${window.ZAELZO_CATALOG.formatIDR(total)}</span>
          </div>

          <form class="promo-row" id="cart-promo-form">
            <input type="text" id="cart-promo-input" placeholder="Kode Promo (coba: ZAELZO15)" value="${promo ? promo.code : ''}" />
            <button type="submit" class="btn btn-outline btn-sm">Apply</button>
          </form>

          <a href="/checkout/" class="btn btn-primary btn-full">Proceed to Checkout</a>
          <a href="/collection/" class="btn btn-outline btn-full btn-sm">Continue Shopping</a>
        </aside>
      </div>
    `;

    root.querySelectorAll('[data-cart-qty]').forEach((b) =>
      b.addEventListener('click', () => {
        window.ZAELZO_STORE.updateQty(
          b.dataset.cartQty,
          b.dataset.cartSize,
          Number(b.dataset.delta)
        );
      })
    );
    root.querySelectorAll('[data-cart-rem]').forEach((b) =>
      b.addEventListener('click', () => {
        window.ZAELZO_STORE.removeFromCart(b.dataset.cartRem, b.dataset.cartSize);
      })
    );
    root.querySelectorAll('[data-pick-vial]').forEach((b) =>
      b.addEventListener('click', () => {
        window.ZAELZO_STORE.setFreeVial(b.dataset.pickVial);
        window.ZAELZO_UI.toast('Pilihan gratis 2ML Discovery Vial diperbarui.');
      })
    );
    root.querySelector('#gift-wrap-toggle')?.addEventListener('change', (e) => {
      window.ZAELZO_STORE.setGiftState({
        enabled: e.target.checked,
        note: document.getElementById('gift-note-input')?.value || ''
      });
    });
    root.querySelector('#gift-note-input')?.addEventListener('blur', (e) => {
      window.ZAELZO_STORE.setGiftState({
        enabled: true,
        note: e.target.value
      });
    });
    root.querySelector('#cart-promo-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('cart-promo-input')?.value;
      const res = window.ZAELZO_STORE.applyPromo(val);
      window.ZAELZO_UI.toast(
        res.ok ? `Kode ${res.promo.code} berhasil diterapkan!` : res.message
      );
    });
    root.querySelector('#remove-promo-btn')?.addEventListener('click', () => {
      window.ZAELZO_STORE.removePromo();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCartPage);
  } else {
    initCartPage();
  }
})();
