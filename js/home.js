/* ZAELZO home. The store owns commerce and motion.js owns animation. */
(() => {
  'use strict';

  const catalog = window.ZAELZO_CATALOG;
  const ui = window.ZAELZO_UI;
  const motion = window.ZAELZO_MOTION;
  const select = selector => document.querySelector(selector);
  if (!ui || !catalog) return;

  function initCampaign() {
    const hero = select('#hero');
    const group = select('.campaign-scenes');
    const first = group.firstElementChild;
    const items = catalog.getSignatureFive();
    const descriptions = {
      'cinta-pertama': 'Mawar muda dan peony bertemu manisnya persik, lalu menyisakan jejak vanila di kulit.',
      'cerita-popcorn': 'Popcorn karamel dan vanila Madagaskar membawa kita kembali ke kursi bioskop.',
      'hutan-hujan-amazon': 'Seusai hujan, wangi tanah basah dan daun pakis berpadu dengan asap gaharu dan nilam Sumatra.',
      'tepi-pantai': 'Percikan lemon dan garam laut membuka jalan bagi aroma cemara biru dan kayu apung.'
    };
    // The first slide and its product link are also useful before scripts load.
    const slides = items.map((item, i) => {
      const slide = i ? first.cloneNode(true) : first;
      slide.dataset.slug = item.slug;
      slide.setAttribute('aria-label', (i + 1) + ' dari ' + items.length);
      if (i) {
        slide.hidden = true;
        const photo = slide.querySelector('img');
        photo.fetchPriority = 'low';
        photo.src = '/assets/campaign/' + item.slug + '.webp';
        photo.alt = item.name + ' Extrait de Parfum';
        const title = slide.querySelector('.campaign-title');
        const parts = item.name.split(' ');
        const italic = document.createElement('em');
        italic.textContent = parts.pop();
        title.replaceChildren(parts.join(' ') + ' ', italic);
        slide.querySelector('.campaign-about').textContent = descriptions[item.slug] || item.tagline;
        slide.querySelector('a').href = '/product/?slug=' + item.slug;
        group.append(slide);
      }
      return slide;
    });

    const controls = select('.campaign-controls');
    controls.hidden = items.length < 2;
    ui.bindCarousel({
      root: hero, stage: group, slides,
      previous: select('.prev'), next: select('.next'),
      onChange(index, slide) {
        select('#current-number').textContent = items[index].number;
        controls.style.setProperty('--progress', (index + 1) / items.length);
        select('#campaign-announcement').textContent = items[index].name + ', ' + slide.getAttribute('aria-label');
      }
    });
  }

  function initFilm() {
    const dialog = select('#campaign-film');
    const video = select('#campaign-video');
    if (!dialog.showModal) return; // The anchor opens the MP4 in older browsers.
    select('.film-start').addEventListener('click', event => {
      event.preventDefault();
      dialog.showModal();
      video.play().catch(() => { /* Native controls remain available. */ });
    });
    select('.film-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => video.pause());
  }

  function initCollection() {
    const filters = select('#scent-family-tabs');
    const grid = select('#home-marketplace-grid');
    let filter = 'All';
    function render() {
      const list = catalog.PRODUCTS.filter(item => {
        if (filter === 'All') return true;
        if (filter === 'Bundles') return item.category === 'Discovery & Bundles';
        if (filter === 'For Her' || filter === 'For Him') return item.gender === filter;
        return item.scentFamily.includes(filter) || item.characters.includes(filter);
      });
      grid.innerHTML = list.map(ui.createProductCardHTML).join('');
      ui.bindProductCards(grid);
      select('#selection-size').textContent = list.length + ' produk ditampilkan';
      motion?.refresh();
    }
    filters.hidden = false;
    filters.addEventListener('click', event => {
      const chosen = event.target.closest('button');
      if (!chosen || chosen.dataset.familyFilter === filter) return;
      filter = chosen.dataset.familyFilter;
      for (const button of filters.children) button.setAttribute('aria-pressed', button === chosen);
      render();
    });
    catalog.onCatalogUpdate(render);
    render();
  }

  function initVoices() {
    const group = select('.voice-picker');
    const quotes = select('#quotes');
    const products = catalog.getSignatureFive().filter(item => item.reviews?.length);
    if (!products.length) return;
    const entries = products.map((item, i) => {
      const review = item.reviews[0];
      const entry = document.createElement('figure');
      const quote = document.createElement('blockquote');
      quote.textContent = '“' + review.text + '”';
      const byline = document.createElement('figcaption');
      const link = document.createElement('a');
      link.href = '/product/?slug=' + item.slug;
      link.textContent = item.name;
      byline.append(review.author + ' · ', link);
      entry.append(quote, byline);
      entry.hidden = !!i;
      quotes.append(entry);
      const button = document.createElement('button');
      button.setAttribute('aria-label', 'Ulasan ' + item.name);
      button.setAttribute('aria-pressed', i === 0);
      button.addEventListener('click', () => {
        entries.forEach((figure, n) => {
          figure.hidden = i !== n;
          group.children[n].setAttribute('aria-pressed', i === n);
        });
      });
      group.append(button);
      return entry;
    });
    select('.voices').hidden = false;
  }


  function initTrio() {
    const section = document.getElementById('bundle-builder');
    if (!section) return;

    const store = window.ZAELZO_STORE;
    const picker = section.querySelector('#bundle-picker-list');
    const add = section.querySelector('#bundle-add-btn');
    const slots = section.querySelector('#bundle-slots');
    const price = section.querySelector('#bundle-price-label');
    const promoNotice = section.querySelector('.trio-promo');
    const promoCode = 'ZAELZO15';
    const discount = catalog.PROMO_CODES[promoCode].value;

    // Include stock already reserved by this bag. Catalog sync can replace every product.
    function availableBottles() {
      const cart = store.getCart();
      const bottles = new Map();
      for (const p of catalog.getSignatureFive()) {
        const variant = p.variants.find(v => v.size === '50ML');
        if (catalog.isVariantOutOfStock(p, variant)) continue;
        const inBag = cart.find(item => item.productId === p.id && item.size === variant.size);
        if (Number(inBag?.qty || 0) < variant.stock) bottles.set(p.id, variant);
      }
      return bottles;
    }

    const picked = new Set([...availableBottles().keys()].slice(0, 2));
    picker.innerHTML = catalog.getSignatureFive().map(p => `
      <button type="button" class="trio-choice" data-pick-id="${p.id}" aria-pressed="false">
        <span class="trio-number" aria-hidden="true">${p.number}</span>
        <span>${p.name}</span><span class="trio-stock" hidden>Stok habis</span>
      </button>
    `).join('');

    function update() {
      const bottles = availableBottles();
      picked.forEach(id => { if (!bottles.has(id)) picked.delete(id); });
      const ready = picked.size === 3;
      for (const button of picker.children) {
        const id = button.dataset.pickId;
        const available = bottles.has(id);
        const selected = picked.has(id);
        button.disabled = !available || (ready && !selected);
        button.classList.toggle('is-sold-out', !available);
        button.querySelector('.trio-stock').hidden = available;
        button.setAttribute('aria-pressed', String(selected));
      }

      slots.textContent = bottles.size < 3 ? 'Stok belum cukup untuk satu trio.' : `${picked.size} dari 3 dipilih`;
      // Each signature has the same 50 ml price. Show the full trio cost before selection.
      const ids = ready ? [...picked] : [...bottles.keys()].slice(0, 3);
      const total = ids.reduce((sum, id) => sum + bottles.get(id).price, 0);
      const net = total - Math.round(total * discount / 100);
      price.innerHTML = ids.length === 3
        ? `<del>${catalog.formatIDR(total)}</del><strong>${catalog.formatIDR(net)}</strong>`
        : '';
      const promo = store.getPromo();
      promoNotice.hidden = !promo || promo.code === promoCode;
      add.disabled = !ready;
    }

    picker.addEventListener('click', event => {
      const choice = event.target.closest('[data-pick-id]');
      if (!choice || choice.disabled) return;
      const id = choice.dataset.pickId;
      if (picked.has(id)) picked.delete(id);
      else if (picked.size < 3) picked.add(id);
      update();
    });

    add.addEventListener('click', () => {
      update();
      if (add.disabled) return;
      // Take a snapshot before addToCart emits synchronous bag updates.
      const ids = [...picked];
      if (!ids.every(id => store.addToCart(id, '50ML', 1))) return;
      store.applyPromo(promoCode);
      ui.openCartDrawer();
      ui.toast('Trio Anda masuk ke keranjang dengan diskon 15%.');
    });

    catalog.onCatalogUpdate(update);
    store.subscribe(event => {
      if (event === 'cart' || event === 'promo') update();
    });
    update();
    section.querySelector('#trio-controls').hidden = false;
  }

  ui.mountShell({ transparentHeader: true });
  initCampaign();
  initFilm();
  initCollection();
  initTrio();
  initVoices();
})();
