/* ==========================================================================
   ZAELZO — HOUSE OF PERFUME
   1:1 Pear.no-Inspired Continuous Scroll-Storytelling Engine
   Custom Smooth-Lerped Scroll (0..1) · Architectural HUD · SVG Ruler 0..100%
   Horizon Wipe + Ink-Soak · 3D Cylindrical 5-Bottle Orbit · Constellation Canvas
   ========================================================================== */

(() => {
  'use strict';

  const catalog = window.ZAELZO_CATALOG;
  const store = window.ZAELZO_STORE;
  const ui = window.ZAELZO_UI;
  if (!catalog || !store || !ui) return;

  /* ---- Utilities ---- */
  const clamp = (v, min = 0, max = 1) => (v < min ? min : v > max ? max : v);
  const invLerp = (a, b, v) => clamp((v - a) / (b - a));
  const smoothstep = (a, b, v) => {
    const t = invLerp(a, b, v);
    return t * t * (3 - 2 * t);
  };
  const bell = (inStart, inEnd, outStart, outEnd, v) =>
    Math.min(smoothstep(inStart, inEnd, v), 1 - smoothstep(outStart, outEnd, v));

  function escHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ---- Mount Global Overlays (Search, Cart Drawer, Quick Modal, Toast) ---- */
  ui.mountShell({ transparentHeader: false });

  /* ---- DOM References ---- */
  const stage = document.getElementById('story-stage');
  const pin = document.getElementById('story-pin');
  const ov = document.getElementById('story-ov');
  const canvas = document.getElementById('story-lines');
  const ctx = canvas ? canvas.getContext('2d') : null;
  if (!stage || !pin || !ov) return;

  const plates = {
    hero: document.getElementById('plate-hero'),
    craft1: document.getElementById('plate-craft-1'),
    craft2: document.getElementById('plate-craft-2'),
    craft3: document.getElementById('plate-craft-3'),
    paper: document.getElementById('plate-paper'),
    night: document.getElementById('plate-night'),
    orbitAura: document.getElementById('plate-orbit-aura'),
    celestial: document.getElementById('plate-celestial'),
    scrim: document.getElementById('bg-scrim')
  };

  const acts = {
    hero: document.getElementById('act-hero'),
    model: document.getElementById('act-model'),
    work: document.getElementById('act-work'),
    fin: document.getElementById('act-fin'),
    orbit: document.getElementById('act-orbit'),
    cf: document.getElementById('act-cf'),
    ft: document.getElementById('act-ft')
  };

  const beats = Array.from(document.querySelectorAll('.beat-slide'));
  const pfgBlocks = Array.from(document.querySelectorAll('.pf-g'));
  const pfRulerIn = document.getElementById('pf-ruler-in');
  const pfPct = document.getElementById('pf-pct');
  const pfPhase = document.getElementById('pf-phase');
  const fin0 = document.getElementById('fin-0');
  const fin1 = document.getElementById('fin-1');
  const inkBlurNode = document.getElementById('inkf-blur');
  const orbitSign = document.getElementById('orbit-sign');
  const orbitStage = document.getElementById('orbit-stage');
  const orbitRing = document.getElementById('orbit-ring');
  const orbitIndexEl = document.getElementById('orbit-index');
  const orbitControls = document.getElementById('orbit-controls');
  const railItems = Array.from(document.querySelectorAll('.rail-item'));

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  /* ---- 1. Split Character-by-Character Storytelling Beats ---- */
  const beatCharSets = beats.map((beat) => {
    const stand = beat.querySelector('[data-char-reveal]');
    if (!stand) return [];
    const text = stand.textContent.trim();
    const chars = [];
    const frag = document.createDocumentFragment();
    text.split(/(\s+)/).forEach((token) => {
      if (/^\s+$/.test(token)) {
        frag.appendChild(document.createTextNode(token));
      } else {
        const wd = document.createElement('span');
        wd.className = 'wd';
        for (const ch of token) {
          const sp = document.createElement('span');
          sp.className = 'ch';
          sp.textContent = ch;
          wd.appendChild(sp);
          chars.push(sp);
        }
        frag.appendChild(wd);
      }
    });
    stand.textContent = '';
    stand.appendChild(frag);
    return chars;
  });

  /* ---- 2. Populate Precision SVG Ruler Ticks ---- */
  const ticksGroup = document.getElementById('pf-ticks-group');
  if (ticksGroup) {
    const NS = 'http://www.w3.org/2000/svg';
    for (let y = 60; y <= 2140; y += 20) {
      const major = y % 100 === 0;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', major ? '186' : '198');
      line.setAttribute('x2', '210');
      line.setAttribute('y1', String(y));
      line.setAttribute('y2', String(y));
      if (major) line.setAttribute('stroke-opacity', '0.52');
      ticksGroup.appendChild(line);
    }
  }

  /* ---- 3. Build 5 Signature 3D Orbital Perfume Cards ---- */
  let orbitCards = [];
  let signatureFive = [];
  let activeOrbitIdx = -1;

  const ORBIT_START = 0.630;
  const ORBIT_END = 0.780;

  function orbitStepCurve(t, count) {
    if (count <= 1) return 0;
    const scaled = clamp(t, 0, 1) * count;
    const idx = Math.min(count - 1, Math.floor(scaled));
    const local = scaled - idx;
    if (idx >= count - 1) return count - 1;
    // Hold dead-center for 66% of each bottle's scroll slice, then smooth-glide 34% to next bottle
    return idx + smoothstep(0.66, 1.0, local);
  }

  function renderOrbitCards() {
    if (!orbitRing) return;
    signatureFive = catalog.getSignatureFive();
    orbitRing.innerHTML = signatureFive
      .map((p, idx) => {
        const defVar = catalog.getDefaultVariant(p);
        const isOut = catalog.isVariantOutOfStock(p, defVar);
        const bottleSrc = ui.catalogImage ? ui.catalogImage(p.cutout) : p.cutout;
        const notesLine = `${p.notes.top[0]} · ${p.notes.heart[0]} · ${p.notes.base[0]}`;
        return `
          <article class="fq" data-orbit-idx="${idx}" data-slug="${escHTML(p.slug)}">
            <svg class="fq-st fq-st-tl" viewBox="0 0 24 24" aria-hidden="true"><use href="#zlz-star" /></svg>
            <svg class="fq-st fq-st-tr" viewBox="0 0 24 24" aria-hidden="true"><use href="#zlz-star" /></svg>
            <svg class="fq-st fq-st-bl" viewBox="0 0 24 24" aria-hidden="true"><use href="#zlz-star" /></svg>
            <svg class="fq-st fq-st-br" viewBox="0 0 24 24" aria-hidden="true"><use href="#zlz-star" /></svg>

            <span class="fq-meta">${escHTML(p.number)} · ${escHTML(p.scentFamily)}</span>
            <div class="fq-bottle">
              <img src="${escHTML(bottleSrc)}" alt="${escHTML(p.name)}" loading="lazy" draggable="false" />
            </div>
            <h3 class="fq-name">${escHTML(p.name)}</h3>
            <p class="fq-notes">${escHTML(notesLine)}</p>
            <span class="fq-price">${escHTML(defVar.size)} · ${escHTML(catalog.formatIDR(defVar.price))}</span>
            <div class="fq-actions">
              <a href="/product/?slug=${encodeURIComponent(p.slug)}" class="fq-btn fq-btn-ghost">Detail</a>
              <button type="button" class="fq-btn fq-btn-solid" data-orbit-add="${escHTML(p.id)}" data-orbit-size="${escHTML(defVar.size)}" ${isOut ? 'disabled' : ''}>
                ${isOut ? 'Habis' : '+ Bag'}
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    orbitCards = Array.from(orbitRing.querySelectorAll('.fq'));
    orbitCards.forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        scrollToOrbitIndex(idx);
      });
    });

    orbitRing.querySelectorAll('[data-orbit-add]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const res = store.addToCart(btn.dataset.orbitAdd, btn.dataset.orbitSize, 1);
        if (res) {
          ui.openCartDrawer();
          ui.toast(`${res.product.name} (${res.variant.size}) ditambahkan ke keranjang.`);
        }
      });
    });
  }

  function scrollToProgress(targetNorm) {
    const maxScroll = Math.max(1, stage.offsetHeight - window.innerHeight);
    const y = clamp(targetNorm, 0, 1) * maxScroll;
    window.scrollTo({
      top: y,
      behavior: reducedMotion.matches ? 'auto' : 'smooth'
    });
  }

  function scrollToOrbitIndex(idx) {
    const count = Math.max(1, signatureFive.length);
    const clampedIdx = ((idx % count) + count) % count;
    // Aim squarely inside the dead-center plateau of bottle clampedIdx
    const t = (clampedIdx + 0.32) / count;
    const pTarget = ORBIT_START + t * (ORBIT_END - ORBIT_START);
    scrollToProgress(pTarget);
  }

  renderOrbitCards();
  catalog.onCatalogUpdate(() => {
    renderOrbitCards();
    updateScene(currentP);
  });

  document.getElementById('orbit-prev')?.addEventListener('click', () => {
    scrollToOrbitIndex((activeOrbitIdx <= 0 ? signatureFive.length - 1 : activeOrbitIdx - 1));
  });
  document.getElementById('orbit-next')?.addEventListener('click', () => {
    scrollToOrbitIndex((activeOrbitIdx + 1) % Math.max(1, signatureFive.length));
  });

  /* ---- 4. Sync Bag Counter + Header/Menu/Film/Concierge Interactions ---- */
  function syncBagBadges() {
    const count = store.getCartCount();
    ['pear-bag-count', 'pear-mobile-bag-count'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = String(count);
        el.setAttribute('data-count', String(count));
      }
    });
  }
  syncBagBadges();
  store.subscribe(syncBagBadges);

  document.getElementById('pear-search-btn')?.addEventListener('click', () => ui.openSearchOverlay());
  document.getElementById('pear-bag-btn')?.addEventListener('click', () => ui.openCartDrawer());
  document.getElementById('pear-mobile-bag-btn')?.addEventListener('click', () => ui.openCartDrawer());
  document.getElementById('brand-mark-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToProgress(0);
  });
  document.getElementById('hero-scroll-btn')?.addEventListener('click', () => scrollToProgress(0.064));

  railItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.at);
      if (!Number.isNaN(target)) scrollToProgress(target);
    });
  });

  /* Frosted Menu Sheet */
  const menuBtn = document.getElementById('pear-menu-btn');
  const menuSheet = document.getElementById('pear-menu-sheet');
  const menuClose = document.getElementById('pear-menu-close');
  const menuBackdrop = document.getElementById('pear-menu-backdrop');

  function openMenu() {
    if (!menuSheet) return;
    menuSheet.hidden = false;
    menuBtn?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
  }
  function closeMenu() {
    if (!menuSheet || menuSheet.hidden) return;
    menuSheet.hidden = true;
    menuBtn?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
  }

  menuBtn?.addEventListener('click', openMenu);
  menuClose?.addEventListener('click', closeMenu);
  menuBackdrop?.addEventListener('click', closeMenu);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  menuSheet?.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dest = Number(btn.dataset.jump);
      closeMenu();
      setTimeout(() => scrollToProgress(dest), 60);
    });
  });

  document.getElementById('menu-open-search')?.addEventListener('click', () => {
    closeMenu();
    setTimeout(() => ui.openSearchOverlay(), 60);
  });

  /* On-Demand Campaign Film Screening Modal */
  const filmDialog = document.getElementById('campaign-film');
  const filmVideo = document.getElementById('campaign-video');
  document.getElementById('open-film-btn')?.addEventListener('click', () => {
    if (filmDialog && typeof filmDialog.showModal === 'function') {
      filmDialog.showModal();
      filmVideo?.play().catch(() => {});
    } else {
      window.open('/assets/video/zaelzo-campaign.mp4', '_blank', 'noopener');
    }
  });
  document.getElementById('close-film-btn')?.addEventListener('click', () => filmDialog?.close());
  filmDialog?.addEventListener('click', (e) => {
    if (e.target === filmDialog) filmDialog.close();
  });
  filmDialog?.addEventListener('close', () => filmVideo?.pause());

  /* Private Concierge / Scent List Glass Form */
  const MOOD_MAP = {
    floral: 'melati-kedaton',
    romantic: 'cinta-pertama',
    gourmand: 'cerita-popcorn',
    woody: 'hutan-hujan-amazon',
    fresh: 'tepi-pantai'
  };

  document.getElementById('concierge-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = String(fd.get('name') || '').trim();
    const contact = String(fd.get('contact') || '').trim();
    const mood = String(fd.get('mood') || 'floral');
    const resultBox = document.getElementById('cf-result');

    if (!name || !contact) {
      ui.toast('Mohon isi nama dan email atau WhatsApp Anda.');
      return;
    }

    const matchedSlug = MOOD_MAP[mood] || 'melati-kedaton';
    const prod = catalog.getBySlug(matchedSlug);

    try {
      const list = JSON.parse(localStorage.getItem('zaelzo_private_list_v1') || '[]');
      list.unshift({ name, contact, mood, slug: matchedSlug, at: new Date().toISOString() });
      localStorage.setItem('zaelzo_private_list_v1', JSON.stringify(list.slice(0, 20)));
    } catch {
      /* ignore storage restrictions */
    }

    if (resultBox && prod) {
      resultBox.hidden = false;
      resultBox.innerHTML = `
        Terima kasih, <strong>${escHTML(name)}</strong>. Untuk suasana pilihan Anda, kami menyarankan memulai dari
        <a href="/product/?slug=${encodeURIComponent(prod.slug)}">${escHTML(prod.name)}</a>
        (${escHTML(prod.scentFamily)}). Permintaan Anda telah dicatat.
      `;
    }
    ui.toast(`Rekomendasi ${prod ? prod.name : 'ZAELZO'} siap untuk Anda.`);
    e.target.reset();
  });

  /* ---- 5. 2D Vector Constellation & Ambient Stardust Canvas ---- */
  let cw = 0;
  let ch = 0;
  const dust = Array.from({ length: 48 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 1.4,
    speed: 0.00018 + Math.random() * 0.00038,
    phase: Math.random() * Math.PI * 2
  }));

  // Constellation nodes inspired by pear.no's celestial finale
  const stars = [
    { x: 0.14, y: 0.24, s: 1.1 },
    { x: 0.28, y: 0.16, s: 1.5 },
    { x: 0.42, y: 0.27, s: 1.0 },
    { x: 0.56, y: 0.14, s: 1.65 },
    { x: 0.69, y: 0.23, s: 1.2 },
    { x: 0.82, y: 0.15, s: 1.4 },
    { x: 0.76, y: 0.36, s: 0.95 },
    { x: 0.47, y: 0.41, s: 1.05 }
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [2, 7]
  ];

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = window.innerWidth;
    ch = window.innerHeight;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  function drawFourPointStar(x, y, size, alpha) {
    if (!ctx || alpha <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = `rgba(255, 250, 234, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(size * 0.12, -size * 0.12, size, 0);
    ctx.quadraticCurveTo(size * 0.12, size * 0.12, 0, size);
    ctx.quadraticCurveTo(-size * 0.12, size * 0.12, -size, 0);
    ctx.quadraticCurveTo(-size * 0.12, -size * 0.12, 0, -size);
    ctx.closePath();
    ctx.fill();

    // Soft halo
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 2.2);
    grad.addColorStop(0, `rgba(242, 219, 171, ${(alpha * 0.48).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(242, 219, 171, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, size * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderCanvas(p, timeSec) {
    if (!ctx || !cw || !ch) return;
    ctx.clearRect(0, 0, cw, ch);

    const isLight = p >= 0.228 && p <= 0.515;
    const dustAlpha = isLight ? 0 : 0.42;

    // 1. Subtle golden perfume stardust in dark scenes
    if (dustAlpha > 0) {
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        d.y -= d.speed;
        if (d.y < -0.02) d.y = 1.02;
        const px = d.x * cw + Math.sin(timeSec * 0.5 + d.phase) * 14 + pointer.x * 10;
        const py = d.y * ch + pointer.y * 6;
        const twinkle = 0.45 + 0.55 * Math.sin(timeSec * 1.4 + d.phase);
        ctx.fillStyle = `rgba(242, 219, 171, ${(dustAlpha * twinkle * 0.55).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Constellation starlines & dotted orbital ellipses in Chapter 5 (0.80 -> 0.96)
    const constVisRaw = bell(0.80, 0.845, 0.925, 0.96, p);
    const constVis = constVisRaw * (cw <= 720 ? 0.24 : 1);
    if (constVis > 0.01) {
      const drawProg = smoothstep(0.812, 0.89, p);

      // Dotted orbital ellipses
      ctx.save();
      ctx.translate(cw * 0.62 + pointer.x * 16, ch * 0.34 + pointer.y * 10);
      ctx.rotate(-0.24 + timeSec * 0.015);
      ctx.setLineDash([2, 7]);
      ctx.strokeStyle = `rgba(242, 219, 171, ${(constVis * 0.24).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.min(cw * 0.34, 420), Math.min(ch * 0.16, 130), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(24, 18, Math.min(cw * 0.22, 270), Math.min(ch * 0.1, 86), 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Constellation segments drawn progressively by scroll
      ctx.save();
      ctx.strokeStyle = `rgba(255, 250, 234, ${(constVis * 0.68).toFixed(3)})`;
      ctx.lineWidth = 1;
      edges.forEach(([aIdx, bIdx], idx) => {
        const segStart = idx / edges.length;
        const segEnd = (idx + 1) / edges.length;
        const segT = clamp((drawProg - segStart) / (segEnd - segStart));
        if (segT <= 0) return;
        const a = stars[aIdx];
        const b = stars[bIdx];
        const ax = a.x * cw + pointer.x * 12;
        const ay = a.y * ch + pointer.y * 8;
        const bx = b.x * cw + pointer.x * 12;
        const by = b.y * ch + pointer.y * 8;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax + (bx - ax) * segT, ay + (by - ay) * segT);
        ctx.stroke();
      });
      ctx.restore();

      // Glowing 4-point stars at constellation vertices
      stars.forEach((st, idx) => {
        const pulse = 0.78 + 0.22 * Math.sin(timeSec * 2.2 + idx * 1.1);
        const sx = st.x * cw + pointer.x * 12;
        const sy = st.y * ch + pointer.y * 8;
        drawFourPointStar(sx, sy, 8.5 * st.s * pulse, constVis * (0.65 + 0.35 * drawProg));
      });
    }
  }

  /* ---- 6. Master Scroll Storytelling Choreography (p in [0, 1]) ---- */
  function setActState(el, opacity, yOffset = 0, interactiveThreshold = 0.35) {
    if (!el) return;
    const op = clamp(opacity, 0, 1);
    el.style.opacity = op.toFixed(3);
    if (yOffset !== 0) {
      el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
    } else {
      el.style.transform = '';
    }
    el.classList.toggle('is-live', op >= interactiveThreshold);
    el.style.visibility = op <= 0.004 ? 'hidden' : 'visible';
  }

  function updateScene(p) {
    const isMobile = window.innerWidth <= 720;

    /* A. Architectural HUD Polarity (Dark <-> Light), Hero Rail & Footer Mode */
    const onLight = p >= 0.228 && p <= 0.522;
    ov.classList.toggle('on-light', onLight);
    ov.classList.toggle('at-hero', p < 0.042);
    ov.classList.toggle('hide-h2', p >= 0.58);
    pin.classList.toggle('is-light', onLight);
    document.body.classList.toggle('ft-on', p >= 0.942);

    /* B. Active Left Chapter Rail Tick */
    let activeChap = -1;
    if (p >= 0.045 && p < 0.238) activeChap = 0;
    else if (p >= 0.238 && p < 0.415) activeChap = 1;
    else if (p >= 0.415 && p < 0.615) activeChap = 2;
    else if (p >= 0.615 && p < 0.820) activeChap = 3;
    else if (p >= 0.820 && p < 0.942) activeChap = 4;

    railItems.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === activeChap);
    });

    /* C. Layer 1 Background Plate Crossfades */
    const heroBgOp = 1 - smoothstep(0.032, 0.062, p);
    const craft1Op = bell(0.042, 0.065, 0.105, 0.125, p);
    const craft2Op = bell(0.105, 0.125, 0.165, 0.185, p);
    const craft3Op = bell(0.165, 0.185, 0.218, 0.242, p);
    const paperOp = bell(0.215, 0.248, 0.515, 0.560, p);
    const nightOp = bell(0.510, 0.555, 0.605, 0.640, p);
    const orbitAuraOp = bell(0.612, 0.648, 0.795, 0.835, p);
    const celestialOp = bell(0.805, 0.848, 0.935, 0.975, p);

    const px = pointer.x * (isMobile ? 0 : 12);
    const py = pointer.y * (isMobile ? 0 : 8);

    if (plates.hero) {
      plates.hero.style.opacity = heroBgOp.toFixed(3);
      const sc = 1.02 + invLerp(0, 0.06, p) * 0.08;
      plates.hero.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
    }
    if (plates.craft1) {
      plates.craft1.style.opacity = (craft1Op * 0.78).toFixed(3);
      plates.craft1.style.transform = `scale(${(1.04 + invLerp(0.04, 0.12, p) * 0.06).toFixed(3)})`;
    }
    if (plates.craft2) {
      plates.craft2.style.opacity = (craft2Op * 0.85).toFixed(3);
      plates.craft2.style.transform = `scale(${(1.03 + invLerp(0.10, 0.18, p) * 0.06).toFixed(3)})`;
    }
    if (plates.craft3) {
      plates.craft3.style.opacity = (craft3Op * 0.85).toFixed(3);
      plates.craft3.style.transform = `scale(${(1.03 + invLerp(0.16, 0.24, p) * 0.06).toFixed(3)})`;
    }
    if (plates.paper) plates.paper.style.opacity = paperOp.toFixed(3);
    if (plates.night) plates.night.style.opacity = (nightOp * 0.48).toFixed(3);
    if (plates.orbitAura) plates.orbitAura.style.opacity = orbitAuraOp.toFixed(3);
    if (plates.celestial) plates.celestial.style.opacity = celestialOp.toFixed(3);

    /* D. ACT 0: Opening Hero (0.00 -> 0.048) */
    const heroExit = smoothstep(0.014, 0.046, p);
    setActState(acts.hero, 1 - heroExit, -heroExit * 42, 0.25);

    /* E. ACT 1: Filosofi — 3 Sequential Beats (0.046 -> 0.238) */
    const modelVis = bell(0.042, 0.056, 0.222, 0.240, p);
    setActState(acts.model, modelVis, 0, 0.1);

    const beatRanges = [
      [0.048, 0.062, 0.098, 0.112],
      [0.110, 0.124, 0.160, 0.174],
      [0.172, 0.186, 0.218, 0.232]
    ];

    beats.forEach((beat, idx) => {
      const [s0, s1, e0, e1] = beatRanges[idx];
      const op = bell(s0, s1, e0, e1, p);
      const enterT = smoothstep(s0, s1, p);
      const exitT = smoothstep(e0, e1, p);
      const yShift = (1 - enterT) * 34 - exitT * 28;
      beat.style.opacity = op.toFixed(3);
      beat.style.transform = `translate3d(0, calc(-52% + ${yShift.toFixed(1)}px), 0)`;
      beat.style.visibility = op <= 0.004 ? 'hidden' : 'visible';

      // Masked title line slide
      beat.querySelectorAll('.ln > i').forEach((lineEl, li) => {
        const lt = clamp((enterT - li * 0.16) / 0.84);
        lineEl.style.transform = `translateY(${((1 - lt) * 115).toFixed(1)}%)`;
        lineEl.style.opacity = lt.toFixed(3);
      });

      // Character-by-character scroll opacity reveal
      const chars = beatCharSets[idx];
      if (chars && chars.length) {
        const charProg = invLerp(s0 + 0.004, e0 - 0.006, p);
        const litCount = Math.floor(charProg * chars.length);
        for (let c = 0; c < chars.length; c++) {
          chars[c].classList.toggle('is-lit', c <= litCount);
        }
      }
    });

    /* F. ACT 2: Arsitektur Aroma — SVG Ruler 0%->100% + 3 Staggered Blocks (0.24 -> 0.418) */
    const workVis = bell(0.236, 0.256, 0.402, 0.420, p);
    setActState(acts.work, workVis, 0, 0.1);

    if (workVis > 0.005) {
      const workT = invLerp(0.248, 0.402, p);
      const travelY = -workT * 1460;
      if (pfRulerIn) {
        pfRulerIn.style.transform = `translate3d(0, ${travelY.toFixed(1)}px, 0) scale(1.03)`;
      }
      const pctInt = Math.round(workT * 100);
      if (pfPct) pfPct.textContent = `${pctInt}%`;
      if (pfPhase) {
        pfPhase.textContent =
          pctInt < 34 ? 'TOP NOTES' : pctInt < 70 ? 'HEART NOTES' : 'BASE NOTES';
      }

      const blockRanges = [
        [0.0, 0.12, 0.28, 0.36],
        [0.32, 0.44, 0.62, 0.70],
        [0.66, 0.78, 0.94, 1.02]
      ];
      pfgBlocks.forEach((blk, idx) => {
        const [a, b, c, d] = blockRanges[idx];
        const bOp = bell(a, b, c, d, workT);
        const inT = smoothstep(a, b, workT);
        const outT = smoothstep(c, d, workT);
        const y = (1 - inT) * 46 - outT * 46;
        blk.style.opacity = bOp.toFixed(3);
        blk.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      });
    }

    /* G. ACT 3: Dualitas — Inverted Bottom-Up Horizon Wipe + #inkf Ink-Soak (0.415 -> 0.618) */
    const finVis = bell(0.412, 0.434, 0.598, 0.620, p);
    setActState(acts.fin, finVis, 0, 0.1);

    if (finVis > 0.005 && fin0 && fin1) {
      const wipeT = smoothstep(0.485, 0.545, p);
      // With `to top` (0% = bottom, 100% = top), cut sweeps from -8% (bottom) -> +108% (top):
      // wipeT = 0 -> fin0 100% visible (daylight ivory), fin1 100% hidden
      // wipeT = 1 -> fin0 100% hidden, fin1 100% visible (nocturnal obsidian)
      const cut = wipeT * 116 - 8;
      const feather = 6;

      if (wipeT <= 0.002) {
        fin0.style.webkitMaskImage = 'none';
        fin0.style.maskImage = 'none';
        fin0.style.opacity = '1';
        fin0.style.visibility = 'visible';

        fin1.style.opacity = '0';
        fin1.style.visibility = 'hidden';
      } else if (wipeT >= 0.998) {
        fin0.style.opacity = '0';
        fin0.style.visibility = 'hidden';

        fin1.style.webkitMaskImage = 'none';
        fin1.style.maskImage = 'none';
        fin1.style.opacity = '1';
        fin1.style.visibility = 'visible';
      } else {
        const maskLight = `linear-gradient(to top, rgba(0,0,0,0) ${(cut - feather).toFixed(1)}%, #000 ${(cut + feather).toFixed(1)}%)`;
        const maskDark = `linear-gradient(to top, #000 ${(cut - feather).toFixed(1)}%, rgba(0,0,0,0) ${(cut + feather).toFixed(1)}%)`;

        fin0.style.webkitMaskImage = maskLight;
        fin0.style.maskImage = maskLight;
        fin0.style.opacity = '1';
        fin0.style.visibility = 'visible';

        fin1.style.webkitMaskImage = maskDark;
        fin1.style.maskImage = maskDark;
        fin1.style.opacity = '1';
        fin1.style.visibility = 'visible';
      }

      // Organic SVG ink-soak peak right at the horizon midpoint (desktop only for 60fps)
      if (inkBlurNode) {
        const soakPeak = !isMobile ? Math.sin(wipeT * Math.PI) * 2.6 : 0;
        inkBlurNode.setAttribute('stdDeviation', soakPeak.toFixed(2));
        fin0.style.filter = soakPeak > 0.08 ? 'url(#inkf)' : '';
        fin1.style.filter = soakPeak > 0.08 ? 'url(#inkf)' : '';
      }
    }

    /* H. ACT 4: Lima Kreasi — Monumental Title + 3D Cylindrical Carousel + Halftone Dissolve */
    const orbitVis = bell(0.614, 0.634, 0.798, 0.824, p);
    setActState(acts.orbit, orbitVis, 0, 0.15);

    if (orbitVis > 0.005) {
      // Monumental ".sign" scales 1.0 -> 0.72 and glides upward
      const signT = smoothstep(0.618, 0.655, p);
      const signExit = smoothstep(0.775, 0.805, p);
      if (orbitSign) {
        const sc = 1 - signT * 0.28;
        const sy = -signT * (isMobile ? 22 : 42);
        const sOp = (1 - signExit * 0.85).toFixed(3);
        orbitSign.style.transform = `translate3d(-50%, ${sy.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
        orbitSign.style.opacity = sOp;
        orbitSign.style.filter = signExit > 0.05 && !isMobile ? `blur(${(signExit * 8).toFixed(1)}px)` : '';
      }

      // 3D Cylindrical Orbital Rotation with Stepped Detent Plateaus (active bottle locks dead-center at Z=0)
      const count = orbitCards.length || 5;
      const orbitT = invLerp(ORBIT_START, ORBIT_END, p);
      const easedIdx = orbitStepCurve(orbitT, count);
      const totalRot = easedIdx * (360 / count);
      const radius = isMobile ? 226 : Math.min(390, window.innerWidth * 0.27);

      let frontIdx = 0;
      let bestCos = -2;

      orbitCards.forEach((card, idx) => {
        const deg = idx * (360 / count) - totalRot;
        const rad = (deg * Math.PI) / 180;
        const cosA = Math.cos(rad);
        const sinA = Math.sin(rad);

        if (cosA > bestCos) {
          bestCos = cosA;
          frontIdx = idx;
        }

        const yWave = sinA * (isMobile ? 5 : 12);
        const scaleCard = 0.80 + ((cosA + 1) * 0.5) * 0.20;
        const cardOp = isMobile
          ? clamp(0.14 + Math.pow((cosA + 1) * 0.5, 1.8) * 0.86, 0.12, 1)
          : clamp(0.18 + ((cosA + 1) * 0.5) * 0.82, 0.15, 1);
        const blurPx = isMobile ? 0 : Math.max(0, (1 - cosA) * 2.1);
        const zIdx = Math.round(50 + cosA * 50);

        card.style.transform =
          `translateZ(${(-radius).toFixed(0)}px) rotateY(${deg.toFixed(2)}deg) translateZ(${radius.toFixed(0)}px) rotateY(${(-deg).toFixed(2)}deg) translateY(${yWave.toFixed(1)}px) scale(${scaleCard.toFixed(3)})`;
        card.style.opacity = cardOp.toFixed(3);
        card.style.zIndex = String(zIdx);
        card.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(1)}px)` : '';
      });

      if (frontIdx !== activeOrbitIdx && signatureFive[frontIdx]) {
        activeOrbitIdx = frontIdx;
        const activeProd = signatureFive[frontIdx];
        orbitCards.forEach((c, idx) => c.classList.toggle('on', idx === frontIdx));
        if (orbitIndexEl) {
          orbitIndexEl.textContent = `${activeProd.number} / 0${count} · ${activeProd.name.toUpperCase()}`;
        }
        if (plates.orbitAura) {
          plates.orbitAura.style.background =
            `radial-gradient(circle at 50% 52%, ${activeProd.auraGlow || 'rgba(210,173,98,0.22)'} 0%, rgba(11, 10, 9, 0.96) 64%)`;
        }
      }

      // Signature 5x5px Halftone Radial-Dot Exit Dissolve (0.785 -> 0.822)
      const dissolveT = smoothstep(0.785, 0.822, p);
      if (orbitStage) {
        if (dissolveT > 0.01) {
          orbitStage.classList.add('is-dissolving');
          orbitStage.style.setProperty('--go', `${((1 - dissolveT) * 100).toFixed(1)}%`);
          orbitStage.style.transform = `translate3d(0, ${(-dissolveT * 36).toFixed(1)}px, 0) scale(${(1 + dissolveT * 0.05).toFixed(3)})`;
          if (!isMobile) orbitStage.style.filter = `blur(${(dissolveT * 7).toFixed(1)}px)`;
        } else {
          orbitStage.classList.remove('is-dissolving');
          orbitStage.style.setProperty('--go', '100%');
          orbitStage.style.transform = '';
          orbitStage.style.filter = '';
        }
      }
      if (orbitControls) {
        orbitControls.style.opacity = (1 - dissolveT).toFixed(3);
      }
    }

    /* I. ACT 5: Konstelasi & Private Concierge Glass Form (0.820 -> 0.942) */
    const cfVis = bell(0.816, 0.840, 0.922, 0.946, p);
    const cfEnter = smoothstep(0.816, 0.842, p);
    const cfExit = smoothstep(0.922, 0.946, p);
    setActState(acts.cf, cfVis, (1 - cfEnter) * 28 - cfExit * 24, 0.35);

    /* J. ACT 6: Framed Apothecary Colophon Footer (0.938 -> 1.000) */
    const ftVis = smoothstep(0.938, 0.966, p);
    setActState(acts.ft, ftVis, (1 - ftVis) * 22, 0.35);
  }

  /* ---- 7. Custom Smooth-Lerped Animation Loop ---- */
  let targetP = 0;
  let currentP = 0;
  let rafId = 0;
  const startTime = performance.now();

  function readScrollTarget() {
    const maxScroll = Math.max(1, stage.offsetHeight - window.innerHeight);
    targetP = clamp(window.scrollY / maxScroll, 0, 1);
  }

  window.addEventListener('scroll', readScrollTarget, { passive: true });
  window.addEventListener('resize', () => {
    readScrollTarget();
    updateScene(currentP);
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointer.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    pointer.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true });

  function tick(now) {
    rafId = requestAnimationFrame(tick);
    if (document.hidden) return;

    readScrollTarget();
    if (reducedMotion.matches) {
      currentP = targetP;
      return;
    }

    const diff = targetP - currentP;
    if (Math.abs(diff) > 0.00004) {
      currentP += diff * 0.115;
    } else {
      currentP = targetP;
    }

    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;

    updateScene(currentP);
    renderCanvas(currentP, (now - startTime) * 0.001);
  }

  /* ---- Boot Architectural Entry ---- */
  readScrollTarget();
  currentP = targetP;
  updateScene(currentP);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      ov.classList.add('go');
    });
  });

  if (!reducedMotion.matches) {
    rafId = requestAnimationFrame(tick);
  }

  reducedMotion.addEventListener?.('change', () => {
    cancelAnimationFrame(rafId);
    if (!reducedMotion.matches) {
      rafId = requestAnimationFrame(tick);
    }
  });
})();
