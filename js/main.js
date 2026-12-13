import { initKnowledgeUniverse } from './universe.js?v=7';
import { initFooterDots } from './footer-dots.js?v=7';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize 3D Knowledge Universe Observatory
  initKnowledgeUniverse({
    canvas: document.getElementById('universe-canvas'),
    labelsContainer: document.getElementById('universe-labels'),
    modeButtons: document.querySelectorAll('[data-uni-mode]'),
    semButtons: document.querySelectorAll('[data-uni-sem]'),
    fsrsHud: document.getElementById('fsrs-hud'),
    fsrsSlider: document.getElementById('fsrs-slider'),
    fsrsReadout: document.getElementById('fsrs-readout'),
    inspectorTitle: document.getElementById('obs-card-title'),
    inspectorBody: document.getElementById('obs-card-body'),
    inspectorMetrics: document.getElementById('obs-card-metrics'),
    inspectorBadge: document.getElementById('obs-mode-badge'),
    coursePillsContainer: document.getElementById('obs-course-pills'),
    resetBtn: document.getElementById('obs-reset-btn'),
  });

  // 1b. Initialize Interactive Dotted MADAD Footer Canvas
  initFooterDots(document.getElementById('footer-dots-canvas'));

  // 2. Navigation Scroll Elevation, Progress Hairline & Active Section Spy
  const siteNav = document.getElementById('site-nav');
  const navProgress = document.getElementById('nav-progress');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[data-nav]'));
  const observedSections = navLinks
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  let navTicking = false;
  function syncNavState() {
    navTicking = false;
    if (siteNav) {
      siteNav.classList.toggle('is-scrolled', window.scrollY > 36);
    }
    if (navProgress) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollable)) : 0;
      navProgress.style.transform = `scaleX(${pct.toFixed(4)})`;
    }
  }
  syncNavState();
  window.addEventListener('scroll', () => {
    if (navTicking) return;
    navTicking = true;
    requestAnimationFrame(syncNavState);
  }, { passive: true });
  window.addEventListener('resize', syncNavState, { passive: true });

  if ('IntersectionObserver' in window && observedSections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            if (link.dataset.nav === id) {
              link.setAttribute('aria-current', 'page');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0.01 },
    );
    observedSections.forEach((sec) => spyObserver.observe(sec));
  }

  // 3. Mobile Navigation Drawer
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  function setDrawerOpen(open) {
    if (!navToggle || !mobileDrawer) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }

  navToggle?.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    setDrawerOpen(!isOpen);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  // 4. Scroll-Triggered Reveals
  const revealNodes = document.querySelectorAll('.reveal');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.08 },
    );
    revealNodes.forEach((el) => revealObserver.observe(el));
  }

  // 5. Animated Journey-Path Scroll Drawing & Milestone Illumination
  const journeyStage = document.getElementById('journey-stage');
  const journeyPath = document.getElementById('journey-path');
  const journeyBeacon = document.getElementById('journey-beacon');
  const milestones = Array.from(document.querySelectorAll('.milestone'));

  if (journeyStage && journeyPath && milestones.length) {
    const totalLength = journeyPath.getTotalLength();
    journeyPath.style.strokeDasharray = `${totalLength}`;

    // Map each milestone's exact SVG anchor coordinate to its closest length along the curve
    const milestoneThresholds = milestones.map((el) => {
      const tx = Number(el.dataset.anchorX || 0);
      const ty = Number(el.dataset.anchorY || 0);
      let bestLen = 0;
      let bestDist = Infinity;
      const steps = 160;
      for (let i = 0; i <= steps; i++) {
        const l = (i / steps) * totalLength;
        const pt = journeyPath.getPointAtLength(l);
        const d = (pt.x - tx) ** 2 + (pt.y - ty) ** 2;
        if (d < bestDist) {
          bestDist = d;
          bestLen = l;
        }
      }
      return bestLen;
    });

    function applyJourneyProgress(progress) {
      const clamped = Math.max(0, Math.min(1, progress));
      const drawn = clamped * totalLength;
      journeyPath.style.strokeDashoffset = `${totalLength - drawn}`;

      if (journeyBeacon) {
        const pt = journeyPath.getPointAtLength(drawn);
        journeyBeacon.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
        const showBeacon = clamped > 0.015 && clamped < 0.985;
        journeyBeacon.setAttribute('opacity', showBeacon ? '1' : '0');
      }

      milestones.forEach((el, idx) => {
        if (window.innerWidth > 880) {
          el.classList.toggle('is-active', drawn >= milestoneThresholds[idx] - 24);
        }
      });
    }

    if (reducedMotion) {
      applyJourneyProgress(1);
      milestones.forEach((el) => el.classList.add('is-active'));
    } else {
      let rafPending = false;
      function updateJourneyOnScroll() {
        rafPending = false;
        const rect = journeyStage.getBoundingClientRect();
        const vh = window.innerHeight;
        // Start drawing as top enters lower viewport; finish as bottom approaches viewport center
        const startY = vh * 0.78;
        const endY = -rect.height + vh * 0.62;
        const raw = (startY - rect.top) / (startY - endY);
        applyJourneyProgress(raw);
      }

      function onScrollOrResize() {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(updateJourneyOnScroll);
      }

      updateJourneyOnScroll();
      window.addEventListener('scroll', onScrollOrResize, { passive: true });
      window.addEventListener('resize', onScrollOrResize, { passive: true });

      // On mobile/tablet vertical spine layout, illuminate milestones smoothly via IntersectionObserver
      if ('IntersectionObserver' in window) {
        const mobileMilestoneObs = new IntersectionObserver(
          (entries) => {
            if (window.innerWidth > 880) return;
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-active');
              }
            });
          },
          { rootMargin: '0px 0px -18% 0px', threshold: 0.15 },
        );
        milestones.forEach((el) => mobileMilestoneObs.observe(el));
      }
    }
  }

  // 6. Quickstart Accessible Modal
  const guideModal = document.getElementById('guide-modal');
  const openGuideBtns = document.querySelectorAll('[data-open-guide]');
  const closeGuideBtns = document.querySelectorAll('[data-close-guide]');
  let lastTrigger = null;

  function openGuideModal(trigger) {
    if (!guideModal) return;
    lastTrigger = trigger || document.activeElement;
    setDrawerOpen(false);
    guideModal.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeBtn = guideModal.querySelector('.modal-close');
    closeBtn?.focus();
  }

  function closeGuideModal() {
    if (!guideModal || guideModal.hidden) return;
    guideModal.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  openGuideBtns.forEach((btn) => {
    btn.addEventListener('click', () => openGuideModal(btn));
  });

  closeGuideBtns.forEach((btn) => {
    btn.addEventListener('click', closeGuideModal);
  });

  // One-click copy for source clone/run commands
  const copyButtons = document.querySelectorAll('[data-copy-target]');
  copyButtons.forEach((btn) => {
    const labelSpan = btn.querySelector('span');
    let resetTimer = null;
    btn.addEventListener('click', async () => {
      const targetEl = document.getElementById(btn.dataset.copyTarget || '');
      const text = targetEl?.textContent?.trim();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        btn.classList.add('is-copied');
        if (labelSpan) labelSpan.textContent = 'Copied';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          btn.classList.remove('is-copied');
          if (labelSpan) labelSpan.textContent = 'Copy';
        }, 1800);
      } catch {
        // Fallback selection when Clipboard API is unavailable
        const range = document.createRange();
        range.selectNodeContents(targetEl);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    });
  });

  // 6b. Editorial Privacy Policy Window
  const privacyModal = document.getElementById('privacy-modal');
  const openPrivacyBtns = document.querySelectorAll('[data-open-privacy]');
  const closePrivacyBtns = document.querySelectorAll('[data-close-privacy]');
  const privacyProse = document.getElementById('privacy-prose');
  const privacyJumpBtns = Array.from(document.querySelectorAll('[data-privacy-jump]'));
  const privacyClauses = privacyJumpBtns
    .map((btn) => document.getElementById(btn.dataset.privacyJump || ''))
    .filter(Boolean);
  let lastPrivacyTrigger = null;
  let privacyCloseTimer = null;

  function setActivePrivacyIndex(activeId) {
    privacyJumpBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.privacyJump === activeId);
    });
  }

  function syncPrivacyScrollSpy() {
    if (!privacyProse || !privacyClauses.length) return;
    const scrollTop = privacyProse.scrollTop;
    let activeId = privacyClauses[0].id;
    for (const sec of privacyClauses) {
      if (sec.offsetTop - privacyProse.offsetTop - 48 <= scrollTop) {
        activeId = sec.id;
      }
    }
    setActivePrivacyIndex(activeId);
  }

  function openPrivacyModal(trigger) {
    if (!privacyModal) return;
    clearTimeout(privacyCloseTimer);
    if (guideModal && !guideModal.hidden) {
      guideModal.hidden = true;
    }
    setDrawerOpen(false);
    lastPrivacyTrigger = trigger || document.activeElement;
    privacyModal.classList.remove('is-closing', 'is-open');
    privacyModal.hidden = false;
    document.body.style.overflow = 'hidden';

    if (privacyProse) privacyProse.scrollTop = 0;
    if (privacyClauses[0]) setActivePrivacyIndex(privacyClauses[0].id);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!privacyModal.hidden) {
          privacyModal.classList.add('is-open');
        }
      });
    });

    const closeBtn = privacyModal.querySelector('.modal-close');
    closeBtn?.focus();
  }

  function closePrivacyModal() {
    if (!privacyModal || privacyModal.hidden || privacyModal.classList.contains('is-closing')) return;
    privacyModal.classList.remove('is-open');
    privacyModal.classList.add('is-closing');

    const finishClose = () => {
      clearTimeout(privacyCloseTimer);
      privacyModal.hidden = true;
      privacyModal.classList.remove('is-closing');
      document.body.style.overflow = '';
      if (lastPrivacyTrigger && typeof lastPrivacyTrigger.focus === 'function') {
        lastPrivacyTrigger.focus();
      }
    };

    privacyCloseTimer = setTimeout(finishClose, reducedMotion ? 20 : 260);
  }

  openPrivacyBtns.forEach((btn) => {
    btn.addEventListener('click', () => openPrivacyModal(btn));
  });

  closePrivacyBtns.forEach((btn) => {
    btn.addEventListener('click', closePrivacyModal);
  });

  privacyJumpBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.privacyJump || '');
      if (!target) return;
      setActivePrivacyIndex(target.id);
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });

  privacyProse?.addEventListener('scroll', syncPrivacyScrollSpy, { passive: true });

  if (window.location.hash === '#privacy') {
    if (document.documentElement.classList.contains('is-preloading') && !window.__madadRevealed) {
      window.addEventListener('madad:reveal', () => openPrivacyModal(null), { once: true });
    } else {
      openPrivacyModal(null);
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (privacyModal && !privacyModal.hidden) {
        closePrivacyModal();
      } else if (guideModal && !guideModal.hidden) {
        closeGuideModal();
      } else if (navToggle?.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        navToggle.focus();
      }
    }
  });

  // 7. Hero 2D Astronaut: Slow Zero-G Drift, Random Floatation, 3D Tilt & Live Text Mask
  const heroSection = document.getElementById('hero');
  const astroLayer = document.getElementById('hero-astronaut-layer');
  const astroRig = document.getElementById('hero-astronaut-rig');
  const wordmarkSvg = document.getElementById('hero-wordmark-svg');
  const cutoutGrad = document.getElementById('astronaut-cutout-grad');

  if (heroSection && astroLayer && astroRig && wordmarkSvg && cutoutGrad) {
    let dx = 0;
    let dy = 0;
    let dz = 0;
    let vx = 0;
    let vy = 0;
    let vz = 0;

    let pitch = 0;
    let yaw = 0;
    let roll = 0;
    let vpitch = 0;
    let vyaw = 0;
    let vroll = 0;

    let driftEnergy = 0;
    let wanderTime = 0;
    let seedX = Math.random() * Math.PI * 2;
    let seedY = Math.random() * Math.PI * 2;
    let seedZ = Math.random() * Math.PI * 2;
    let spinSign = Math.random() < 0.5 ? -1 : 1;

    let introActive = !reducedMotion;
    let introStartTime = null;
    const introDuration = 7200;

    let isDragging = false;
    let dragPointerId = null;
    let dragStartCursorX = 0;
    let dragStartCursorY = 0;
    let dragStartDx = 0;
    let dragStartDy = 0;
    let dragTargetX = 0;
    let dragTargetY = 0;

    let lastPointerX = null;
    let lastPointerY = null;
    let lastPointerTs = 0;

    let rafId = null;
    let lastTs = 0;

    const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

    function reseedRandomDrift() {
      seedX = Math.random() * Math.PI * 2;
      seedY = Math.random() * Math.PI * 2;
      seedZ = Math.random() * Math.PI * 2;
      spinSign = Math.random() < 0.5 ? -1 : 1;
    }

    function renderAstronautAndMask() {
      const baseShiftX = window.innerWidth <= 880 ? -48 : -45;
      astroLayer.style.transform = `translate3d(calc(${baseShiftX}% + ${dx.toFixed(2)}px), calc(-50% + ${dy.toFixed(2)}px), 0)`;
      astroRig.style.transform = `translate3d(0, 0, ${dz.toFixed(2)}px) rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg) rotateZ(${roll.toFixed(2)}deg)`;

      const perspectiveScale = 1150 / Math.max(360, 1150 - dz);
      const svgRect = wordmarkSvg.getBoundingClientRect();
      if (svgRect.width > 0 && svgRect.height > 0) {
        const svgPerPxX = 1200 / svgRect.width;
        const svgPerPxY = 240 / svgRect.height;
        const cx = 585 + dx * svgPerPxX;
        const cy = 120 + dy * svgPerPxY;
        const r = 235 * perspectiveScale;

        cutoutGrad.setAttribute('cx', cx.toFixed(2));
        cutoutGrad.setAttribute('cy', cy.toFixed(2));
        cutoutGrad.setAttribute('fx', cx.toFixed(2));
        cutoutGrad.setAttribute('fy', cy.toFixed(2));
        cutoutGrad.setAttribute('r', r.toFixed(2));
        cutoutGrad.setAttribute(
          'gradientTransform',
          `translate(${cx.toFixed(2)} ${cy.toFixed(2)}) rotate(${roll.toFixed(2)}) scale(1 1.75) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`,
        );
      }
    }

    function applyIntroPose(p) {
      // Ultra-smooth weightless deceleration into resting position
      const ease = 1 - Math.pow(1 - p, 2.75);
      const heroRect = heroSection.getBoundingClientRect();

      const startX = -Math.min(heroRect.width * 0.27, 390);
      const startY = -Math.min(heroRect.height * 0.06, 52);
      const startZ = -210;
      const arcY = Math.sin(p * Math.PI) * -28;
      const arcZ = Math.sin(p * Math.PI) * -35;

      dx = startX * (1 - ease);
      dy = startY * (1 - ease) + arcY;
      dz = startZ * (1 - ease) + arcZ;
      yaw = -26 * (1 - ease) + Math.sin(p * Math.PI) * 8;
      pitch = 16 * (1 - ease) + Math.sin(p * Math.PI) * 5;
      roll = -18 * (1 - ease) + Math.sin(p * Math.PI) * 4;

      renderAstronautAndMask();
    }

    function ensureLoop() {
      if (rafId !== null) return;
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }

    function tick(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      if (introActive) {
        if (introStartTime === null) introStartTime = ts;
        const elapsed = ts - introStartTime;
        const p = Math.min(1, elapsed / introDuration);
        applyIntroPose(p);

        if (p >= 1) {
          introActive = false;
          dx = 0; dy = 0; dz = 0;
          vx = 0; vy = 0; vz = 0;
          pitch = 0; yaw = 0; roll = 0;
          vpitch = 0; vyaw = 0; vroll = 0;
          driftEnergy = 0;
          renderAstronautAndMask();
          rafId = null;
          return;
        }
        rafId = requestAnimationFrame(tick);
        return;
      }

      const step = dt * 60;
      const heroRect = heroSection.getBoundingClientRect();
      const maxX = heroRect.width * 0.39;
      const maxY = heroRect.height * 0.24;

      if (isDragging) {
        // Soft viscous zero-G follow while holding/dragging
        const follow = Math.min(1, 0.055 * step);
        const nextDx = dx + (dragTargetX - dx) * follow;
        const nextDy = dy + (dragTargetY - dy) * follow;
        vx = clamp((nextDx - dx) / Math.max(0.25, step), -2.4, 2.4);
        vy = clamp((nextDy - dy) / Math.max(0.25, step), -2.0, 2.0);
        dx = nextDx;
        dy = nextDy;

        const targetZ = clamp(-Math.hypot(dx, dy) * 0.22 + 35, -240, 110);
        vz += (targetZ - dz) * 0.025 * step;
        vz *= Math.pow(0.9, step);
        dz += vz * step;

        const targetPitch = clamp(-vy * 8 - dy * 0.08, -28, 28);
        const targetYaw = clamp(vx * 10 + dx * 0.09, -32, 32);
        const targetRoll = clamp(vx * 7 + dx * 0.04, -26, 26);

        pitch += (targetPitch - pitch) * Math.min(1, 0.06 * step);
        yaw += (targetYaw - yaw) * Math.min(1, 0.05 * step);
        roll += (targetRoll - roll) * Math.min(1, 0.06 * step);

        renderAstronautAndMask();
        rafId = requestAnimationFrame(tick);
        return;
      }

      // Slow Superman-knocked-in-space physics: gentle random 3D floatation + ultra-slow return
      wanderTime += dt;
      driftEnergy *= Math.pow(0.9935, step);

      const wanderAx = driftEnergy * (Math.sin(wanderTime * 0.78 + seedX) * 0.011 + Math.cos(wanderTime * 0.43 + seedY) * 0.007);
      const wanderAy = driftEnergy * (Math.cos(wanderTime * 0.67 + seedY) * 0.009 + Math.sin(wanderTime * 0.37 + seedZ) * 0.006);
      const wanderAz = driftEnergy * (Math.sin(wanderTime * 0.61 + seedZ) * 0.014);

      const linStiff = 0.0034;
      const linDamp = Math.pow(0.968, step);

      vx = (vx + (-dx * linStiff + wanderAx) * step) * linDamp;
      vy = (vy + (-dy * linStiff + wanderAy) * step) * linDamp;
      vz = (vz + (-dz * linStiff + wanderAz) * step) * linDamp;

      // Cap max drift speed low so it glides like slow-motion zero-G
      vx = clamp(vx, -2.0, 2.0);
      vy = clamp(vy, -1.5, 1.5);
      vz = clamp(vz, -2.2, 2.2);

      dx = clamp(dx + vx * step, -maxX, maxX);
      dy = clamp(dy + vy * step, -maxY, maxY);
      dz = clamp(dz + vz * step, -260, 120);

      // Random 3D tilt & floatation (Pitch, Yaw, Roll) slowly returning to Front (0, 0, 0)
      const wanderPitch = driftEnergy * Math.sin(wanderTime * 0.84 + seedY) * 0.024;
      const wanderYaw = driftEnergy * (Math.sin(wanderTime * 0.52 + seedX) * 0.026 + spinSign * 0.01);
      const wanderRoll = driftEnergy * Math.cos(wanderTime * 0.74 + seedZ) * 0.026;

      const angStiff = 0.0044;
      const angDamp = Math.pow(0.964, step);

      vpitch = clamp((vpitch + (-pitch * angStiff + wanderPitch) * step) * angDamp, -0.75, 0.75);
      vyaw = clamp((vyaw + (-yaw * angStiff + wanderYaw) * step) * angDamp, -0.85, 0.85);
      vroll = clamp((vroll + (-roll * angStiff + wanderRoll) * step) * angDamp, -0.75, 0.75);

      pitch = clamp(pitch + vpitch * step, -30, 30);
      yaw = clamp(yaw + vyaw * step, -34, 34);
      roll = clamp(roll + vroll * step, -32, 32);

      const settled =
        driftEnergy < 0.015 &&
        Math.abs(dx) < 0.25 &&
        Math.abs(dy) < 0.25 &&
        Math.abs(dz) < 0.4 &&
        Math.abs(vx) < 0.018 &&
        Math.abs(vy) < 0.018 &&
        Math.abs(vz) < 0.02 &&
        Math.abs(pitch) < 0.15 &&
        Math.abs(yaw) < 0.15 &&
        Math.abs(roll) < 0.15 &&
        Math.abs(vyaw) < 0.02;

      if (settled) {
        dx = 0; dy = 0; dz = 0;
        vx = 0; vy = 0; vz = 0;
        pitch = 0; yaw = 0; roll = 0;
        vpitch = 0; vyaw = 0; vroll = 0;
        driftEnergy = 0;
        renderAstronautAndMask();
        rafId = null;
        return;
      }

      renderAstronautAndMask();
      rafId = requestAnimationFrame(tick);
    }

    let introStarted = false;
    function startHeroIntro() {
      if (introStarted || reducedMotion) return;
      introStarted = true;
      introStartTime = null;
      ensureLoop();
    }

    if (!reducedMotion) {
      if (document.documentElement.classList.contains('is-preloading') && !window.__madadRevealed) {
        applyIntroPose(0);
        window.addEventListener('madad:reveal', startHeroIntro, { once: true });
      } else {
        startHeroIntro();
      }

      heroSection.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        if (e.target.closest('a, button')) return;

        const astroRect = astroLayer.getBoundingClientRect();
        if (e.pointerType === 'touch') {
          const pad = 24;
          const insideAstro =
            e.clientX >= astroRect.left - pad &&
            e.clientX <= astroRect.right + pad &&
            e.clientY >= astroRect.top - pad &&
            e.clientY <= astroRect.bottom + pad;
          if (!insideAstro) return;
        }

        introActive = false;
        isDragging = true;
        dragPointerId = e.pointerId;
        dragStartCursorX = e.clientX;
        dragStartCursorY = e.clientY;
        dragStartDx = dx;
        dragStartDy = dy;
        dragTargetX = dx;
        dragTargetY = dy;
        heroSection.classList.add('is-dragging-astro');
        try {
          heroSection.setPointerCapture(e.pointerId);
        } catch (_) {
          /* ignore if unavailable */
        }
        ensureLoop();
      });

      heroSection.addEventListener('pointermove', (e) => {
        const heroRect = heroSection.getBoundingClientRect();
        const maxX = heroRect.width * 0.39;
        const maxY = heroRect.height * 0.24;

        if (isDragging) {
          dragTargetX = clamp(dragStartDx + (e.clientX - dragStartCursorX), -maxX, maxX);
          dragTargetY = clamp(dragStartDy + (e.clientY - dragStartCursorY), -maxY, maxY);
          ensureLoop();
          return;
        }

        if (e.pointerType === 'touch' || e.target.closest('a, button')) {
          heroSection.classList.remove('is-astro-hover');
          lastPointerX = null;
          lastPointerY = null;
          return;
        }

        const now = performance.now();
        const moveDt = lastPointerTs ? Math.max(8, Math.min(80, now - lastPointerTs)) : 16;
        const mvx = lastPointerX !== null ? clamp((e.clientX - lastPointerX) / moveDt, -1.4, 1.4) : 0;
        const mvy = lastPointerY !== null ? clamp((e.clientY - lastPointerY) / moveDt, -1.4, 1.4) : 0;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        lastPointerTs = now;

        const astroRect = astroLayer.getBoundingClientRect();
        const astroCX = astroRect.left + astroRect.width * 0.5;
        const astroCY = astroRect.top + astroRect.height * 0.48;
        const diffX = astroCX - e.clientX;
        const diffY = astroCY - e.clientY;
        const dist = Math.hypot(diffX, diffY);
        const radius = Math.min(heroRect.width * 0.30, 360);

        heroSection.classList.toggle('is-astro-hover', dist < radius * 0.68);

        if (dist < radius) {
          introActive = false;
          const proximity = Math.pow(1 - dist / radius, 1.35);
          const nx = dist > 1 ? diffX / dist : (Math.random() - 0.5);
          const ny = dist > 1 ? diffY / dist : -0.3;

          if (driftEnergy < 0.15) reseedRandomDrift();

          // Very gentle, slow zero-G knock impulse (combining cursor push + cursor sweep direction + random space drift)
          const randAngle = (Math.random() - 0.5) * 0.7;
          const cosA = Math.cos(randAngle);
          const sinA = Math.sin(randAngle);
          const dirX = nx * cosA - ny * sinA;
          const dirY = nx * sinA + ny * cosA;

          vx = clamp(vx + (dirX * 0.14 + mvx * 0.18) * proximity, -2.0, 2.0);
          vy = clamp(vy + (dirY * 0.10 + mvy * 0.14) * proximity, -1.5, 1.5);
          vz = clamp(vz + ((Math.random() - 0.56) * 0.28) * proximity, -2.2, 2.2);

          vyaw = clamp(vyaw + (mvx * 0.26 + dirX * 0.16) * proximity, -1.25, 1.25);
          vpitch = clamp(vpitch + (-mvy * 0.16 + dirY * 0.10) * proximity, -0.75, 0.75);
          vroll = clamp(vroll + (mvx * 0.12 - mvy * 0.08) * proximity, -0.75, 0.75);

          driftEnergy = Math.min(1, driftEnergy + 0.16 * proximity);
          ensureLoop();
        }
      });

      function endDrag(e) {
        if (!isDragging) return;
        if (dragPointerId !== null && e?.pointerId !== undefined && e.pointerId !== dragPointerId) return;
        isDragging = false;
        dragPointerId = null;
        heroSection.classList.remove('is-dragging-astro');
        reseedRandomDrift();
        driftEnergy = Math.min(1, Math.max(0.55, Math.hypot(vx, vy) * 0.4));
        vyaw = clamp(vx * 0.35 + spinSign * 0.25, -1.1, 1.1);
        vpitch = clamp(-vy * 0.22 + (Math.random() - 0.5) * 0.25, -0.65, 0.65);
        vroll = clamp(vx * 0.18 + (Math.random() - 0.5) * 0.2, -0.65, 0.65);
        vz = clamp((Math.random() - 0.6) * 1.1, -1.8, 1.4);
        ensureLoop();
      }

      heroSection.addEventListener('pointerup', endDrag);
      heroSection.addEventListener('pointercancel', endDrag);
      heroSection.addEventListener('pointerleave', () => {
        heroSection.classList.remove('is-astro-hover');
        lastPointerX = null;
        lastPointerY = null;
      });
      window.addEventListener('blur', endDrag);
      window.addEventListener('resize', renderAstronautAndMask, { passive: true });
    }
  }

  window.__madadMarkAppReady?.();
});
