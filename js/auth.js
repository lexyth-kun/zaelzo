/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Authentication (/login/) & ZAELZO Club Member Dashboard (/account/)
   Clean accounts (0 orders & 0 pts on sign-up) + Cloudflare D1 Sync + WA Pay CTA
   ========================================================================== */

(function () {
  function initLoginPage() {
    const tabBtns = document.querySelectorAll('[data-auth-tab]');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    if (!loginForm || !registerForm) return;

    window.ZAELZO_UI.mountShell({ transparentHeader: false });

    const errorBox = document.createElement('div');
    errorBox.className = 'auth-error-box';
    errorBox.style.display = 'none';
    loginForm.parentNode.insertBefore(errorBox, loginForm);

    function showAuthError(msg) {
      if (!msg) {
        errorBox.style.display = 'none';
        errorBox.textContent = '';
      } else {
        errorBox.style.display = 'block';
        errorBox.textContent = msg;
      }
    }

    function updateExistingBanner() {
      const existing = window.ZAELZO_STORE.getUser();
      const banner = document.getElementById('already-logged-banner');
      if (existing && banner) {
        banner.style.display = 'flex';
        banner.innerHTML = `
          <span style="font-size:0.84rem;">Masuk sebagai <strong>${existing.name}</strong> (${existing.email})</span>
          <a href="/account/" class="btn btn-primary btn-sm">Buka Akun</a>
        `;
      }
    }

    updateExistingBanner();
    window.ZAELZO_STORE.syncSession().then(updateExistingBanner);

    tabBtns.forEach((btn) =>
      btn.addEventListener('click', () => {
        showAuthError('');
        const mode = btn.dataset.authTab;
        tabBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        loginForm.style.display = mode === 'login' ? 'flex' : 'none';
        registerForm.style.display = mode === 'register' ? 'flex' : 'none';
      })
    );

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      showAuthError('');
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Memverifikasi...';
      }
      const fd = new FormData(e.target);
      const res = await window.ZAELZO_STORE.loginUser({
        email: fd.get('email'),
        password: fd.get('password')
      });
      if (!res.ok) {
        showAuthError(res.error || 'Gagal masuk.');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Sign In to ZAELZO Club';
        }
        return;
      }
      window.ZAELZO_UI.toast('Selamat datang kembali di ZAELZO Club.');
      setTimeout(() => (window.location.href = '/account/'), 450);
    });

    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      showAuthError('');
      const submitBtn = registerForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Membuat Akun...';
      }
      const fd = new FormData(e.target);
      const res = await window.ZAELZO_STORE.registerUser({
        name: fd.get('name'),
        email: fd.get('email'),
        password: fd.get('password')
      });
      if (!res.ok) {
        showAuthError(res.error || 'Gagal mendaftar.');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Join ZAELZO Club';
        }
        return;
      }
      window.ZAELZO_UI.toast('Akun ZAELZO Club Anda berhasil dibuat.');
      setTimeout(() => (window.location.href = '/account/'), 450);
    });

    document.getElementById('forgot-password-btn')?.addEventListener('click', () => {
      const emailVal = loginForm.querySelector('[name="email"]')?.value;
      window.ZAELZO_UI.toast(
        emailVal
          ? `Silakan hubungi Admin WhatsApp ZAELZO untuk pemulihan akun ${emailVal}.`
          : 'Masukkan email Anda terlebih dahulu.'
      );
    });
  }

  function initAccountPage() {
    const root = document.getElementById('account-root');
    if (!root) return;

    window.ZAELZO_UI.mountShell({ transparentHeader: false });

    let activePanel = 'overview';

    function render() {
      const user = window.ZAELZO_STORE.getUser();
      if (!user) {
        root.innerHTML = `
          <div style="text-align:center;padding:5rem 1.5rem;background:var(--paper);border:1px solid var(--ink-border);margin-block:2.5rem 4rem;">
            <span class="eyebrow">ZAELZO Club</span>
            <h2 class="section-heading" style="margin-top:0.65rem;">Silakan Masuk ke Akun Anda</h2>
            <p class="section-sub" style="margin:0.85rem auto 1.75rem;">Kelola riwayat pesanan, wishlist parfum, poin loyalitas, dan profil aroma pribadi Anda.</p>
            <a href="/login/" class="btn btn-primary">Sign In / Create Account</a>
          </div>
        `;
        return;
      }

      const orders = window.ZAELZO_STORE.getOrders();
      const wishlistIds = window.ZAELZO_STORE.getWishlist();
      const wishlistProducts = wishlistIds
        .map((id) => window.ZAELZO_CATALOG.getById(id))
        .filter(Boolean);
      const scentProfile = window.ZAELZO_STORE.getScentProfile();
      const payApi = window.ZAELZO_PAYMENT_CONFIG;

      let panelHTML = '';
      if (activePanel === 'overview' || activePanel === 'orders') {
        const ordersHTML = orders.length
          ? orders
              .map((o) => {
                const isPending =
                  (o.status || '').toLowerCase().includes('menunggu') ||
                  (o.status || '').toLowerCase().includes('awaiting');
                const waUrl = payApi ? payApi.buildWhatsAppConfirmUrl(o) : '#';
                return `
                  <article class="order-card">
                    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;padding-bottom:0.85rem;border-bottom:1px solid var(--ink-border);">
                      <div>
                        <strong>Order <span class="nominal-num">#${o.id}</span></strong>
                        <span style="font-size:0.78rem;color:var(--ink-muted);margin-left:0.65rem;">${o.date}</span>
                      </div>
                      <span class="badge ${isPending ? 'badge--bronze' : ''}">${o.status}</span>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:0.65rem;padding-block:0.9rem;">
                      ${(o.items || [])
                        .map(
                          (i) => `
                          <div style="display:flex;justify-content:space-between;font-size:0.88rem;gap:0.75rem;">
                            <span>${i.name} (${i.size}) × <span class="nominal-num">${i.qty}</span></span>
                            <span class="order-item-price">${window.ZAELZO_CATALOG.formatIDR(i.price * i.qty)}</span>
                          </div>
                        `
                        )
                        .join('')}
                      ${o.vial ? `<div style="font-size:0.78rem;color:var(--status-success);">+ Complimentary Vial: ${o.vial}</div>` : ''}
                      ${o.uniqueCode ? `<div style="font-size:0.78rem;color:var(--bronze-dark);">Kode Unik 3 Digit: <span class="nominal-num">+Rp ${o.uniqueCode}</span></div>` : ''}
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;padding-top:0.75rem;border-top:1px solid var(--ink-border);font-size:0.9rem;">
                      <span style="color:var(--ink-muted);">${o.payment}</span>
                      <strong>Total Transfer: <span class="order-total-val">${window.ZAELZO_CATALOG.formatIDR(o.total)}</span></strong>
                    </div>
                    ${
                      isPending && payApi
                        ? `
                        <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:1rem;padding-top:0.85rem;border-top:1px dashed var(--ink-border);">
                          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">Konfirmasi via WhatsApp</a>
                          <button type="button" class="btn btn-outline btn-sm" data-copy-order-total="${o.total}"><span>Salin Nominal (<span class="nominal-num">${o.total}</span>)</span></button>
                        </div>
                      `
                        : ''
                    }
                  </article>
                `;
              })
              .join('')
          : `
            <div class="order-empty-box">
              <span class="eyebrow eyebrow--muted">Order History</span>
              <h4 class="display-serif" style="font-size:1.65rem;margin-top:0.4rem;">Belum Ada Pesanan</h4>
              <p style="color:var(--ink-muted);font-size:0.88rem;max-width:40ch;margin:0.6rem auto 1.4rem;line-height:1.65;">
                Riwayat pesanan Anda masih kosong. Setiap pembelian parfum ZAELZO termasuk gratis 1 vial 2ML pilihan Anda.
              </p>
              <a href="/collection/" class="btn btn-primary btn-sm">Explore Collection</a>
            </div>
          `;

        panelHTML = `
          <div class="loyalty-card">
            <div>
              <span class="eyebrow">${user.tier || 'Club Member'} · Since ${user.joinedAt || '2026'}</span>
              <h2 class="display-serif" style="font-size:2.1rem;margin-top:0.35rem;">${user.name}</h2>
              <p style="font-size:0.84rem;color:rgba(246,243,238,0.68);">${user.email}</p>
            </div>
            <div style="text-align:right;">
              <span class="eyebrow eyebrow--light">Member Points</span>
              <div class="account-points-val" style="font-size:2.2rem;color:var(--bronze-light);font-weight:600;">${(Number(user.points) || 0).toLocaleString('id-ID')} pts</div>
            </div>
          </div>

          <h3 class="display-serif" style="font-size:1.75rem;margin-bottom:1.1rem;">Order History (${orders.length})</h3>
          ${ordersHTML}
        `;
      } else if (activePanel === 'wishlist') {
        panelHTML = `
          <h3 class="display-serif" style="font-size:1.85rem;margin-bottom:1.25rem;">Saved Wishlist (${wishlistProducts.length})</h3>
          ${
            wishlistProducts.length
              ? `<div class="collection-grid" id="account-wishlist-grid">${wishlistProducts
                  .map(window.ZAELZO_UI.createProductCardHTML)
                  .join('')}</div>`
              : `<div style="background:var(--paper);border:1px solid var(--ink-border);padding:3rem;text-align:center;">
                  <p style="color:var(--ink-muted);margin-bottom:1.25rem;">Belum ada parfum yang disimpan ke Wishlist.</p>
                  <a href="/collection/" class="btn btn-primary btn-sm">Jelajahi Collection</a>
                </div>`
          }
        `;
      } else if (activePanel === 'scent') {
        const primary = scentProfile
          ? window.ZAELZO_CATALOG.getBySlug(scentProfile.primarySlug)
          : null;
        const pair = scentProfile
          ? window.ZAELZO_CATALOG.getBySlug(scentProfile.pairSlug)
          : null;
        panelHTML = `
          <h3 class="display-serif" style="font-size:1.85rem;margin-bottom:1.25rem;">Your Olfactory Profile</h3>
          ${
            primary
              ? `<div style="background:var(--paper);border:1px solid var(--ink-border);padding:2rem;display:grid;grid-template-columns:160px 1fr;gap:1.75rem;align-items:center;">
                  <img src="${primary.image}" alt="${primary.name}" style="width:100%;object-fit:contain;background:var(--alabaster);padding:0.75rem;mix-blend-mode:multiply;" />
                  <div>
                    <span class="eyebrow">Signature Match · ${primary.archetype}</span>
                    <h4 class="display-serif" style="font-size:2rem;margin-top:0.25rem;">${primary.name}</h4>
                    <p style="color:var(--ink-muted);margin-block:0.5rem 1rem;">${primary.tagline}</p>
                    ${pair ? `<p style="font-size:0.84rem;margin-bottom:1.1rem;">Recommended Layering Partner: <strong>${pair.name}</strong></p>` : ''}
                    <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
                      <a href="/product/?slug=${primary.slug}" class="btn btn-primary btn-sm">Shop ${primary.name}</a>
                      <a href="/scent-finder/" class="btn btn-outline btn-sm">Retake Scent Finder</a>
                    </div>
                  </div>
                </div>`
              : `<div style="background:var(--paper);border:1px solid var(--ink-border);padding:3rem;text-align:center;">
                  <p style="color:var(--ink-muted);margin-bottom:1.25rem;">Anda belum menyelesaikan kuis Scent Advisor.</p>
                  <a href="/scent-finder/" class="btn btn-primary btn-sm">Start Scent Finder</a>
                </div>`
          }
        `;
      }

      root.innerHTML = `
        <div class="account-layout">
          <aside class="account-nav">
            <button type="button" class="account-nav-btn ${activePanel === 'overview' ? 'is-active' : ''}" data-acc-panel="overview">Overview &amp; Orders</button>
            <button type="button" class="account-nav-btn ${activePanel === 'wishlist' ? 'is-active' : ''}" data-acc-panel="wishlist">Wishlist (${wishlistProducts.length})</button>
            <button type="button" class="account-nav-btn ${activePanel === 'scent' ? 'is-active' : ''}" data-acc-panel="scent">Scent Profile</button>
            <button type="button" class="account-nav-btn" id="account-logout-btn" style="color:var(--status-error);">Sign Out</button>
          </aside>
          <div>${panelHTML}</div>
        </div>
      `;

      root.querySelectorAll('[data-acc-panel]').forEach((b) =>
        b.addEventListener('click', () => {
          activePanel = b.dataset.accPanel;
          render();
        })
      );
      root.querySelectorAll('[data-copy-order-total]').forEach((b) =>
        b.addEventListener('click', () => {
          const val = b.dataset.copyOrderTotal;
          window.ZAELZO_PAYMENT_CONFIG?.copyToClipboard(
            val,
            `Nominal ${window.ZAELZO_CATALOG.formatIDR(Number(val))} disalin.`
          );
        })
      );
      root.querySelector('#account-logout-btn')?.addEventListener('click', async () => {
        await window.ZAELZO_STORE.logoutUser();
        window.ZAELZO_UI.toast('Anda telah keluar dari akun ZAELZO Club.');
        setTimeout(() => (window.location.href = '/login/'), 400);
      });

      const wishGrid = document.getElementById('account-wishlist-grid');
      if (wishGrid) window.ZAELZO_UI.bindProductCards(wishGrid);
    }

    render();
    window.ZAELZO_STORE.subscribe(render);
    window.ZAELZO_STORE.syncSession().then(() => {
      window.ZAELZO_STORE.syncOrders().then(render);
    });
  }

  function boot() {
    if (document.getElementById('login-form')) initLoginPage();
    if (document.getElementById('account-root')) initAccountPage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
