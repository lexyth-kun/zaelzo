/* The two recovery links and the first scent work without scripts. */
(() => {
  'use strict';
  window.ZAELZO_UI?.mountShell({ transparentHeader: true });
  const products = window.ZAELZO_CATALOG?.getSignatureFive();
  if (!window.ZAELZO_UI || !products || products.length < 2) return;

  const carousel = document.querySelector('.lost-carousel');
  const stage = carousel.querySelector('.lost-digits');
  const previous = carousel.querySelector('.lost-prev');
  const next = carousel.querySelector('.lost-next');
  const link = carousel.querySelector('.lost-product');
  const first = carousel.querySelector('.lost-bottle');
  const slides = products.map((product, i) => {
    const slide = i ? first.cloneNode(true) : first;
    const img = slide.querySelector('img');
    if (i) {
      slide.hidden = true;
      img.fetchPriority = 'low';
      first.parentNode.append(slide);
    }
    img.src = window.ZAELZO_UI.catalogImage(product.cutout);
    return slide;
  });

  function showProduct(index) {
    const current = products[index];
    link.href = '/product/?slug=' + encodeURIComponent(current.slug);
    link.querySelector('span').textContent = current.name;
    carousel.style.setProperty('--aura', current.auraGlow);
  }

  showProduct(0);
  previous.hidden = next.hidden = false;
  window.ZAELZO_UI.bindCarousel({
    root: carousel, stage, previous, next, slides, onChange: showProduct
  });
})();
