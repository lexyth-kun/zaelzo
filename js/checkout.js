/* ==========================================================================
   ZAELZO — HOUSE OF PERFUME
   Indonesian Checkout Flow (/checkout/)
   Cascading Indonesia Regions (Provinsi -> Kota -> Kecamatan -> Kelurahan)
   + Manual Alamat & Numeric Kode Pos + QRIS/Bank + 3-Digit Unique Code + WA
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

    const payApi = window.ZAELZO_PAYMENT_CONFIG;
    const payCfg = payApi.CONFIG;
    const fmt = window.ZAELZO_CATALOG.formatIDR;
    const fmtHTML = window.ZAELZO_CATALOG.formatIDRHTML;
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

    // Generate 3-digit unique verification code for this checkout session
    const uniqueCode = payApi.generateUniqueCode();

    let shippingCost = freeShipEligible ? 0 : 22000;
    let shippingMethod = 'JNE YES / Express Insured';
    let paymentChannel = payCfg.qris.id;
    let paymentLabel = payCfg.qris.label;

    function getGrandTotal() {
      return Math.max(0, subtotal - discount + giftFee + shippingCost + uniqueCode);
    }

    function updateSummaryNumbers() {
      const total = getGrandTotal();
      const shipEl = document.getElementById('co-shipping-val');
      const totalEl = document.getElementById('co-total-val');
      const btnEl = document.getElementById('co-submit-btn');
      if (shipEl) {
        shipEl.innerHTML =
          shippingCost === 0 ? 'Complimentary' : fmtHTML(shippingCost);
      }
      if (totalEl) {
        const parts = payApi.formatTransferAmountParts(total);
        totalEl.innerHTML = `<span class="nominal-num">${parts.prefix}<span class="unique-code-accent">${parts.lastThree}</span></span>`;
      }
      if (btnEl) {
        btnEl.innerHTML = `<span>Buat Pesanan — ${fmtHTML(total)}</span>`;
      }
    }

    const bankCardsHTML = payCfg.banks
      .map(
        (b) => `
        <label class="radio-card">
          <span class="radio-card-left">
            <input type="radio" name="payment" value="${b.id}" data-label="${b.label}" />
            <span>
              <strong style="display:block;font-size:0.9rem;">${b.label}</strong>
              <span style="font-size:0.78rem;color:var(--ink-muted);">Transfer manual a.n. ${b.accountHolder} + kode unik 3 digit</span>
            </span>
          </span>
          <span class="eyebrow eyebrow--muted" style="font-size:0.64rem;">${b.bankName.replace('Bank ', '')}</span>
        </label>
      `
      )
      .join('');

    root.innerHTML = `
      <form class="commerce-grid" id="checkout-form" novalidate>
        <div>
          <div class="checkout-block">
            <h2 class="checkout-block-title">1. Informasi Kontak &amp; Alamat Pengiriman (Indonesia)</h2>

            <div class="form-grid-2">
              <div class="field">
                <label for="co-name">Nama Lengkap</label>
                <input id="co-name" name="name" required value="${user ? user.name : ''}" placeholder="Nama lengkap penerima" />
              </div>
              <div class="field">
                <label for="co-email">Email</label>
                <input id="co-email" name="email" type="email" required value="${user ? user.email : ''}" placeholder="nama@email.com" />
              </div>
            </div>

            <div class="field">
              <label for="co-phone">Nomor WhatsApp / Telepon</label>
              <input id="co-phone" name="phone" type="tel" inputmode="numeric" required placeholder="081234567890" />
            </div>

            <div class="form-grid-2">
              <div class="field">
                <label for="co-province">Provinsi</label>
                <select id="co-province" name="provinceCode" required>
                  <option value="">Memuat daftar provinsi Indonesia...</option>
                </select>
              </div>
              <div class="field">
                <label for="co-city">Kota / Kabupaten</label>
                <select id="co-city" name="cityCode" required disabled>
                  <option value="">Pilih Provinsi terlebih dahulu</option>
                </select>
              </div>
              <div class="field">
                <label for="co-district">Kecamatan</label>
                <select id="co-district" name="districtCode" required disabled>
                  <option value="">Pilih Kota / Kabupaten terlebih dahulu</option>
                </select>
              </div>
              <div class="field">
                <label for="co-village">Kelurahan / Desa</label>
                <select id="co-village" name="villageCode" required disabled>
                  <option value="">Pilih Kecamatan terlebih dahulu</option>
                </select>
              </div>
            </div>

            <div class="field">
              <label for="co-address">Alamat Lengkap</label>
              <textarea id="co-address" name="address" required placeholder="Tulis manual: Nama jalan, nomor rumah/gedung, RT/RW, blok, atau patokan (teks &amp; angka)"></textarea>
              <span class="field-hint">Tulis manual detail alamat (boleh teks dan angka, contoh: Jl. Melati No. 12B, RT 03/RW 05).</span>
            </div>

            <div class="form-grid-2">
              <div class="field">
                <label for="co-postal">Kode Pos</label>
                <input
                  id="co-postal"
                  name="postalCode"
                  type="text"
                  inputmode="numeric"
                  pattern="[0-9]{5}"
                  minlength="5"
                  maxlength="5"
                  autocomplete="off"
                  required
                  placeholder="Contoh: 12430"
                  class="nominal-num"
                />
                <span class="field-hint">Tulis manual 5 digit angka saja (tanpa huruf atau spasi).</span>
              </div>
            </div>

            <div id="co-address-error" class="auth-error-box" style="display:none;margin-top:0.25rem;"></div>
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
                ${freeShipEligible ? '<strong style="color:var(--status-success);">FREE</strong>' : '<strong class="shipping-cost-num">Rp 22.000</strong>'}
              </label>

              <label class="radio-card">
                <span class="radio-card-left">
                  <input type="radio" name="shipping" value="32000" data-label="Paxel Same-Day Climate-Safe" />
                  <span>
                    <strong style="display:block;font-size:0.9rem;">Paxel Same-Day Climate-Safe</strong>
                    <span style="font-size:0.78rem;color:var(--ink-muted);">Jabodetabek, Bandung, Surabaya &amp; Bali</span>
                  </span>
                </span>
                <strong class="shipping-cost-num">Rp 32.000</strong>
              </label>

              <label class="radio-card">
                <span class="radio-card-left">
                  <input type="radio" name="shipping" value="48000" data-label="Instant Express Courier (3 Jam)" />
                  <span>
                    <strong style="display:block;font-size:0.9rem;">Instant Express Courier (Tiba 3 Jam)</strong>
                    <span style="font-size:0.78rem;color:var(--ink-muted);">Khusus area Jakarta &amp; sekitarnya</span>
                  </span>
                </span>
                <strong class="shipping-cost-num">Rp 48.000</strong>
              </label>
            </div>
          </div>

          <div class="checkout-block">
            <h2 class="checkout-block-title">3. Metode Pembayaran</h2>
            <div class="radio-card-list">
              <label class="radio-card">
                <span class="radio-card-left">
                  <input type="radio" name="payment" value="${payCfg.qris.id}" data-label="${payCfg.qris.label}" checked />
                  <span>
                    <strong style="display:block;font-size:0.9rem;">${payCfg.qris.label}</strong>
                    <span style="font-size:0.78rem;color:var(--ink-muted);">Scan QRIS ZAELZO lewat semua m-Banking &amp; E-Wallet + kode unik 3 digit</span>
                  </span>
                </span>
                <span class="eyebrow" style="font-size:0.64rem;">QRIS</span>
              </label>
              ${bankCardsHTML}
            </div>
            <p style="font-size:0.78rem;color:var(--ink-muted);line-height:1.6;">
              Kode unik 3 digit (<strong class="nominal-num">+Rp ${uniqueCode}</strong>) ditambahkan otomatis untuk mempermudah pengecekan mutasi, lalu konfirmasi bukti transfer langsung via WhatsApp Admin ZAELZO.
            </p>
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
                    <div style="font-size:0.74rem;color:var(--ink-muted);">${i.size} × <span class="nominal-num">${i.qty}</span></div>
                  </div>
                  <span class="nominal-num" style="font-size:0.94rem;font-weight:600;">${fmt(i.price * i.qty)}</span>
                </div>
              `
              )
              .join('')}
          </div>

          <div style="padding-top:1rem;border-top:1px solid var(--ink-border);display:flex;flex-direction:column;gap:0.65rem;">
            <div class="summary-line"><span>Subtotal</span><span class="nominal-num">${fmt(subtotal)}</span></div>
            <div class="summary-line"><span>Free Vial: ${vialObj.name}</span><span style="color:var(--status-success);">FREE</span></div>
            ${gift.enabled ? `<div class="summary-line"><span>Signature Gift Box</span><span class="nominal-num">${fmt(giftFee)}</span></div>` : ''}
            ${promo ? `<div class="summary-line" style="color:var(--status-success);"><span>Promo (${promo.code})</span><span class="nominal-num">-${fmt(discount)}</span></div>` : ''}
            <div class="summary-line"><span>Shipping</span><span id="co-shipping-val" class="nominal-num"></span></div>
            <div class="summary-line">
              <span>Kode Unik Verifikasi (3 Digit)</span>
              <span class="nominal-num" style="color:var(--bronze-dark);font-weight:600;">+Rp ${uniqueCode}</span>
            </div>
            <div class="summary-line is-total">
              <span>Total Transfer</span>
              <span class="nominal-num" style="font-size:1.55rem;font-weight:700;" id="co-total-val"></span>
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-full" id="co-submit-btn"></button>
          <p style="font-size:0.74rem;color:var(--ink-subtle);text-align:center;">No Cash On Delivery · Insured Authentic ZAELZO Dispatch</p>
        </aside>
      </form>
    `;

    /* ======================================================================
       Cascading Indonesian Region Dropdowns (Provinsi -> Kota -> Kec -> Kel)
       ====================================================================== */
    const provSel = document.getElementById('co-province');
    const citySel = document.getElementById('co-city');
    const distSel = document.getElementById('co-district');
    const villSel = document.getElementById('co-village');
    const postalInput = document.getElementById('co-postal');
    const phoneInput = document.getElementById('co-phone');
    const errorBox = document.getElementById('co-address-error');

    function showCheckoutError(msg) {
      if (!errorBox) return;
      if (!msg) {
        errorBox.style.display = 'none';
        errorBox.textContent = '';
      } else {
        errorBox.style.display = 'block';
        errorBox.textContent = msg;
        errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    function resetSelect(sel, placeholder, disabled = true) {
      if (!sel) return;
      sel.innerHTML = `<option value="">${placeholder}</option>`;
      sel.value = '';
      sel.disabled = disabled;
    }

    function fillSelect(sel, list, placeholder) {
      if (!sel) return;
      sel.innerHTML =
        `<option value="">${placeholder}</option>` +
        list
          .map(
            (item) =>
              `<option value="${item.code}" data-name="${item.name.replace(/"/g, '&quot;')}">${item.name}</option>`
          )
          .join('');
      sel.disabled = false;
    }

    function getSelectedName(sel) {
      if (!sel || !sel.value) return '';
      const opt = sel.options[sel.selectedIndex];
      return (opt?.dataset?.name || opt?.textContent || '').trim();
    }

    // Enforce numeric-only manual input for Kode Pos (no options, digits only, max 5)
    postalInput?.addEventListener('input', (e) => {
      const cleaned = e.target.value.replace(/\D/g, '').slice(0, 5);
      if (e.target.value !== cleaned) e.target.value = cleaned;
    });
    postalInput?.addEventListener('paste', (e) => {
      e.preventDefault();
      const raw = (e.clipboardData || window.clipboardData)?.getData('text') || '';
      const cleaned = raw.replace(/\D/g, '').slice(0, 5);
      postalInput.value = cleaned;
      postalInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    postalInput?.addEventListener('keydown', (e) => {
      const allowedKeys = [
        'Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter'
      ];
      if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) return;
      if (!/^[0-9]$/.test(e.key)) {
        e.preventDefault();
      }
    });

    // Clean phone input (allow digits, +, spaces, -)
    phoneInput?.addEventListener('input', (e) => {
      const cleaned = e.target.value.replace(/[^0-9+\s-]/g, '').slice(0, 18);
      if (e.target.value !== cleaned) e.target.value = cleaned;
    });

    // Load 38 Provinsi Indonesia immediately
    const wilayahApi = window.ZAELZO_WILAYAH;
    if (wilayahApi && provSel) {
      wilayahApi
        .getProvinces()
        .then((provs) => {
          fillSelect(provSel, provs, '-- Pilih Provinsi --');
        })
        .catch(() => {
          resetSelect(provSel, 'Gagal memuat provinsi (muat ulang halaman)', true);
        });

      provSel.addEventListener('change', async () => {
        showCheckoutError('');
        const provCode = provSel.value;
        resetSelect(citySel, provCode ? 'Memuat Kota / Kabupaten...' : 'Pilih Provinsi terlebih dahulu', true);
        resetSelect(distSel, 'Pilih Kota / Kabupaten terlebih dahulu', true);
        resetSelect(villSel, 'Pilih Kecamatan terlebih dahulu', true);
        if (!provCode) return;

        try {
          const regencies = await wilayahApi.getRegencies(provCode);
          // Guard against stale async response if user already changed province again
          if (provSel.value !== provCode) return;
          fillSelect(citySel, regencies, '-- Pilih Kota / Kabupaten --');
        } catch {
          resetSelect(citySel, 'Gagal memuat Kota / Kabupaten — coba pilih ulang Provinsi', true);
        }
      });

      citySel?.addEventListener('change', async () => {
        showCheckoutError('');
        const cityCode = citySel.value;
        resetSelect(distSel, cityCode ? 'Memuat Kecamatan...' : 'Pilih Kota / Kabupaten terlebih dahulu', true);
        resetSelect(villSel, 'Pilih Kecamatan terlebih dahulu', true);
        if (!cityCode) return;

        try {
          const districts = await wilayahApi.getDistricts(cityCode);
          if (citySel.value !== cityCode) return;
          fillSelect(distSel, districts, '-- Pilih Kecamatan --');
        } catch {
          resetSelect(distSel, 'Gagal memuat Kecamatan — coba pilih ulang Kota', true);
        }
      });

      distSel?.addEventListener('change', async () => {
        showCheckoutError('');
        const distCode = distSel.value;
        resetSelect(villSel, distCode ? 'Memuat Kelurahan / Desa...' : 'Pilih Kecamatan terlebih dahulu', true);
        if (!distCode) return;

        try {
          const villages = await wilayahApi.getVillages(distCode);
          if (distSel.value !== distCode) return;
          fillSelect(villSel, villages, '-- Pilih Kelurahan / Desa --');
        } catch {
          resetSelect(villSel, 'Gagal memuat Kelurahan / Desa — coba pilih ulang Kecamatan', true);
        }
      });
    }

    root.querySelectorAll('[name="shipping"]').forEach((r) =>
      r.addEventListener('change', () => {
        shippingCost = Number(r.value);
        shippingMethod = r.dataset.label;
        updateSummaryNumbers();
      })
    );
    root.querySelectorAll('[name="payment"]').forEach((r) =>
      r.addEventListener('change', () => {
        paymentChannel = r.value;
        paymentLabel = r.dataset.label;
      })
    );

    updateSummaryNumbers();

    function renderPaymentInvoice(order) {
      const parts = payApi.formatTransferAmountParts(order.total);
      const waUrl = payApi.buildWhatsAppConfirmUrl(order);
      const isQRIS = order.paymentChannel === payCfg.qris.id;
      const bank = payApi.getBankById(order.paymentChannel) || payCfg.banks[0];

      const paymentInstructionHTML = isQRIS
        ? `
          <div class="qris-card-box">
            <span class="eyebrow">Scan QRIS Statis</span>
            <h3 class="display-serif" style="font-size:1.6rem;margin-top:0.25rem;">${payCfg.qris.merchantName}</h3>
            <p style="font-size:0.75rem;color:var(--ink-subtle);margin-bottom:1.1rem;">NMID: <span class="nominal-num">${payCfg.qris.nmid}</span></p>
            <div class="qris-frame">
              <img src="${payCfg.qris.image}" alt="QRIS ZAELZO House of Perfume" />
            </div>
            <p style="font-size:0.82rem;color:var(--ink-muted);max-width:44ch;margin:1rem auto 1.15rem;line-height:1.65;">
              ${payCfg.qris.note}
            </p>
            <a href="${payCfg.qris.image}" download="QRIS-ZAELZO.svg" class="btn btn-outline btn-sm">Download QRIS</a>
          </div>
        `
        : `
          <div class="bank-card-box">
            <span class="eyebrow">Transfer Rekening Resmi</span>
            <h3 class="display-serif" style="font-size:1.75rem;margin-top:0.3rem;">${bank.bankName}</h3>
            <div class="bank-account-row">
              <div>
                <span style="display:block;font-size:0.68rem;letter-spacing:0.18em;text-transform:uppercase;color:var(--ink-subtle);">Nomor Rekening</span>
                <strong class="bank-account-num" id="invoice-bank-num">${bank.accountNumber}</strong>
              </div>
              <button type="button" class="btn btn-outline btn-sm" id="copy-bank-btn">Salin No. Rek</button>
            </div>
            <div class="bank-meta-row">
              <span>Atas Nama: <strong>${bank.accountHolder}</strong></span>
              <span>${bank.branch}</span>
            </div>
          </div>
        `;

      root.innerHTML = `
        <div class="payment-invoice-shell" id="checkout-invoice-panel">
          <div class="invoice-header">
            <span class="badge badge--bronze">Menunggu Pembayaran · Berlaku ${payCfg.paymentExpiryHours} Jam</span>
            <h2 class="section-heading" style="margin-top:0.9rem;">Instruksi Pembayaran</h2>
            <p style="color:var(--ink-muted);margin-top:0.55rem;line-height:1.7;">
              Pesanan <strong class="nominal-num">#${order.id}</strong> atas nama <strong>${order.customer.name}</strong> telah tercatat. Selesaikan pembayaran sesuai nominal persis di bawah ini agar pesanan Anda segera diproses.
            </p>
          </div>

          <div class="transfer-amount-box">
            <span class="eyebrow eyebrow--light">Total Transfer Persis (Termasuk Kode Unik <span class="nominal-num">+Rp ${order.uniqueCode}</span>)</span>
            <div class="transfer-amount-value nominal-num">
              ${parts.prefix}<span class="transfer-unique-highlight">${parts.lastThree}</span>
            </div>
            <p class="transfer-amount-warn">
              Mohon transfer tepat hingga <strong class="nominal-num">3 digit terakhir (${parts.lastThree})</strong> untuk mempercepat verifikasi pesanan Anda.
            </p>
            <button type="button" class="btn btn-light btn-sm" id="copy-amount-btn"><span>Salin Nominal (<span class="nominal-num">${parts.raw}</span>)</span></button>
          </div>

          ${paymentInstructionHTML}

          <div class="invoice-wa-box">
            <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:1rem;line-height:1.65;">
              Sudah melakukan transfer? Klik tombol di bawah untuk mengirim rincian pesanan &amp; lampirkan bukti transfer langsung ke WhatsApp Admin ZAELZO.
            </p>
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-full" id="confirm-wa-btn">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.16 1.6 5.97L0 24l6.24-1.64a11.9 11.9 0 0 0 5.82 1.49h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.24-6.2-3.51-8.41ZM12.07 21.8h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.7.97.99-3.61-.24-.37a9.87 9.87 0 0 1-1.52-5.24c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.12 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.85-9.91 9.85Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.08 4.5.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/>
              </svg>
              <span>Konfirmasi Pembayaran via WhatsApp</span>
            </a>
          </div>

          <div class="invoice-details-grid">
            <div class="invoice-detail-row"><span>Nomor Pesanan</span><strong class="nominal-num">#${order.id}</strong></div>
            <div class="invoice-detail-row"><span>Metode Pembayaran</span><strong>${order.payment}</strong></div>
            <div class="invoice-detail-row"><span>Pengiriman</span><strong>${order.shippingMethod} · ${order.customer.city}</strong></div>
            <div class="invoice-detail-row"><span>Alamat Tujuan</span><strong style="text-align:right;max-width:60%;">${order.customer.address}</strong></div>
            <div class="invoice-detail-row"><span>Free 2ML Vial</span><strong style="color:var(--status-success);">${order.vial}</strong></div>
            <div class="invoice-detail-row"><span>Subtotal Produk</span><span class="nominal-num">${fmt(order.subtotal)}</span></div>
            ${order.discount ? `<div class="invoice-detail-row" style="color:var(--status-success);"><span>Diskon Promo</span><span class="nominal-num">-${fmt(order.discount)}</span></div>` : ''}
            ${order.giftFee ? `<div class="invoice-detail-row"><span>Signature Gift Box</span><span class="nominal-num">${fmt(order.giftFee)}</span></div>` : ''}
            <div class="invoice-detail-row"><span>Ongkos Kirim</span><span class="nominal-num">${order.shipping === 0 ? 'Complimentary' : fmt(order.shipping)}</span></div>
            <div class="invoice-detail-row"><span>Kode Unik 3 Digit</span><strong class="nominal-num" style="color:var(--bronze-dark);">+Rp ${order.uniqueCode}</strong></div>
            <div class="invoice-detail-row is-total">
              <span>Total Transfer</span>
              <strong class="nominal-num" style="font-size:1.35rem;">${parts.full}</strong>
            </div>
          </div>

          <div style="display:flex;justify-content:center;gap:0.85rem;flex-wrap:wrap;margin-top:1.75rem;">
            <a href="/account/" class="btn btn-outline">Lihat Riwayat Pesanan</a>
            <a href="/collection/" class="btn btn-primary">Kembali ke Collection</a>
          </div>
        </div>
      `;

      document.getElementById('copy-amount-btn')?.addEventListener('click', () => {
        payApi.copyToClipboard(
          parts.raw,
          `Nominal ${parts.full} berhasil disalin.`
        );
      });

      document.getElementById('copy-bank-btn')?.addEventListener('click', () => {
        const cleanNum = String(bank.accountNumber).replace(/\s+/g, '');
        payApi.copyToClipboard(
          cleanNum,
          `Nomor rekening ${bank.bankName} berhasil disalin.`
        );
      });

      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.ZAELZO_UI.toast(`Pesanan #${order.id} dibuat. Silakan selesaikan pembayaran.`);
    }

    document.getElementById('checkout-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      showCheckoutError('');

      const fd = new FormData(e.target);
      const name = String(fd.get('name') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const phone = String(fd.get('phone') || '').trim();
      const provinceName = getSelectedName(provSel);
      const cityName = getSelectedName(citySel);
      const districtName = getSelectedName(distSel);
      const villageName = getSelectedName(villSel);
      const streetAddress = String(fd.get('address') || '').trim();
      const postalCode = String(fd.get('postalCode') || '').replace(/\D/g, '');

      if (!name || !email || !phone) {
        showCheckoutError('Mohon lengkapi Nama Lengkap, Email, dan Nomor WhatsApp terlebih dahulu.');
        return;
      }
      if (!provinceName) {
        showCheckoutError('Silakan pilih Provinsi pengiriman di Indonesia.');
        provSel?.focus();
        return;
      }
      if (!cityName) {
        showCheckoutError('Silakan pilih Kota / Kabupaten sesuai Provinsi yang dipilih.');
        citySel?.focus();
        return;
      }
      if (!districtName) {
        showCheckoutError('Silakan pilih Kecamatan sesuai Kota / Kabupaten yang dipilih.');
        distSel?.focus();
        return;
      }
      if (!villageName) {
        showCheckoutError('Silakan pilih Kelurahan / Desa sesuai Kecamatan yang dipilih.');
        villSel?.focus();
        return;
      }
      if (streetAddress.length < 5) {
        showCheckoutError('Mohon tulis Alamat Lengkap secara manual (nama jalan, nomor rumah, RT/RW).');
        document.getElementById('co-address')?.focus();
        return;
      }
      if (!/^\d{5}$/.test(postalCode)) {
        showCheckoutError('Kode Pos wajib diisi manual berupa 5 digit angka (contoh: 12430).');
        postalInput?.focus();
        return;
      }

      const fullAddress = `${streetAddress}, Kel. ${villageName}, Kec. ${districtName}, ${cityName}, ${provinceName} ${postalCode}`;

      const submitBtn = document.getElementById('co-submit-btn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Membuat Pesanan...';
      }

      const total = getGrandTotal();

      try {
        const order = await window.ZAELZO_STORE.placeOrder({
          customer: {
            name,
            email,
            phone,
            province: provinceName,
            city: cityName,
            district: districtName,
            village: villageName,
            streetAddress,
            postalCode,
            address: fullAddress
          },
          items,
          subtotal,
          discount,
          giftFee,
          shipping: shippingCost,
          shippingMethod,
          paymentChannel,
          payment: paymentLabel,
          vial: vialObj.name,
          giftNote: gift.enabled ? gift.note : '',
          uniqueCode,
          total
        });

        renderPaymentInvoice(order);
      } catch {
        if (submitBtn) {
          submitBtn.disabled = false;
          updateSummaryNumbers();
        }
        window.ZAELZO_UI.toast('Terjadi kendala saat membuat pesanan. Silakan coba lagi.');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCheckout);
  } else {
    initCheckout();
  }
})();
