/**
 * Interactive Dotted MADAD Footer Wordmark Canvas.
 * Renders the bold MADAD lettering as a crisp matrix of pure white dots
 * that smoothly disperse away from the cursor and spring back into formation.
 */
export function initFooterDots(canvas) {
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let particles = [];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let isVisible = false;
  let rafId = null;

  const pointer = {
    x: -9999,
    y: -9999,
    active: false,
  };

  function buildParticles() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(300, Math.round(rect.width));
    height = Math.max(120, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const octx = off.getContext('2d');
    octx.clearRect(0, 0, width, height);

    const fontSize = Math.min(width * 0.235, height * 0.92);
    octx.fillStyle = '#ffffff';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.font = `900 ${fontSize}px "Archivo Black", "Arial Black", sans-serif`;
    octx.fillText('MADAD', width * 0.5, height * 0.54);

    const img = octx.getImageData(0, 0, width, height).data;
    const step = width < 640 ? 5 : width < 1024 ? 6 : 7;
    const dotRadius = width < 640 ? 1.55 : width < 1024 ? 1.85 : 2.15;

    const next = [];
    for (let y = Math.floor(step / 2); y < height; y += step) {
      for (let x = Math.floor(step / 2); x < width; x += step) {
        const alpha = img[(y * width + x) * 4 + 3];
        if (alpha > 110) {
          next.push({
            ox: x,
            oy: y,
            x,
            y,
            vx: 0,
            vy: 0,
            r: dotRadius,
          });
        }
      }
    }
    particles = next;
    drawFrame(true);
  }

  function drawFrame(staticOnly = false) {
    ctx.clearRect(0, 0, width, height);

    const repelRadius = width < 640 ? 70 : 105;
    const repelRadiusSq = repelRadius * repelRadius;
    let settled = true;

    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (!staticOnly && !reducedMotion) {
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < repelRadiusSq && d2 > 0.01) {
            const dist = Math.sqrt(d2);
            const force = ((repelRadius - dist) / repelRadius) * 4.4;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
            settled = false;
          }
        }

        const hx = p.ox - p.x;
        const hy = p.oy - p.y;
        p.vx = (p.vx + hx * 0.085) * 0.82;
        p.vy = (p.vy + hy * 0.085) * 0.82;

        p.x += p.vx;
        p.y += p.vy;

        if (
          Math.abs(p.vx) > 0.03 ||
          Math.abs(p.vy) > 0.03 ||
          Math.abs(hx) > 0.1 ||
          Math.abs(hy) > 0.1
        ) {
          settled = false;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    return settled;
  }

  function tick() {
    rafId = null;
    if (!isVisible) return;
    const settled = drawFrame(false);
    if (!settled || pointer.active) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function wake() {
    if (!rafId && isVisible && !reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function updatePointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = clientX - rect.left;
    pointer.y = clientY - rect.top;
    pointer.active = true;
    wake();
  }

  canvas.addEventListener('pointermove', (e) => updatePointer(e.clientX, e.clientY));
  canvas.addEventListener('pointerdown', (e) => updatePointer(e.clientX, e.clientY));
  canvas.addEventListener('pointerleave', () => {
    pointer.active = false;
    wake();
  });

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) wake();
      },
      { threshold: 0.01 },
    );
    obs.observe(canvas);
  } else {
    isVisible = true;
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(buildParticles);
  } else {
    buildParticles();
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildParticles, 140);
  });

  return { rebuild: buildParticles };
}
