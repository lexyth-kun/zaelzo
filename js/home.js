/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Landing Page Interactions: Preloader, GSAP Scroll-Driven Bottle Choreography,
   Campaign Film Lightbox, Pick Your Scent Tabs & Discovery Bundle Builder
   ========================================================================== */

(function () {
  function initHome() {
    window.ZAELZO_UI.mountShell({ transparentHeader: true });

    /* ---- Fast, Refined Preloader Dismissal ---- */
    const preloader = document.getElementById('zaelzo-preloader');
    if (preloader) {
      let seen = false;
      try {
        seen = sessionStorage.getItem('zaelzo_intro_seen') === '1';
        sessionStorage.setItem('zaelzo_intro_seen', '1');
      } catch (_) {}
      if (seen) {
        preloader.classList.add('is-done');
      } else {
        setTimeout(() => preloader.classList.add('is-done'), 280);
      }
    }

    const signatureFive = window.ZAELZO_CATALOG.getSignatureFive();
    renderScrollStory(signatureFive);
    initScrollDrivenChoreography(signatureFive);
    initFilmShowcase();
    initScentExplorer();
    initBundleBuilder(signatureFive);
    initGSAPReveals();
  }

  /* ========================================================================
     1. SCROLL-DRIVEN 5-BOTTLE CHOREOGRAPHY (Gucci The Wishes + Velixir style)
     ======================================================================== */
  let activeStoryIndex = 0;
  let scrollTriggerInstance = null;

  function renderScrollStory(items) {
    const titleStack = document.getElementById('story-title-stack');
    const bottleStage = document.getElementById('story-bottle-stage');
    const stepper = document.getElementById('story-stepper-nav');
    if (!titleStack || !bottleStage || !stepper) return;

    titleStack.innerHTML = items
      .map(
        (p, idx) => `
        <div class="story-slide-copy ${idx === 0 ? 'is-active' : ''}" data-story-copy="${idx}">
          <p class="story-archetype">${p.archetype} · ${p.concentration}</p>
          <h2 class="story-name">${p.name}</h2>
          <p class="story-tagline">${p.tagline}</p>
        </div>
      `
      )
      .join('');

    bottleStage.innerHTML = `
      <div class="bottle-pedestal-ring" aria-hidden="true"></div>
      ${items
        .map(
          (p, idx) => `
          <div class="story-bottle-item ${idx === 0 ? 'is-active' : ''}" data-story-bottle="${idx}">
            <img src="${p.cutout}" alt="${p.name} Extrait de Parfum bottle" />
          </div>
        `
        )
        .join('')}
    `;

    stepper.innerHTML = items
      .map(
        (p, idx) => `
        <button type="button" class="story-step-btn ${idx === 0 ? 'is-active' : ''}" data-story-step="${idx}">
          <span class="story-step-num">${p.number}</span>
          <span class="story-step-name">${p.name}</span>
        </button>
      `
      )
      .join('');

    updateStoryRightColumn(items[0]);

    stepper.querySelectorAll('[data-story-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.storyStep);
        setActiveStorySlide(idx, items);
        if (scrollTriggerInstance) {
          const st = scrollTriggerInstance;
          const targetY =
            st.start + (st.end - st.start) * ((idx + 0.15) / items.length);
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
      });
    });
  }

  function updateStoryRightColumn(product) {
    const notesBox = document.getElementById('story-notes-box');
    const ctaRow = document.getElementById('story-cta-row');
    const defVar = window.ZAELZO_CATALOG.getDefaultVariant(product);
    if (notesBox) {
      notesBox.innerHTML = `
        <div class="story-note-row">
          <span class="story-note-tier">Top Notes</span>
          <span class="story-note-list">${product.notes.top.join(' · ')}</span>
        </div>
        <div class="story-note-row">
          <span class="story-note-tier">Heart Notes</span>
          <span class="story-note-list">${product.notes.heart.join(' · ')}</span>
        </div>
        <div class="story-note-row">
          <span class="story-note-tier">Base Notes</span>
          <span class="story-note-list">${product.notes.base.join(' · ')}</span>
        </div>
      `;
    }
    if (ctaRow) {
      ctaRow.innerHTML = `
        <a href="/product/?slug=${product.slug}" class="btn btn-light btn-sm">Lihat Detail</a>
        <button type="button" class="btn btn-outline-light btn-sm" id="story-quick-add-btn">
          <span>Add ${defVar.size} · ${window.ZAELZO_CATALOG.formatIDRHTML(defVar.price)}</span>
        </button>
      `;
      document
        .getElementById('story-quick-add-btn')
        ?.addEventListener('click', () => {
          window.ZAELZO_STORE.addToCart(product.id, defVar.size, 1);
          window.ZAELZO_UI.openCartDrawer();
          window.ZAELZO_UI.toast(`${product.name} (${defVar.size}) ditambahkan ke Bag.`);
        });
    }
  }

  function setActiveStorySlide(idx, items) {
    if (idx === activeStoryIndex && document.querySelector('.story-bottle-item.is-active')) {
      return;
    }
    activeStoryIndex = idx;
    const product = items[idx];

    document.querySelectorAll('[data-story-copy]').forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.storyCopy) === idx);
    });
    document.querySelectorAll('[data-story-bottle]').forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.storyBottle) === idx);
    });
    document.querySelectorAll('[data-story-step]').forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.storyStep) === idx);
    });

    const counterNum = document.getElementById('story-counter-num');
    const progressFill = document.getElementById('story-progress-fill');
    const aura = document.getElementById('scroll-aura-backdrop');
    if (counterNum) counterNum.textContent = `${product.number} / 0${items.length}`;
    if (progressFill && !scrollTriggerInstance) {
      progressFill.style.width = `${((idx + 1) / items.length) * 100}%`;
    }
    if (aura) {
      aura.style.background = `radial-gradient(circle at 50% 48%, ${product.auraGlow} 0%, rgba(11, 10, 9, 0.98) 65%)`;
    }

    updateStoryRightColumn(product);
  }

  function initScrollDrivenChoreography(items) {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
      return;
    }
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    /* Subtle Hero Parallax */
    const heroImg = document.querySelector('.hero-bg-media img');
    if (heroImg) {
      gsap.to(heroImg, {
        yPercent: 14,
        scale: 1.13,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }

    /* Unified Desktop & Mobile Pinned Scroll-Driven Stage (Gucci The Wishes + Velixir style) */
    const mm = gsap.matchMedia();
    const bindPinnedStage = (scrollMultiplier, scrubSmooth) => {
      const pinEl = document.getElementById('scroll-story-pin');
      if (!pinEl) return;

      const progressFill = document.getElementById('story-progress-fill');
      const pedestalRing = pinEl.querySelector('.bottle-pedestal-ring');

      scrollTriggerInstance = ScrollTrigger.create({
        trigger: '#scroll-story-section',
        pin: pinEl,
        pinSpacing: true,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * scrollMultiplier)}`,
        scrub: scrubSmooth,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const rawIdx = Math.min(
            items.length - 1,
            Math.floor(self.progress * items.length)
          );
          if (rawIdx !== activeStoryIndex) {
            setActiveStorySlide(rawIdx, items);
          }
          if (progressFill) {
            const pct = Math.max(8, Math.min(100, self.progress * 100));
            progressFill.style.width = `${pct.toFixed(1)}%`;
          }
          if (pedestalRing) {
            pedestalRing.style.transform = `rotate(${(self.progress * 160).toFixed(1)}deg)`;
          }
          // Smooth continuous 3D float, tilt, and gentle breathing scale inside each bottle chapter
          const localProgress = (self.progress * items.length) % 1;
          const activeImg = document.querySelector(
            '.story-bottle-item.is-active img'
          );
          if (activeImg) {
            const yShift = (localProgress - 0.5) * -16;
            const rot = (localProgress - 0.5) * 3.2;
            const breathe = 1 + Math.sin(localProgress * Math.PI) * 0.04;
            activeImg.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0) scale(${breathe.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;
          }
        }
      });

      return () => {
        if (scrollTriggerInstance) {
          scrollTriggerInstance.kill();
          scrollTriggerInstance = null;
        }
      };
    };

    mm.add('(min-width: 1024px)', () => bindPinnedStage(3.2, 0.7));
    mm.add('(max-width: 1023px)', () => bindPinnedStage(2.6, 0.5));
  }

  /* ========================================================================
     2. CAMPAIGN FILM SHOWCASE & LIGHTBOX (Video Placeholder Ready)
     ======================================================================== */
  function initFilmShowcase() {
    const videoEl = document.getElementById('campaign-video');
    const toggleBtn = document.getElementById('film-play-toggle');
    const muteBtn = document.getElementById('film-mute-toggle');
    const openLightboxBtn = document.getElementById('open-film-lightbox');
    const lightbox = document.getElementById('film-lightbox');
    const closeLightboxBtn = document.getElementById('close-film-lightbox');

    let hasVideoSource = false;
    function activateVideo() {
      hasVideoSource = true;
      if (videoEl) videoEl.style.opacity = '1';
    }
    if (videoEl) {
      if (videoEl.readyState >= 2) {
        activateVideo();
      } else {
        videoEl.addEventListener('loadeddata', activateVideo);
        videoEl.addEventListener('canplay', activateVideo);
        videoEl.addEventListener('playing', activateVideo);
      }
      videoEl.play().catch(() => {});
      videoEl.addEventListener('error', () => {
        hasVideoSource = false;
        videoEl.style.display = 'none';
      });
    }
    const lightboxVideo = lightbox?.querySelector('video');
    if (lightboxVideo) {
      if (lightboxVideo.readyState >= 2) lightboxVideo.style.opacity = '1';
      lightboxVideo.addEventListener('loadeddata', () => {
        lightboxVideo.style.opacity = '1';
      });
      lightboxVideo.addEventListener('canplay', () => {
        lightboxVideo.style.opacity = '1';
      });
      lightboxVideo.addEventListener('playing', () => {
        lightboxVideo.style.opacity = '1';
      });
    }

    let isPaused = false;
    toggleBtn?.addEventListener('click', () => {
      const posterImg = document.querySelector('.film-poster-motion img');
      if (hasVideoSource && videoEl) {
        if (videoEl.paused) {
          videoEl.play();
          toggleBtn.textContent = 'Pause';
        } else {
          videoEl.pause();
          toggleBtn.textContent = 'Play';
        }
      } else if (posterImg) {
        isPaused = !isPaused;
        posterImg.style.animationPlayState = isPaused ? 'paused' : 'running';
        toggleBtn.textContent = isPaused ? 'Play' : 'Pause';
      }
    });

    muteBtn?.addEventListener('click', () => {
      if (hasVideoSource && videoEl) {
        videoEl.muted = !videoEl.muted;
        muteBtn.textContent = videoEl.muted ? 'Unmute' : 'Mute';
      } else {
        window.ZAELZO_UI.toast('Audio film aktif otomatis saat video kampanye Anda ditambahkan.');
      }
    });

    openLightboxBtn?.addEventListener('click', () => {
      if (!lightbox) return;
      lightbox.classList.add('is-open');
      document.body.classList.add('no-scroll');
    });

    function closeFilmModal() {
      lightbox?.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
    }

    closeLightboxBtn?.addEventListener('click', closeFilmModal);
    lightbox?.addEventListener('click', (e) => {
      if (e.target === lightbox) closeFilmModal();
    });
  }

  /* ========================================================================
     3. PICK YOUR SCENT EXPLORER + MARKETPLACE SHOWCASE
     ======================================================================== */
  function initScentExplorer() {
    const tabsWrap = document.getElementById('scent-family-tabs');
    const grid = document.getElementById('home-marketplace-grid');
    if (!tabsWrap || !grid) return;

    function renderGrid(filterKey) {
      let list = window.ZAELZO_CATALOG.PRODUCTS;
      if (filterKey !== 'All') {
        if (['For Her', 'For Him', 'Unisex'].includes(filterKey)) {
          list = list.filter((p) => p.gender === filterKey);
        } else if (filterKey === 'Bundles') {
          list = list.filter((p) => p.category === 'Discovery & Bundles');
        } else {
          list = list.filter(
            (p) =>
              p.scentFamily.toLowerCase().includes(filterKey.toLowerCase()) ||
              p.characters.some((c) => c.toLowerCase() === filterKey.toLowerCase())
          );
        }
      }

      grid.innerHTML = list.map(window.ZAELZO_UI.createProductCardHTML).join('');
      window.ZAELZO_UI.bindProductCards(grid);
    }

    tabsWrap.querySelectorAll('[data-family-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        tabsWrap
          .querySelectorAll('[data-family-filter]')
          .forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        renderGrid(btn.dataset.familyFilter);
      });
    });

    renderGrid('All');
  }

  /* ========================================================================
     4. INTERACTIVE DISCOVERY & TRIO BUNDLE BUILDER
     ======================================================================== */
  function initBundleBuilder(signatureFive) {
    const picker = document.getElementById('bundle-picker-list');
    const slotsEl = document.getElementById('bundle-slots');
    const addBundleBtn = document.getElementById('bundle-add-btn');
    const priceLabel = document.getElementById('bundle-price-label');
    if (!picker || !slotsEl || !addBundleBtn) return;

    const selectedIds = [signatureFive[0].id, signatureFive[1].id];

    function render() {
      picker.innerHTML = signatureFive
        .map((p) => {
          const picked = selectedIds.includes(p.id);
          return `
            <button type="button" class="bundle-bottle-choice ${picked ? 'is-picked' : ''}" data-pick-id="${p.id}">
              <img src="${p.image}" alt="${p.name}" />
              <span>${p.name}</span>
            </button>
          `;
        })
        .join('');

      picker.querySelectorAll('[data-pick-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.pickId;
          const idx = selectedIds.indexOf(id);
          if (idx > -1) {
            selectedIds.splice(idx, 1);
          } else {
            if (selectedIds.length >= 3) {
              selectedIds.shift();
            }
            selectedIds.push(id);
          }
          render();
        });
      });

      const slots = [0, 1, 2].map((i) => {
        const prod = selectedIds[i]
          ? window.ZAELZO_CATALOG.getById(selectedIds[i])
          : null;
        return `<span class="bundle-slot-pill ${prod ? 'is-filled' : ''}">${
          prod ? `${i + 1}. ${prod.name}` : `Slot ${i + 1}`
        }</span>`;
      });
      slotsEl.innerHTML = slots.join('');

      const ready = selectedIds.length === 3;
      addBundleBtn.disabled = !ready;
      addBundleBtn.style.opacity = ready ? '1' : '0.55';
      if (priceLabel) {
        if (ready) {
          const raw = selectedIds.reduce((sum, id) => {
            const p = window.ZAELZO_CATALOG.getById(id);
            const v50 = p.variants.find((v) => v.size === '50ML') || p.variants[0];
            return sum + v50.price;
          }, 0);
          const discounted = Math.round(raw * 0.85);
          priceLabel.innerHTML = `<strong>${window.ZAELZO_CATALOG.formatIDR(discounted)}</strong> <span class="price-compare">${window.ZAELZO_CATALOG.formatIDR(raw)}</span>`;
        } else {
          priceLabel.innerHTML = `<span style="color:var(--ink-muted);font-size:0.84rem;">Pilih ${3 - selectedIds.length} aroma lagi untuk diskon 15%</span>`;
        }
      }
    }

    addBundleBtn.addEventListener('click', () => {
      if (selectedIds.length < 3) return;
      selectedIds.forEach((id) => window.ZAELZO_STORE.addToCart(id, '50ML', 1));
      window.ZAELZO_STORE.applyPromo('ZAELZO15');
      window.ZAELZO_UI.openCartDrawer();
      window.ZAELZO_UI.toast('Custom 3×50ML Trio ditambahkan dengan diskon 15% (ZAELZO15).');
    });

    render();
  }

  /* ========================================================================
     5. SUBTLE GSAP SECTION REVEALS
     ======================================================================== */
  function initGSAPReveals() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
      return;
    }
    const gsap = window.gsap;
    gsap.utils.toArray('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 28,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHome);
  } else {
    initHome();
  }
})();
