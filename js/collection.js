/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Collection Marketplace Engine (Multi-Facet SAFF & Co. + Mykonos Filters)
   ========================================================================== */

(function () {
  function initCollection() {
    window.ZAELZO_UI.mountShell({ transparentHeader: false });

    const params = new URLSearchParams(window.location.search);
    const state = {
      search: params.get('q') || '',
      category: params.get('category') || 'All',
      gender: params.get('gender') || 'All',
      characters: params.get('character') ? [params.get('character')] : [],
      size: params.get('size') || 'All',
      maxPrice: Number(params.get('maxPrice')) || 400000,
      sort: params.get('sort') || 'featured'
    };

    const grid = document.getElementById('collection-grid');
    const countEl = document.getElementById('collection-count');
    const activeBar = document.getElementById('active-filters-bar');
    const searchInput = document.getElementById('collection-search-input');
    const sortSelect = document.getElementById('collection-sort');
    const priceSlider = document.getElementById('price-range-slider');
    const priceReadout = document.getElementById('price-range-readout');
    const sidebar = document.getElementById('collection-filter-sidebar');

    if (searchInput) searchInput.value = state.search;
    if (sortSelect) sortSelect.value = state.sort;
    if (priceSlider) priceSlider.value = state.maxPrice;
    if (priceReadout) {
      priceReadout.textContent = window.ZAELZO_CATALOG.formatIDR(state.maxPrice);
    }

    function syncFilterInputs() {
      document.querySelectorAll('[name="filter-category"]').forEach((el) => {
        el.checked = el.value === state.category;
      });
      document.querySelectorAll('[name="filter-gender"]').forEach((el) => {
        el.checked = el.value === state.gender;
      });
      document.querySelectorAll('[data-char-chip]').forEach((el) => {
        el.classList.toggle('is-active', state.characters.includes(el.dataset.charChip));
      });
      document.querySelectorAll('[data-size-chip]').forEach((el) => {
        el.classList.toggle('is-active', el.dataset.sizeChip === state.size);
      });
    }

    function render() {
      syncFilterInputs();

      let results = window.ZAELZO_CATALOG.PRODUCTS.filter((p) => {
        if (state.category !== 'All' && p.category !== state.category) return false;
        if (state.gender !== 'All' && p.gender !== state.gender) return false;
        if (state.characters.length > 0) {
          const matchesChar = state.characters.some(
            (ch) =>
              p.characters.includes(ch) ||
              p.scentFamily.toLowerCase().includes(ch.toLowerCase())
          );
          if (!matchesChar) return false;
        }
        if (state.size !== 'All') {
          const hasSize = p.variants.some((v) =>
            v.size.toLowerCase().includes(state.size.toLowerCase())
          );
          if (!hasSize) return false;
        }
        const defVar = window.ZAELZO_CATALOG.getDefaultVariant(p);
        if (defVar.price > state.maxPrice) return false;

        if (state.search.trim()) {
          const q = state.search.trim().toLowerCase();
          const hay = [
            p.name,
            p.archetype,
            p.scentFamily,
            p.tagline,
            ...p.characters,
            ...p.notes.top,
            ...p.notes.heart,
            ...p.notes.base
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (state.sort === 'price-asc') {
        results.sort(
          (a, b) =>
            window.ZAELZO_CATALOG.getDefaultVariant(a).price -
            window.ZAELZO_CATALOG.getDefaultVariant(b).price
        );
      } else if (state.sort === 'price-desc') {
        results.sort(
          (a, b) =>
            window.ZAELZO_CATALOG.getDefaultVariant(b).price -
            window.ZAELZO_CATALOG.getDefaultVariant(a).price
        );
      } else if (state.sort === 'rating') {
        results.sort((a, b) => b.rating - a.rating);
      }

      if (countEl) {
        countEl.textContent = `Showing ${results.length} of ${window.ZAELZO_CATALOG.PRODUCTS.length} Creations`;
      }

      renderActiveTags();

      if (!results.length) {
        grid.innerHTML = `
          <div style="grid-column:1/-1;text-align:center;padding:4rem 1rem;background:var(--paper);border:1px solid var(--ink-border);">
            <h3 class="display-serif" style="font-size:1.85rem;margin-bottom:0.65rem;">Tidak Ada Parfum yang Sesuai</h3>
            <p style="color:var(--ink-muted);margin-bottom:1.25rem;">Coba ubah kombinasi filter atau reset semua pilihan.</p>
            <button type="button" class="btn btn-primary btn-sm" id="reset-empty-filters">Reset Filters</button>
          </div>
        `;
        document
          .getElementById('reset-empty-filters')
          ?.addEventListener('click', resetAll);
        return;
      }

      grid.innerHTML = results.map(window.ZAELZO_UI.createProductCardHTML).join('');
      window.ZAELZO_UI.bindProductCards(grid);
    }

    function renderActiveTags() {
      if (!activeBar) return;
      const tags = [];
      if (state.category !== 'All') tags.push({ key: 'category', label: state.category });
      if (state.gender !== 'All') tags.push({ key: 'gender', label: state.gender });
      if (state.size !== 'All') tags.push({ key: 'size', label: state.size });
      state.characters.forEach((c) => tags.push({ key: 'char', value: c, label: c }));
      if (state.search.trim()) tags.push({ key: 'search', label: `"${state.search.trim()}"` });

      if (!tags.length) {
        activeBar.innerHTML = '';
        return;
      }

      activeBar.innerHTML = `
        ${tags
          .map(
            (t) => `
            <button type="button" class="active-filter-tag" data-clear-key="${t.key}" data-clear-val="${t.value || ''}">
              <span>${t.label}</span>
              <span>&times;</span>
            </button>
          `
          )
          .join('')}
        <button type="button" class="link-underline" id="clear-all-tags-btn" style="font-size:0.66rem;margin-left:0.5rem;">Clear All</button>
      `;

      activeBar.querySelectorAll('[data-clear-key]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const k = btn.dataset.clearKey;
          if (k === 'category') state.category = 'All';
          if (k === 'gender') state.gender = 'All';
          if (k === 'size') state.size = 'All';
          if (k === 'search') {
            state.search = '';
            if (searchInput) searchInput.value = '';
          }
          if (k === 'char') {
            state.characters = state.characters.filter((c) => c !== btn.dataset.clearVal);
          }
          render();
        });
      });

      document
        .getElementById('clear-all-tags-btn')
        ?.addEventListener('click', resetAll);
    }

    function resetAll() {
      state.search = '';
      state.category = 'All';
      state.gender = 'All';
      state.characters = [];
      state.size = 'All';
      state.maxPrice = 400000;
      state.sort = 'featured';
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'featured';
      if (priceSlider) priceSlider.value = 400000;
      if (priceReadout) priceReadout.textContent = window.ZAELZO_CATALOG.formatIDR(400000);
      render();
    }

    /* Bind Filter Controls */
    document.querySelectorAll('[name="filter-category"]').forEach((el) =>
      el.addEventListener('change', () => {
        state.category = el.value;
        render();
      })
    );
    document.querySelectorAll('[name="filter-gender"]').forEach((el) =>
      el.addEventListener('change', () => {
        state.gender = el.value;
        render();
      })
    );
    document.querySelectorAll('[data-char-chip]').forEach((el) =>
      el.addEventListener('click', () => {
        const val = el.dataset.charChip;
        const idx = state.characters.indexOf(val);
        if (idx === -1) state.characters.push(val);
        else state.characters.splice(idx, 1);
        render();
      })
    );
    document.querySelectorAll('[data-size-chip]').forEach((el) =>
      el.addEventListener('click', () => {
        state.size = state.size === el.dataset.sizeChip ? 'All' : el.dataset.sizeChip;
        render();
      })
    );

    searchInput?.addEventListener('input', (e) => {
      state.search = e.target.value;
      render();
    });
    sortSelect?.addEventListener('change', (e) => {
      state.sort = e.target.value;
      render();
    });
    priceSlider?.addEventListener('input', (e) => {
      state.maxPrice = Number(e.target.value);
      if (priceReadout) {
        priceReadout.textContent = window.ZAELZO_CATALOG.formatIDR(state.maxPrice);
      }
      render();
    });

    document
      .getElementById('reset-sidebar-filters')
      ?.addEventListener('click', resetAll);

    /* Mobile Filter Drawer Toggle */
    document
      .getElementById('mobile-filter-toggle')
      ?.addEventListener('click', () => {
        sidebar?.classList.add('is-open');
        document.getElementById('global-backdrop')?.classList.add('is-open');
        document.body.classList.add('no-scroll');
      });
    document
      .getElementById('close-mobile-filters')
      ?.addEventListener('click', () => {
        window.ZAELZO_UI.closeAllOverlays();
      });

    render();
    window.ZAELZO_CATALOG.onCatalogUpdate(render);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCollection);
  } else {
    initCollection();
  }
})();
