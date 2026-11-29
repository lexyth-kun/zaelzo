/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Authentication (/login/) & ZAELZO Privé Member Dashboard (/account/)
   ========================================================================== */

(function () {
  function initLoginPage() {
    const tabBtns = document.querySelectorAll('[data-auth-tab]');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    if (!loginForm || !registerForm) return;

    window.ZAELZO_UI.mountShell({ transparentHeader: false });

    // If already signed in, show quick link banner or allow redirect
    const existing = window.ZAELZO_STORE.getUser();
    const banner = document.getElementById('already-logged-banner');
    if (existing && banner) {
      banner.style.display = 'flex';
      banner.innerHTML = `
        <span style="font-size:0.84rem;">Masuk sebagai <strong>${existing.name}</strong> (${existing.email})</span>
        <a href="/account/" class="btn btn-primary btn-sm">Buka Akun</a>
      `;
    }

    tabBtns.forEach((btn) =>
      btn.addEventListener('click', () => {
        const mode = btn.dataset.authTab;
        tabBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        loginForm.style.display = mode === 'login' ? 'flex' : 'none';
        registerForm.style.display = mode === 'register' ? 'flex' : 'none';
      })
    );

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.ZAELZO_STORE.loginUser({ email: fd.get('email') });
      window.ZAELZO_UI.toast('Selamat datang kembali di ZAELZO Privé.');
      setTimeout(() => (window.location.href = '/account/'), 550);
    });

    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.ZAELZO_STORE.loginUser({
        name: fd.get('name'),
        email: fd.get('email')
      });
      window.ZAELZO_UI.toast('Akun ZAELZO Privé Anda berhasil dibuat.');
      setTimeout(() => (window.location.href = '/account/'), 550);
    });

    document.getElementById('forgot-password-btn')?.addEventListener('click', () => {
      const emailVal = loginForm.querySelector('[name="email"]')?.value;
      window.ZAELZO_UI.toast(
        emailVal
          ? `Tautan reset kata sandi telah dikirim ke ${emailVal}.`
          : 'Masukkan email Anda terlebih dahulu untuk menerima tautan reset.'
      );
    });
  }

  function initAccountPage() {
    const root = document.getElementById('account-root');
    if (!root) return;

    window.ZAELZO_UI.mountShell({ transparentHeader: false });

    let user = window.ZAELZO_STORE.getUser();
    if (!user) {
      root.innerHTML = `
        <div style="text-align:center;padding:5rem 1.5rem;background:var(--paper);border:1px solid var(--ink-border);margin-block:2.5rem 4rem;">
          <span class="eyebrow">ZAELZO Privé</span>
          <h2 class="section-heading" style="margin-top:0.65rem;">Silakan Masuk ke Akun Anda</h2>
          <p class="section-sub" style="margin:0.85rem auto 1.75rem;">Kelola riwayat pesanan, wishlist parfum, poin loyalitas, dan profil aroma pribadi Anda.</p>
          <a href="/login/" class="btn btn-primary">Sign In / Create Account</a>
        </div>
      `;
      return;
    }

    let activePanel = 'overview';

    function render() {
      user = window.ZAELZO_STORE.getUser();
      const orders = window.ZAELZO_STORE.getOrders();
      const wishlistIds = window.ZAELZO_STORE.getWishlist();
      const wishlistProducts = wishlistIds
        .map((id) => window.ZAELZO_CATALOG.getById(id))
        .filter(Boolean);
      const scentProfile = window.ZAELZO_STORE.getScentProfile();

      let panelHTML = '';
      if (activePanel === 'overview' || activePanel === 'orders') {
        panelHTML = `
          <div class="loyalty-card">
            <div>
              <span class="eyebrow">${user.tier} Member · Since ${user.joinedAt}</span>
              <h2 class="display-serif" style="font-size:2.1rem;margin-top:0.35rem;">${user.name}</h2>
              <p style="font-size:0.84rem;color:rgba(246,243,238,0.68);">${user.email}</p>
            </div>
            <div style="text-align:right;">
              <span class="eyebrow eyebrow--light">Privé Balance</span>
              <div class="display-serif" style="font-size:2.3rem;color:var(--bronze-light);">${user.points.toLocaleString('id-ID')} pts</div>
            </div>
          </div>

          <h3 class="display-serif" style="font-size:1.75rem;margin-bottom:1.1rem;">Order History (${orders.length})</h3>
          ${orders
            .map(
              (o) => `
              <article class="order-card">
                <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;padding-bottom:0.85rem;border-bottom:1px solid var(--ink-border);">
                  <div>
                    <strong>Order #${o.id}</strong>
                    <span style="font-size:0.78rem;color:var(--ink-muted);margin-left:0.65rem;">${o.date}</span>
                  </div>
                  <span class="badge badge--bronze">${o.status}</span>
                </div>
                <div style="display:flex;flex-direction:column;gap:0.65rem;padding-block:0.9rem;">
                  ${o.items
                    .map(
                      (i) => `
                      <div style="display:flex;justify-content:space-between;font-size:0.88rem;">
                        <span>${i.name} (${i.size}) × ${i.qty}</span>
                        <span>${window.ZAELZO_CATALOG.formatIDR(i.price * i.qty)}</span>
                      </div>
                    `
                    )
                    .join('')}
                  ${o.vial ? `<div style="font-size:0.78rem;color:var(--status-success);">+ Complimentary Vial: ${o.vial}</div>` : ''}
                </div>
                <div style="display:flex;justify-content:space-between;padding-top:0.75rem;border-top:1px solid var(--ink-border);font-size:0.9rem;">
                  <span style="color:var(--ink-muted);">${o.payment}</span>
                  <strong>Total: ${window.ZAELZO_CATALOG.formatIDR(o.total)}</strong>
                </div>
              </article>
            `
            )
            .join('')}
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
                  <p style="color:var(--ink-muted);margin-bottom:1.25rem;">Anda belum menyelesaikan kuis Olfactory Concierge.</p>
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
      root.querySelector('#account-logout-btn')?.addEventListener('click', () => {
        window.ZAELZO_STORE.logoutUser();
        window.ZAELZO_UI.toast('Anda telah keluar dari akun ZAELZO Privé.');
        setTimeout(() => (window.location.href = '/login/'), 500);
      });

      const wishGrid = document.getElementById('account-wishlist-grid');
      if (wishGrid) window.ZAELZO_UI.bindProductCards(wishGrid);
    }

    render();
    window.ZAELZO_STORE.subscribe(render);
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
