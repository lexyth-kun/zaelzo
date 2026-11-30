/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   4-Step Scent Advisor / Scent Finder (/scent-finder/)
   Matched to Indonesian Signature Collection
   ========================================================================== */

(function () {
  const STEPS = [
    {
      step: 1,
      eyebrow: 'Langkah 01 dari 04 · Momen',
      question: 'Kapan Anda paling sering mengenakan parfum ini?',
      options: [
        {
          title: 'Kencan Romantis & Harian Feminin',
          desc: 'Manis lembut, anggun, dan memikat untuk setiap momen spesial.',
          scores: { 'cinta-pertama': 3, 'melati-kedaton': 2, 'cerita-popcorn': 1 }
        },
        {
          title: 'Kantor & Keseharian Rapi',
          desc: 'Bersih, segar, dan meninggalkan kesan profesional berkelas.',
          scores: { 'tepi-pantai': 3, 'melati-kedaton': 2, 'cinta-pertama': 1 }
        },
        {
          title: 'Senja Hangat & Makan Malam',
          desc: 'Manis memikat dan nyaman untuk kencan maupun acara spesial.',
          scores: { 'cerita-popcorn': 3, 'cinta-pertama': 2, 'hutan-hujan-amazon': 1 }
        },
        {
          title: 'Malam Formal & Kolektor',
          desc: 'Dalam, misterius, dan berwibawa hingga larut malam.',
          scores: { 'hutan-hujan-amazon': 3, 'cerita-popcorn': 2 }
        }
      ]
    },
    {
      step: 2,
      eyebrow: 'Langkah 02 dari 04 · Suasana',
      question: 'Suasana mana yang paling mencerminkan karakter Anda?',
      options: [
        {
          title: 'Taman Mawar & Melati Keraton',
          desc: 'Anggun, feminin, romantis dengan sentuhan musk sehalus sutra.',
          scores: { 'cinta-pertama': 3, 'melati-kedaton': 3 }
        },
        {
          title: 'Karamel Hangat & Keemasan',
          desc: 'Gourmand manis-gurih berbalut vanilla hangat yang membuat rindu.',
          scores: { 'cerita-popcorn': 4, 'hutan-hujan-amazon': 1 }
        },
        {
          title: 'Rimba Tropis Selepas Hujan',
          desc: 'Intens, gelap, kayu gaharu tua, lumut basah, dan aroma dupa.',
          scores: { 'hutan-hujan-amazon': 4, 'cerita-popcorn': 1 }
        },
        {
          title: 'Angin Laut & Pesisir Jernih',
          desc: 'Jernih, mineral, udara pantai segar dan percikan lemon pesisir.',
          scores: { 'tepi-pantai': 4, 'melati-kedaton': 1 }
        }
      ]
    },
    {
      step: 3,
      eyebrow: 'Langkah 03 dari 04 · Karakter Aroma',
      question: 'Komposisi bahan baku apa yang paling langsung memikat Anda?',
      options: [
        {
          title: 'Mawar Muda, Peony & Persik Manis',
          desc: 'Bunga feminin yang lembut dan romantis berbalut white musk.',
          scores: { 'cinta-pertama': 4 }
        },
        {
          title: 'Melati Kedaton & Cendana Putih',
          desc: 'Bunga melati murni yang bersih dengan akhiran cendana lembut.',
          scores: { 'melati-kedaton': 4 }
        },
        {
          title: 'Popcorn Karamel & Vanilla Madagaskar',
          desc: 'Gourmand renyah-creamy dengan manis hangat yang elegan.',
          scores: { 'cerita-popcorn': 4 }
        },
        {
          title: 'Gaharu Berasap atau Garam Laut Mineral',
          desc: 'Oud tua yang berwibawa atau kesegaran pesisir yang jernih.',
          scores: { 'hutan-hujan-amazon': 3, 'tepi-pantai': 3 }
        }
      ]
    },
    {
      step: 4,
      eyebrow: 'Langkah 04 dari 04 · Jejak Aroma',
      question: 'Seberapa kuat jejak aroma yang Anda inginkan?',
      options: [
        {
          title: 'Lembut, Feminin & Intim',
          desc: 'Tercium halus saat berdekatan, manis bersih dan menenangkan.',
          scores: { 'cinta-pertama': 3, 'melati-kedaton': 3 }
        },
        {
          title: 'Segar & Bercahaya',
          desc: 'Menyegarkan sekitar dengan aura bersih penuh energi.',
          scores: { 'tepi-pantai': 4, 'melati-kedaton': 1 }
        },
        {
          title: 'Hangat & Memikat',
          desc: 'Menarik perhatian secara lembut namun membekas lama.',
          scores: { 'cerita-popcorn': 3, 'cinta-pertama': 2 }
        },
        {
          title: 'Intens & Berwibawa',
          desc: 'Konsentrasi Extrait tertinggi yang meninggalkan jejak ikonik.',
          scores: { 'hutan-hujan-amazon': 3, 'cerita-popcorn': 2 }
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
      'melati-kedaton': 0,
      'cinta-pertama': 0,
      'cerita-popcorn': 0,
      'hutan-hujan-amazon': 0,
      'tepi-pantai': 0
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
                <span class="eyebrow eyebrow--light" style="font-size:0.64rem;">0${idx + 1}</span>
                <h3>${opt.title}</h3>
                <p>${opt.desc}</p>
              </button>
            `
            )
            .join('')}
        </div>

        ${
          currentStep > 0
            ? `<div><button type="button" class="link-underline" id="finder-restart-btn" style="color:rgba(246,243,238,0.65);">Ulangi Konsultasi</button></div>`
            : ''
        }
      `;

      root.querySelectorAll('[data-opt-idx]').forEach((btn) =>
        btn.addEventListener('click', () => {
          const opt = s.options[Number(btn.dataset.optIdx)];
          Object.entries(opt.scores).forEach(([slug, pts]) => {
            totals[slug] = (totals[slug] || 0) + pts;
          });
          currentStep += 1;
          if (currentStep < STEPS.length) {
            renderStep();
          } else {
            renderResult();
          }
        })
      );

      document
        .getElementById('finder-restart-btn')
        ?.addEventListener('click', resetFinder);
    }

    function renderResult() {
      const ranked = Object.entries(totals).sort((a, b) => b[1] - a[1]);
      const primarySlug = ranked[0][0];
      const primary = window.ZAELZO_CATALOG.getBySlug(primarySlug);
      const pair = window.ZAELZO_CATALOG.getBySlug(primary.pairWith);
      const pVar = window.ZAELZO_CATALOG.getDefaultVariant(primary);
      const pairVar = window.ZAELZO_CATALOG.getDefaultVariant(pair);

      window.ZAELZO_STORE.saveScentProfile({
        primarySlug: primary.slug,
        pairSlug: pair.slug,
        completedAt: new Date().toISOString()
      });

      root.innerHTML = `
        <div style="text-align:center;">
          <span class="eyebrow">Rekomendasi Khusus Untuk Anda · Scent Advisor</span>
          <h1 class="display-serif" style="font-size:clamp(2.2rem,5vw,3.6rem);margin-top:0.5rem;">Aroma Khas Pilihan Anda</h1>
        </div>

        <div class="finder-result-grid">
          <div style="text-align:center;">
            <img src="${primary.cutout}" alt="${primary.name}" style="max-height:360px;margin-inline:auto;filter:drop-shadow(0 24px 36px rgba(0,0,0,0.65));" />
          </div>
          <div style="display:flex;flex-direction:column;gap:0.95rem;">
            <span class="eyebrow">${primary.archetype} · ${primary.concentration}</span>
            <h2 class="display-serif" style="font-size:clamp(2rem,4vw,3rem);line-height:1;">${primary.name}</h2>
            <p style="color:rgba(246,243,238,0.78);line-height:1.7;">${primary.story}</p>
            <div style="padding-block:0.85rem;border-block:1px solid rgba(246,243,238,0.14);font-size:0.84rem;display:grid;gap:0.35rem;">
              <div><span style="color:var(--bronze-light);text-transform:uppercase;letter-spacing:0.16em;font-size:0.68rem;">Top:</span> ${primary.notes.top.join(' · ')}</div>
              <div><span style="color:var(--bronze-light);text-transform:uppercase;letter-spacing:0.16em;font-size:0.68rem;">Heart:</span> ${primary.notes.heart.join(' · ')}</div>
              <div><span style="color:var(--bronze-light);text-transform:uppercase;letter-spacing:0.16em;font-size:0.68rem;">Base:</span> ${primary.notes.base.join(' · ')}</div>
            </div>
            <div style="font-size:0.84rem;color:rgba(246,243,238,0.72);">
              Pasangan Layering Terbaik: <strong style="color:var(--bronze-light);">${pair.name}</strong> (${pair.scentFamily})
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:0.4rem;">
              <button type="button" class="btn btn-light" id="finder-add-primary"><span>Tambah ${primary.name} (${pVar.size}) — ${window.ZAELZO_CATALOG.formatIDRHTML(pVar.price)}</span></button>
              <button type="button" class="btn btn-bronze" id="finder-add-duo">Tambah Duo Layering</button>
              <a href="/product/?slug=${primary.slug}" class="btn btn-outline-light">Lihat Detail</a>
            </div>
            <button type="button" class="link-underline" id="finder-retake-btn" style="align-self:flex-start;color:rgba(246,243,238,0.65);margin-top:0.5rem;">Ulangi Konsultasi</button>
          </div>
        </div>
      `;

      document
        .getElementById('finder-add-primary')
        ?.addEventListener('click', () => {
          window.ZAELZO_STORE.addToCart(primary.id, pVar.size, 1);
          window.ZAELZO_UI.openCartDrawer();
        });
      document
        .getElementById('finder-add-duo')
        ?.addEventListener('click', () => {
          window.ZAELZO_STORE.addToCart(primary.id, pVar.size, 1);
          window.ZAELZO_STORE.addToCart(pair.id, pairVar.size, 1);
          window.ZAELZO_UI.openCartDrawer();
          window.ZAELZO_UI.toast(`${primary.name} + ${pair.name} ditambahkan ke Bag.`);
        });
      document
        .getElementById('finder-retake-btn')
        ?.addEventListener('click', resetFinder);
    }

    function resetFinder() {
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
