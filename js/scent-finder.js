/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   4-Step Olfactory Concierge / Scent Finder (/scent-finder/)
   Inspired by DG Velvet Collection Experience & SAFF & Co. Persona Finder
   ========================================================================== */

(function () {
  const STEPS = [
    {
      step: 1,
      eyebrow: 'Step 01 of 04 · Setting',
      question: 'Kapan Anda paling sering mengenakan parfum ini?',
      options: [
        {
          title: 'Sunlit Morning & Leisure',
          desc: 'Cerah, lapang, untuk aktivitas siang dan akhir pekan.',
          scores: { 'lumiere-dor': 3, 'azurea-mare': 2, 'rosea-velours': 1 }
        },
        {
          title: 'Boardroom & Daily Presence',
          desc: 'Bersih, rapi, meninggalkan kesan profesional berkelas.',
          scores: { 'azurea-mare': 3, 'rosea-velours': 2, 'lumiere-dor': 2 }
        },
        {
          title: 'Golden Hour & Fine Dining',
          desc: 'Hangat, memikat, untuk makan malam dan acara spesial.',
          scores: { 'solaris-ambre': 3, 'rosea-velours': 2, 'nocturne-oud': 1 }
        },
        {
          title: 'After-Hours & Black Tie',
          desc: 'Dalam, misterius, dan tak terlupakan hingga larut malam.',
          scores: { 'nocturne-oud': 3, 'solaris-ambre': 2 }
        }
      ]
    },
    {
      step: 2,
      eyebrow: 'Step 02 of 04 · Atmosphere',
      question: 'Suasana visual mana yang paling mencerminkan karakter Anda?',
      options: [
        {
          title: 'Velvet Rose Silk',
          desc: 'Lembut, romantis, elegan dengan sentuhan kulit hangat.',
          scores: { 'rosea-velours': 4, 'solaris-ambre': 1 }
        },
        {
          title: 'Molten Gold & Warm Amber',
          desc: 'Mewah, berwibawa, berbalut rempah emas dan vanilla.',
          scores: { 'solaris-ambre': 4, 'nocturne-oud': 2 }
        },
        {
          title: 'Obsidian Stone & Smoke',
          desc: 'Intens, gelap, kayu gaharu tua, kulit suede, dan dupa.',
          scores: { 'nocturne-oud': 4, 'solaris-ambre': 1 }
        },
        {
          title: 'Mediterranean Sea & Citrus',
          desc: 'Jernih, mineral, udara pesisir dan sinar matahari pagi.',
          scores: { 'azurea-mare': 3, 'lumiere-dor': 3 }
        }
      ]
    },
    {
      step: 3,
      eyebrow: 'Step 03 of 04 · Olfactory Note',
      question: 'Bahan baku wewangian apa yang paling langsung memikat Anda?',
      options: [
        {
          title: 'Damask Rose & Cashmere Musk',
          desc: 'Bunga mawar beludru dengan akhiran powdery yang lembut.',
          scores: { 'rosea-velours': 4 }
        },
        {
          title: 'Saffron, Labdanum & Vanilla',
          desc: 'Resin amber manis-hangat dengan kompleksitas rempah.',
          scores: { 'solaris-ambre': 4 }
        },
        {
          title: 'Indonesian Agarwood & Cognac',
          desc: 'Oud berumur panjang, lada hitam, dan karakter smoky.',
          scores: { 'nocturne-oud': 4 }
        },
        {
          title: 'Yuzu, Amalfi Lemon & Sea Salt',
          desc: 'Percikan citrus segar, teh hijau, dan kayu cemara.',
          scores: { 'lumiere-dor': 3, 'azurea-mare': 3 }
        }
      ]
    },
    {
      step: 4,
      eyebrow: 'Step 04 of 04 · Sillage',
      question: 'Seberapa kuat jejak aroma (*sillage*) yang Anda inginkan?',
      options: [
        {
          title: 'Intimate & Refined',
          desc: 'Tercium lembut saat berdekatan, bersih dan tidak mengganggu.',
          scores: { 'rosea-velours': 2, 'lumiere-dor': 2, 'azurea-mare': 2 }
        },
        {
          title: 'Crisp & Radiant',
          desc: 'Menyegarkan seisi ruangan dengan aura bersih penuh energi.',
          scores: { 'azurea-mare': 3, 'lumiere-dor': 3 }
        },
        {
          title: 'Magnetic & Warm',
          desc: 'Menarik perhatian secara halus namun membekas lama.',
          scores: { 'solaris-ambre': 3, 'rosea-velours': 1 }
        },
        {
          title: 'Commanding Statement',
          desc: 'Intensitas Extrait tertinggi yang meninggalkan jejak ikonik.',
          scores: { 'nocturne-oud': 3, 'solaris-ambre': 2 }
        }
      ]
    }
  ];

  function initFinder() {
    window.ZAELZO_UI.mountShell({ transparentHeader: false });
    const root = document.getElementById('finder-card-root');
    if (!root) return;

    let currentStep = 0;
    const totals = {
      'rosea-velours': 0,
      'solaris-ambre': 0,
      'nocturne-oud': 0,
      'azurea-mare': 0,
      'lumiere-dor': 0
    };

    function renderStep() {
      const s = STEPS[currentStep];
      const pct = ((currentStep + 1) / STEPS.length) * 100;
      root.innerHTML = `
        <div>
          <span class="eyebrow">${s.eyebrow}</span>
          <h1 class="display-serif" style="font-size:clamp(2rem,4.5vw,3.4rem);margin-top:0.6rem;">${s.question}</h1>
        </div>

        <div class="finder-progress-bar">
          <div class="finder-progress-fill" style="width:${pct}%"></div>
        </div>

        <div class="finder-options-grid">
          ${s.options
            .map(
              (opt, idx) => `
              <button type="button" class="finder-option-card" data-opt-idx="${idx}">
                <span class="eyebrow" style="font-size:0.62rem;">Option 0${idx + 1}</span>
                <h3>${opt.title}</h3>
                <p>${opt.desc}</p>
              </button>
            `
            )
            .join('')}
        </div>

        ${
          currentStep > 0
            ? `<div><button type="button" class="link-underline" id="finder-restart-btn" style="color:rgba(246,243,238,0.65);">Restart Consultation</button></div>`
            : ''
        }
      `;

      root.querySelectorAll('[data-opt-idx]').forEach((btn) =>
        btn.addEventListener('click', () => {
          const opt = s.options[Number(btn.dataset.optIdx)];
          Object.entries(opt.scores).forEach(([slug, val]) => {
            totals[slug] = (totals[slug] || 0) + val;
          });
          if (currentStep < STEPS.length - 1) {
            currentStep += 1;
            renderStep();
          } else {
            renderResult();
          }
        })
      );

      document.getElementById('finder-restart-btn')?.addEventListener('click', restart);
    }

    function renderResult() {
      const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
      const primary = window.ZAELZO_CATALOG.getBySlug(sorted[0][0]);
      const pair = window.ZAELZO_CATALOG.getBySlug(primary.pairWith || sorted[1][0]);
      const pVar = window.ZAELZO_CATALOG.getDefaultVariant(primary);
      const pairVar = window.ZAELZO_CATALOG.getDefaultVariant(pair);

      window.ZAELZO_STORE.saveScentProfile({
        primarySlug: primary.slug,
        pairSlug: pair.slug,
        savedAt: new Date().toISOString()
      });

      root.innerHTML = `
        <div>
          <span class="eyebrow">Your Olfactory Signature</span>
          <h1 class="display-serif" style="font-size:clamp(2.2rem,4.5vw,3.5rem);margin-top:0.5rem;">Kurasi Pribadi untuk Anda</h1>
        </div>

        <div class="finder-result-grid">
          <div style="display:flex;align-items:center;justify-content:center;padding:1.5rem;background:radial-gradient(circle, ${primary.auraGlow} 0%, transparent 72%);">
            <img src="${primary.cutout}" alt="${primary.name}" style="max-height:360px;filter:drop-shadow(0 28px 36px rgba(0,0,0,0.75));" />
          </div>
          <div style="display:flex;flex-direction:column;gap:1rem;">
            <span class="eyebrow">${primary.archetype} · ${primary.concentration}</span>
            <h2 class="display-serif" style="font-size:clamp(2.2rem,4vw,3.1rem);line-height:1.05;">${primary.name}</h2>
            <p style="color:rgba(246,243,238,0.76);line-height:1.75;">${primary.story}</p>
            <div style="padding-block:0.9rem;border-top:1px solid var(--noir-border);border-bottom:1px solid var(--noir-border);font-size:0.84rem;display:grid;gap:0.35rem;">
              <div><span style="color:var(--bronze-light);">Top:</span> ${primary.notes.top.join(', ')}</div>
              <div><span style="color:var(--bronze-light);">Heart:</span> ${primary.notes.heart.join(', ')}</div>
              <div><span style="color:var(--bronze-light);">Base:</span> ${primary.notes.base.join(', ')}</div>
            </div>
            <div style="font-size:0.86rem;color:rgba(246,243,238,0.76);">
              <strong>Recommended Layering Partner:</strong> ${pair.name} (${pair.scentFamily})
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:0.4rem;">
              <button type="button" class="btn btn-light" id="finder-add-primary">Add ${primary.name} (${pVar.size}) — ${window.ZAELZO_CATALOG.formatIDR(pVar.price)}</button>
              <button type="button" class="btn btn-bronze" id="finder-add-duo">Add Layering Duo</button>
              <a href="/product/?slug=${primary.slug}" class="btn btn-outline-light">View Details</a>
            </div>
            <button type="button" class="link-underline" id="finder-retake-btn" style="align-self:flex-start;color:rgba(246,243,238,0.65);margin-top:0.5rem;">Ulangi Konsultasi</button>
          </div>
        </div>
      `;

      document.getElementById('finder-add-primary')?.addEventListener('click', () => {
        window.ZAELZO_STORE.addToCart(primary.id, pVar.size, 1);
        window.ZAELZO_UI.openCartDrawer();
        window.ZAELZO_UI.toast(`${primary.name} (${pVar.size}) ditambahkan ke Bag.`);
      });

      document.getElementById('finder-add-duo')?.addEventListener('click', () => {
        window.ZAELZO_STORE.addToCart(primary.id, pVar.size, 1);
        window.ZAELZO_STORE.addToCart(pair.id, pairVar.size, 1);
        window.ZAELZO_UI.openCartDrawer();
        window.ZAELZO_UI.toast(`Layering Duo (${primary.name} + ${pair.name}) ditambahkan ke Bag.`);
      });

      document.getElementById('finder-retake-btn')?.addEventListener('click', restart);
    }

    function restart() {
      currentStep = 0;
      Object.keys(totals).forEach((k) => (totals[k] = 0));
      renderStep();
    }

    renderStep();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFinder);
  } else {
    initFinder();
  }
})();
