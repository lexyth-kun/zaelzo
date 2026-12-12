/* ZAELZO · shared motion for the campaign and error page.
   All content starts visible. Load gsap and ScrollTrigger before this file. */
(() => {
  'use strict';

  const { gsap, ScrollTrigger } = window;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const wipes = new Map();
  let context, refreshFrame, resolveReady;
  let started = false;
  let firstVisit = true;
  const ready = new Promise(resolve => { resolveReady = resolve; });

  // Panels live inside the hero. They never capture input or cover the header.
  function openCurtain(hero) {
    if (!hero || window.scrollY > 20 || location.hash) return;
    const curtain = document.createElement('div');
    curtain.setAttribute('aria-hidden', 'true');
    curtain.style.cssText = 'position:absolute;inset:0;display:flex;overflow:hidden;pointer-events:none;z-index:10';
    for (let i = 0; i < 2; i++) {
      const panel = document.createElement('span');
      panel.style.cssText = 'flex:1;background:var(--intro-color,var(--noir,#090807))';
      curtain.append(panel);
    }
    hero.append(curtain);
    gsap.to(curtain.children, {
      xPercent: i => i ? 101 : -101,
      duration: 0.9,
      ease: 'power3.inOut',
      onComplete: () => curtain.remove(),
      onInterrupt: () => curtain.remove()
    });
    return () => curtain.remove();
  }

  // Use separate layers for pointer and scroll transforms. Depth is in pixels.
  function bindScene(scene) {
    const follow = { duration: 0.78, ease: 'power3.out' };
    const layers = Array.from(scene.querySelectorAll('[data-depth]'), element => ({
      depth: Number(element.dataset.depth) || 0,
      x: gsap.quickTo(element, 'x', follow),
      y: gsap.quickTo(element, 'y', follow)
    }));
    let frame;
    function position(x, y) {
      for (const layer of layers) {
        layer.x(x * layer.depth);
        layer.y(y * layer.depth);
      }
    }
    function move({ pointerType, clientX, clientY }) {
      if (pointerType === 'touch' || !mouse.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = scene.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        position(2 * (clientX - rect.left) / rect.width - 1,
                 2 * (clientY - rect.top) / rect.height - 1);
      });
    }
    function reset() {
      cancelAnimationFrame(frame);
      position(0, 0);
    }
    scene.addEventListener('pointermove', move, { passive: true });
    scene.addEventListener('pointerleave', reset);
    scene.addEventListener('pointercancel', reset);
    return () => {
      cancelAnimationFrame(frame);
      scene.removeEventListener('pointermove', move);
      scene.removeEventListener('pointerleave', reset);
      scene.removeEventListener('pointercancel', reset);
    };
  }

  function bindScroll() {
    document.querySelectorAll('[data-reveal], [data-curtain]').forEach(element => {
      if (!element.getClientRects().length || element.getBoundingClientRect().bottom <= 0) return;
      const curtain = element.hasAttribute('data-curtain');
      const start = curtain ? { clipPath: 'inset(0% 50% 0% 50%)' } : { opacity: 0, y: 22 };
      const end = curtain ? { clipPath: 'inset(0% 0% 0% 0%)' } : { opacity: 1, y: 0 };
      gsap.fromTo(element, start, {
        ...end,
        duration: curtain ? 1.15 : 0.85,
        ease: curtain ? 'power3.inOut' : 'power3.out',
        clearProps: curtain ? 'clipPath' : 'opacity,transform',
        scrollTrigger: { trigger: element, start: 'top 98%', once: true }
      });
    });

    // The image must overscan its clipping parent by half the travel on each side.
    // A persistent scene is measurable even when an individual slide is hidden.
    document.querySelectorAll('[data-parallax]').forEach(element => {
      const half = (Number(element.dataset.parallax) || 8) / 2;
      gsap.fromTo(element, { yPercent: -half }, {
        yPercent: half,
        ease: 'none',
        scrollTrigger: {
          trigger: element.closest('[data-scene]') || element.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.5
        }
      });
    });
  }

  // Slides are stacked siblings. Finish the last wipe before changing direction.
  // Only the incoming slide is interactive, even while both are visible.
  function swap(from, to, direction = 1) {
    if (!to) return Promise.resolve();
    const group = to.parentElement;
    wipes.get(group)?.progress(1);
    to.hidden = false;
    to.inert = false;
    to.removeAttribute('aria-hidden');
    if (!from || from === to || from.hidden) return Promise.resolve();
    from.inert = true;
    from.setAttribute('aria-hidden', 'true');
    if (!started || !gsap || preference.matches) {
      from.hidden = true;
      return Promise.resolve();
    }
    const { zIndex, clipPath } = to.style;
    to.style.zIndex = '2';
    return new Promise(resolve => {
      function finish() {
        from.hidden = true;
        to.style.clipPath = clipPath;
        to.style.zIndex = zIndex;
        wipes.delete(group);
        resolve();
      }
      const edge = direction < 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)';
      wipes.set(group, gsap.fromTo(to, { clipPath: edge }, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.85, ease: 'power3.inOut',
        onComplete: finish, onInterrupt: finish
      }));
    });
  }

  function refresh() {
    if (!context || !ScrollTrigger) return;
    cancelAnimationFrame(refreshFrame);
    refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
  }

  function clear() {
    cancelAnimationFrame(refreshFrame);
    wipes.forEach(wipe => wipe.progress(1));
    context?.revert();
    context = null;
  }

  function sync() {
    clear();
    if (!gsap || preference.matches) return;
    context = gsap.context(() => {
      const cleanups = Array.from(document.querySelectorAll('[data-scene]'), bindScene);
      if (firstVisit) cleanups.push(openCurtain(document.querySelector('[data-intro]')));
      if (ScrollTrigger) bindScroll();
      return () => cleanups.forEach(cleanup => cleanup?.());
    });
    refresh();
  }

  function init() {
    if (started) return ready;
    started = true;
    if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    preference.addEventListener('change', sync);
    sync();
    firstVisit = false;
    document.fonts?.ready.then(refresh);
    resolveReady();
    return ready;
  }

  function destroy() {
    document.removeEventListener('DOMContentLoaded', init);
    preference.removeEventListener('change', sync);
    clear();
    started = false;
  }

  window.ZAELZO_MOTION = {
    ready, init, refresh, destroy, swap,
    get reduced() { return preference.matches; }
  };
  if (document.readyState === 'complete') init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });
})();
