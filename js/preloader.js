(() => {
  if (window.__madadPreloaderInitialized) return;
  window.__madadPreloaderInitialized = true;

  const root = document.documentElement;
  const preloader = document.getElementById('preloader');
  const logoImg = document.getElementById('preloader-logo');
  const wordmarkImg = document.getElementById('preloader-wordmark');
  const statusEl = document.getElementById('preloader-status');

  let revealed = false;
  let exiting = false;
  let swapTimer = null;
  let minTimer = null;
  let midStatusTimer = null;
  let almostReadyTimer = null;
  let maxTimeoutTimer = null;

  let resolveAppReady = null;
  const appReadyPromise = new Promise((resolve) => {
    resolveAppReady = resolve;
  });

  window.__madadMarkAppReady = () => {
    window.__madadAppReadyFlag = true;
    resolveAppReady?.();
  };

  if (window.__madadAppReadyFlag) {
    resolveAppReady?.();
  }

  function revealSite() {
    if (revealed) return;
    revealed = true;
    window.__madadRevealed = true;
    root.classList.remove('is-preloading');
    window.dispatchEvent(new CustomEvent('madad:reveal'));
  }

  if (!preloader) {
    revealSite();
    return;
  }

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const startTime = performance.now();
  const MIN_DISPLAY_MS = reducedMotion ? 3000 : 3200;
  const MAX_WAIT_MS = 5500;

  function blockScrollGesture(e) {
    if (!exiting) e.preventDefault();
  }
  preloader.addEventListener('wheel', blockScrollGesture, { passive: false });
  preloader.addEventListener('touchmove', blockScrollGesture, { passive: false });

  function handleLogoFailure() {
    if (logoImg) logoImg.hidden = true;
    preloader.classList.add('is-logo-error');
  }

  function handleWordmarkFailure() {
    if (wordmarkImg) wordmarkImg.hidden = true;
    preloader.classList.add('is-wordmark-error');
  }

  if (logoImg) {
    if (logoImg.complete && logoImg.naturalWidth === 0) {
      handleLogoFailure();
    } else {
      logoImg.addEventListener('error', handleLogoFailure, { once: true });
    }
  }

  if (wordmarkImg) {
    if (wordmarkImg.complete && wordmarkImg.naturalWidth === 0) {
      handleWordmarkFailure();
    } else {
      wordmarkImg.addEventListener('error', handleWordmarkFailure, { once: true });
    }
  }

  function waitForImage(imgEl, timeoutMs) {
    if (!imgEl) return Promise.resolve();

    const loadPromise = new Promise((resolve) => {
      if (imgEl.complete) {
        resolve();
        return;
      }
      const done = () => resolve();
      imgEl.addEventListener('load', done, { once: true });
      imgEl.addEventListener('error', done, { once: true });
    }).then(() => {
      if (imgEl.naturalWidth > 0 && typeof imgEl.decode === 'function') {
        return imgEl.decode().catch(() => {});
      }
      return undefined;
    });

    return Promise.race([
      loadPromise,
      new Promise((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
  }

  function waitForFonts(timeoutMs) {
    if (!document.fonts || !document.fonts.ready) return Promise.resolve();
    return Promise.race([
      document.fonts.ready.catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
  }

  function waitForAppReady(timeoutMs) {
    return Promise.race([
      appReadyPromise,
      new Promise((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
  }

  function setStatus(nextText) {
    if (!statusEl || exiting || statusEl.textContent === nextText) return;
    if (reducedMotion) {
      statusEl.textContent = nextText;
      return;
    }
    clearTimeout(swapTimer);
    statusEl.classList.add('is-swapping');
    swapTimer = setTimeout(() => {
      if (exiting) return;
      statusEl.textContent = nextText;
      statusEl.classList.remove('is-swapping');
    }, 220);
  }

  function clearAllTimers() {
    clearTimeout(swapTimer);
    clearTimeout(minTimer);
    clearTimeout(midStatusTimer);
    clearTimeout(almostReadyTimer);
    clearTimeout(maxTimeoutTimer);
  }

  function finalizeRemoval() {
    preloader.hidden = true;
    preloader.setAttribute('aria-hidden', 'true');
    preloader.removeEventListener('wheel', blockScrollGesture);
    preloader.removeEventListener('touchmove', blockScrollGesture);
    preloader.remove();
  }

  function finishPreloader() {
    if (exiting) return;
    exiting = true;
    clearAllTimers();

    revealSite();
    preloader.classList.add('is-leaving');

    const fallbackDelay = reducedMotion ? 220 : 720;
    let removed = false;
    const cleanup = () => {
      if (removed) return;
      removed = true;
      finalizeRemoval();
    };

    preloader.addEventListener(
      'transitionend',
      (e) => {
        if (e.target === preloader && e.propertyName === 'opacity') {
          cleanup();
        }
      },
      { once: true },
    );

    setTimeout(cleanup, fallbackDelay);
  }

  if (!reducedMotion) {
    midStatusTimer = setTimeout(() => {
      setStatus('Preparing your study universe');
    }, 1250);
  }

  maxTimeoutTimer = setTimeout(() => {
    finishPreloader();
  }, MAX_WAIT_MS);

  const criticalReady = Promise.all([
    waitForImage(logoImg, 1000),
    waitForImage(wordmarkImg, 1000),
    waitForImage(document.getElementById('hero-bg-img'), 2800),
    waitForImage(document.getElementById('astro-face-front'), 2800),
    waitForFonts(900),
    waitForAppReady(2800),
  ]);

  criticalReady.then(() => {
    if (exiting) return;
    const elapsed = performance.now() - startTime;
    const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);

    minTimer = setTimeout(() => {
      if (exiting) return;
      if (reducedMotion) {
        finishPreloader();
        return;
      }
      setStatus('Almost ready');
      almostReadyTimer = setTimeout(() => {
        finishPreloader();
      }, 380);
    }, remaining);
  });
})();
