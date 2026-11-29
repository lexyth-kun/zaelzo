/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Three.js Ambient Perfume Mist & Floating Champagne Light Particles
   Restrained, GPU-friendly, pointer-reactive luxury atmosphere
   ========================================================================== */

(function () {
  function initHeroThree() {
    const canvas = document.getElementById('hero-three-canvas');
    if (!canvas || typeof window.THREE === 'undefined') return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const THREE = window.THREE;
    const isMobile = window.innerWidth < 768;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'high-performance'
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      48,
      canvas.clientWidth / Math.max(1, canvas.clientHeight),
      0.1,
      100
    );
    camera.position.z = 14;

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      renderer.setSize(w, h, false);
    }
    resize();

    /* ---- Soft Circular Mist Texture ---- */
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const ctx = spriteCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(232, 200, 146, 0.95)');
    grad.addColorStop(0.32, 'rgba(184, 147, 90, 0.42)');
    grad.addColorStop(0.7, 'rgba(184, 147, 90, 0.08)');
    grad.addColorStop(1, 'rgba(184, 147, 90, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const mistTexture = new THREE.CanvasTexture(spriteCanvas);

    /* ---- Fine Golden Droplet / Perfume Mist Cloud ---- */
    const count = isMobile ? 95 : 185;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      speeds[i] = 0.0028 + Math.random() * 0.0055;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      size: isMobile ? 0.34 : 0.42,
      map: mistTexture,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const mistPoints = new THREE.Points(geometry, material);
    scene.add(mistPoints);

    /* ---- Subtle Larger Ambient Bokeh Orbs ---- */
    const orbCount = isMobile ? 12 : 22;
    const orbPositions = new Float32Array(orbCount * 3);
    for (let i = 0; i < orbCount; i++) {
      orbPositions[i * 3] = (Math.random() - 0.5) * 22;
      orbPositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      orbPositions[i * 3 + 2] = -2 - Math.random() * 6;
    }
    const orbGeo = new THREE.BufferGeometry();
    orbGeo.setAttribute('position', new THREE.BufferAttribute(orbPositions, 3));
    const orbMat = new THREE.PointsMaterial({
      size: isMobile ? 1.8 : 2.5,
      map: mistTexture,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const orbs = new THREE.Points(orbGeo, orbMat);
    scene.add(orbs);

    /* ---- Pointer & Scroll Parallax ---- */
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener(
      'pointermove',
      (e) => {
        pointer.tx = (e.clientX / window.innerWidth - 0.5) * 1.4;
        pointer.ty = -(e.clientY / window.innerHeight - 0.5) * 0.9;
      },
      { passive: true }
    );

    window.addEventListener('resize', resize, { passive: true });

    let visible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (!visible) return;

      const t = clock.getElapsedTime();
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      const posAttr = geometry.attributes.position;
      for (let i = 0; i < count; i++) {
        let y = posAttr.getY(i) + speeds[i];
        let x = posAttr.getX(i) + Math.sin(t * 0.35 + phases[i]) * 0.0025;
        if (y > 7.5) y = -7.5;
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;

      mistPoints.rotation.y = pointer.x * 0.12 + t * 0.018;
      mistPoints.rotation.x = pointer.y * 0.08;
      orbs.rotation.y = -pointer.x * 0.08 - t * 0.01;

      renderer.render(scene, camera);
    }

    animate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeroThree);
  } else {
    initHeroThree();
  }
})();
