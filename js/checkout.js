/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Indonesian Luxury Checkout Flow (/checkout/)
   ========================================================================== */

(function () {
  function initCheckout() {
    window.ZAELZO_UI.mountShell({ transparentHeader: false });

    const root = document.getElementById('checkout-root');
    if (!root) return;

    const items = window.ZAELZO_STORE.getCart();
    if (!items.length) {
      root.innerHTML = `
        <div style="text-align:center;padding:5rem 1.5rem;background:var(--paper);border:1px solid var(--ink-border);margin-block:2.5rem 4rem;">
          <span class="eyebrow">Checkout</span>
          <h2 class="section-heading" style="margin-top:0.75rem;">Bag Anda Masih Kosong</h2>
          <p class="section-sub" style="margin:0.85rem auto 1.75rem;">Tambahkan parfum ZAELZO terlebih dahulu sebelum melanjutkan ke pembayaran.</p>
          <a href="/collection/" class="btn btn-primary">Explore Collection</a>
        </div>
      `;
      return;
    }

    const user = window.ZAELZO_STORE.getUser();
    const subtotal = window.ZAELZO_STORE.getSubtotal();
    const promo = window.ZAELZO_STORE.getPromo();
    const discount = window.ZAELZO_STORE.getDiscountAmount(subtotal);
    const gift = window.ZAELZO_STORE.getGiftState();
    const giftFee = gift.enabled ? 25000 : 0;
    const freeShipEligible = subtotal >= window.ZAELZO_STORE.FREE_SHIPPING_THRESHOLD;
    const vialObj =
      window.ZAELZO_CATALOG.FREE_VIALS.find(
        (v) => v.id === window.ZAELZO_STORE.getFreeVial()
      ) || window.ZAELZO_CATALOG.FREE_VIALS[0];

    let shippingCost = freeShipEligible ? 0 : 22000;
    let shippingMethod = 'JNE YES / Express Insured';
    let paymentMethod = 'QRIS Instant (BCA / Mandiri / GoPay / OVO)';

    function updateSummaryNumbers() {
      const total = Math.max(0, subtotal - discount + giftFee + shippingCost);
      const shipEl = document.getElementById('co-shipping-val');
      const totalEl = document.getElementById('co-total-val');
      const btnEl = document.getElementById('co-submit-btn');
      if (shipEl) {
        shipEl.textContent =
          shippingCost === 0
            ? 'Complimentary'
            : window.ZAELZO_CATALOG.formatIDR(shippingCost);
      }
      if (totalEl) totalEl.textContent = window.ZAELZO_CATALOG.formatIDR(total);
      if (btnEl) {
        btnEl.textContent = `Complete Order — ${window.ZAELZO_CATALOG.formatIDR(total)}`;
      }
    }

    root.innerHTML = `
      <form class="commerce-grid" id="checkout-form">
        <div>
          <div class="checkout-block">
            <h2 class="checkout-block-title">1. Informasi Kontak &amp; Pengiriman</h2>
            <div class="form-grid-2">
              <div class="field">
                <label for="co-name">Nama Lengkap</label>
                <input id="co-name" name="name" required value="${user ? user.name : ''}" placeholder="Nama penerima" />
              </div>
              <div class="field">
                <label for="co-email">Email</label>
                <input id="co-email" name="email" type="email" required value="${user ? user.email : ''}" placeholder="nama@email.com" />
              </div>
              <div class="field">
                <label for="co-phone">Nomor WhatsApp / Telepon</label>
                <input id="co-phone" name="phone" type="tel" required placeholder="+62 812 3456 7890" />
              </div>
              <div class="field">
                <label for="co-city">Kota / Kabupaten</label>
                <input id="co-city" name="city" required placeholder="Jakarta Selatan, Bandung, Surabaya..." />
              </div>
            </div>
            <div class="field">
              <label for="co-address">Alamat Lengkap</label>
              <textarea id="co-address" name="address" required placeholder="Nama jalan, nomor rumah/apartemen, kecamatan, kode pos"></textarea>
            </div>
          </div>

          <div class="checkout-block">
            <h2 class="checkout-block-title">2. Metode Pengiriman (Insured Fragrance Box)</h2>
            <div class="radio-card-list">
              <label class="radio-card">
                <span class="radio-card-left">
                  <input type="radio" name="shipping" value="${freeShipEligible ? 0 : 22000}" data-label="JNE YES / Express Insured" checked />
                  <span>
                    <strong style="display:block;font-size:0.9rem;">JNE YES / Express Insured (1–2 Hari Kerja)</strong>
                    <span style="font-size:0.78rem;color:var(--ink-muted);">Double bubble-wrap &amp; garansi pecah 100%</span>
                  </span>
                </span>
                <strong>${freeShipEligible ? 'FREE' : 'Rp 22.000'}</strong>
              </label>

              <label class="radio-card">
                <span class="radio-card-left">
                  <input type="radio" name="shipping" value="32000" data-label="Paxel Same-Day Cold-Safe" />
                  <span>
                    <strong style="display:block;font-size:0.9rem;">Paxel Same-Day Climate-Safe</strong>
                    <span style="font-size:0.78rem;color:var(--ink-muted);">Jabodetabek, Bandung, Surabaya &amp; Bali</span>
                  </span>
                </span>
                <strong>Rp 32.000</strong>
              </label>

              <label class="radio-card">
                <span class="radio-card-left">
                  <input type="radio" name="shipping" value="48000" data-label="Instant Concierge Courier (3 Jam)" />
                  <span>
                    <strong style="display:block;font-size:0.9rem;">Instant Concierge Courier (Tiba 3 Jam)</strong>
                    <span style="font-size:0.78rem;color:var(--ink-muted);">Khusus area Jakarta &amp; sekitarnya</span>
                  </span>
                </span>
                <strong>Rp 48.000</strong>
              </label>
            </div>
          </div>

          <div class="checkout-block">
            <h2 class="checkout-block-title">3. Metode Pembayaran</h2>
            <div class="radio-card-list">
              <label class="radio-card">
                <span class="radio-card-left">
                  <input type="radio" name="payment" value="QRIS Instant (BCA / Mandiri / GoPay / OVO)" checked />
                  <span>
                    <strong style="display:block;font-size:0.9rem;">QRIS Instant</strong>
                    <span style="font-size:0.78rem;color:var(--ink-muted);">Scan QR lewat semua m-Banking &amp; E-Wallet Indonesia</span>
                  </span>
                </span>
                <span class="eyebrow" style="font-size:0.64rem;">Instant</span>
              </label>

              <label class="radio-card">
                <span class="radio-card-left">
                  <input type="radio" name="payment" value="Virtual Account (BCA / Mandiri / BNI / BRI)" />
                  <span>
                    <strong style="display:block;font-size:0.9rem;">Virtual Account Bank</strong>
                    <span style="font-size:0.78rem;color:var(--ink-muted);">BCA, Bank Mandiri, BNI, BRI — verifikasi otomatis</span>
                  </span>
                </span>
                <span class="eyebrow eyebrow--muted" style="font-size:0.64rem;">Auto</span>
              </label>

              <label class="radio-card">
                <span class="radio-card-left">
                  <input type="radio" name="payment" value="Credit / Debit Card (Visa / Mastercard)" />
                  <span>
                    <strong style="display:block;font-size:0.9rem;">Kartu Kredit / Debit (Visa, Mastercard, JCB)</strong>
                    <span style="font-size:0.78rem;color:var(--ink-muted);">Enkripsi 3D Secure · Cicilan 0% tersedia</span>
                  </span>
                </span>
                <span class="eyebrow eyebrow--muted" style="font-size:0.64rem;">3DS</span>
              </label>
            </div>
          </div>
        </div>

        <aside class="summary-card">
          <h2 class="display-serif" style="font-size:1.65rem;padding-bottom:0.85rem;border-bottom:1px solid var(--ink-border);">Order Summary</h2>
          <div style="display:flex;flex-direction:column;gap:0.85rem;max-height:290px;overflow-y:auto;">
            ${items
              .map(
                (i) => `
                <div style="display:flex;gap:0.8rem;align-items:center;">
                  <img src="${i.image}" alt="${i.name}" style="width:52px;height:62px;object-fit:contain;background:var(--alabaster);padding:4px;mix-blend-mode:multiply;" />
                  <div style="flex:1;">
                    <strong style="font-family:var(--font-serif);font-size:1.1rem;font-weight:500;">${i.name}</strong>
                    <div style="font-size:0.74rem;color:var(--ink-muted);">${i.size} × ${i.qty}</div>
                  </div>
                  <span style="font-size:0.88rem;font-weight:500;">${window.ZAELZO_CATALOG.formatIDR(i.price * i.qty)}</span>
                </div>
              `
              )
              .join('')}
          </div>

          <div style="padding-top:1rem;border-top:1px solid var(--ink-border);display:flex;flex-direction:column;gap:0.65rem;">
            <div class="summary-line"><span>Subtotal</span><span>${window.ZAELZO_CATALOG.formatIDR(subtotal)}</span></div>
            <div class="summary-line"><span>Free Vial: ${vialObj.name}</span><span style="color:var(--status-success);">FREE</span></div>
            ${gift.enabled ? `<div class="summary-line"><span>Signature Gift Box</span><span>${window.ZAELZO_CATALOG.formatIDR(giftFee)}</span></div>` : ''}
            ${promo ? `<div class="summary-line" style="color:var(--status-success);"><span>Promo (${promo.code})</span><span>-${window.ZAELZO_CATALOG.formatIDR(discount)}</span></div>` : ''}
            <div class="summary-line"><span>Shipping</span><span id="co-shipping-val"></span></div>
            <div class="summary-line is-total">
              <span>Total</span>
              <span class="display-serif" style="font-size:1.6rem;" id="co-total-val"></span>
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-full" id="co-submit-btn"></button>
          <p style="font-size:0.74rem;color:var(--ink-subtle);text-align:center;">No Cash On Delivery · Insured Authentic ZAELZO Dispatch</p>
        </aside>
      </form>
    `;

    root.querySelectorAll('[name="shipping"]').forEach((r) =>
      r.addEventListener('change', () => {
        shippingCost = Number(r.value);
        shippingMethod = r.dataset.label;
        updateSummaryNumbers();
      })
    );
    root.querySelectorAll('[name="payment"]').forEach((r) =>
      r.addEventListener('change', () => {
        paymentMethod = r.value;
      })
    );

    updateSummaryNumbers();

    document.getElementById('checkout-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const total = Math.max(0, subtotal - discount + giftFee + shippingCost);
      const order = window.ZAELZO_STORE.placeOrder({
        customer: {
          name: fd.get('name'),
          email: fd.get('email'),
          phone: fd.get('phone'),
          city: fd.get('city'),
          address: fd.get('address')
        },
        items,
        subtotal,
        discount,
        shipping: shippingCost,
        shippingMethod,
        payment: paymentMethod,
        vial: vialObj.name,
        giftNote: gift.enabled ? gift.note : '',
        total
      });

      root.innerHTML = `
        <div style="max-width:680px;margin:3rem auto 5rem;background:var(--paper);border:1px solid var(--ink-border);padding:clamp(2rem,4vw,3.25rem);text-align:center;">
          <span class="eyebrow">Order Confirmed · Maison ZAELZO</span>
          <h2 class="section-heading" style="margin-top:0.65rem;">Terima Kasih, ${order.customer.name}</h2>
          <p style="color:var(--ink-muted);margin-top:0.85rem;line-height:1.7;">
            Pesanan Anda <strong>#${order.id}</strong> telah diterima. Tim atelier kami sedang menyiapkan flakon ZAELZO beserta gratis <strong>${order.vial}</strong> untuk pengiriman via ${order.shippingMethod}.
          </p>
          <div style="margin-block:2rem;padding:1.25rem;background:var(--alabaster);border:1px solid var(--ink-border);text-align:left;display:grid;gap:0.55rem;font-size:0.88rem;">
            <div style="display:flex;justify-content:space-between;"><span>Nomor Pesanan</span><strong>#${order.id}</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Metode Pembayaran</span><strong>${order.payment}</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Alamat Tujuan</span><strong>${order.customer.city}</strong></div>
            <div style="display:flex;justify-content:space-between;padding-top:0.6rem;border-top:1px solid var(--ink-border);"><span>Total Pembayaran</span><strong class="display-serif" style="font-size:1.35rem;">${window.ZAELZO_CATALOG.formatIDR(order.total)}</strong></div>
          </div>
          <div style="display:flex;justify-content:center;gap:0.85rem;flex-wrap:wrap;">
            <a href="/account/" class="btn btn-primary">Lihat Riwayat Pesanan</a>
            <a href="/collection/" class="btn btn-outline">Kembali ke Collection</a>
          </div>
        </div>
      `;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.ZAELZO_UI.toast(`Pesanan #${order.id} berhasil dikonfirmasi.`);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCheckout);
  } else {
    initCheckout();
  }
})();
