// Southline hero: paints the dusk sky, clouds, sun, headland, and headline once on a
// static canvas (zero per-frame GPU/CPU work), and plays a pre-rendered seamless looping
// Atlantic ocean video below the horizon. Automatically pauses when scrolled out of view,
// when the tab is hidden, or under prefers-reduced-motion. ?gl=off falls back to the photo.
(() => {
  const root = document.documentElement;
  if (root.dataset.layout === 'baseline') return;
  const canvas = document.getElementById('sea');
  const video = document.getElementById('sea-loop');
  if (!canvas) return;
  const hero = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const forced = new URLSearchParams(location.search).get('gl');
  if (forced === 'off') {
    canvas.hidden = true;
    if (video) video.hidden = true;
    return;
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, horizon = 0.56;

  function paintSky() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(2, Math.round(hero.clientWidth * dpr));
    H = Math.max(2, Math.round(hero.clientHeight * dpr));
    horizon = hero.clientWidth / hero.clientHeight < 0.9 ? 0.44 : 0.56;
    hero.style.setProperty('--horizon', (horizon * 100) + '%');
    canvas.width = W;
    canvas.height = H;

    const hy = Math.round(H * horizon);

    // Rich Atlantic dusk sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, hy);
    sky.addColorStop(0, '#070f26');
    sky.addColorStop(0.36, '#1a275c');
    sky.addColorStop(0.68, '#663f80');
    sky.addColorStop(0.88, '#de7166');
    sky.addColorStop(1, '#ffb67f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, hy + 8);

    // Warm sunset atmospheric bloom around the setting sun
    const sx = W * 0.7;
    const outerGlow = ctx.createRadialGradient(sx, hy, 0, sx, hy, Math.max(W, H) * 0.52);
    outerGlow.addColorStop(0, 'rgba(255, 224, 174, 0.92)');
    outerGlow.addColorStop(0.14, 'rgba(255, 176, 128, 0.44)');
    outerGlow.addColorStop(0.38, 'rgba(232, 118, 108, 0.16)');
    outerGlow.addColorStop(1, 'rgba(220, 100, 105, 0)');
    ctx.fillStyle = outerGlow;
    ctx.fillRect(0, 0, W, hy + 8);

    // Soft backlit dusk cloud wisps catching coral/gold light
    const clouds = [
      [0.24, 0.56, 0.24, 0.036, 'rgba(244, 152, 134, 0.12)'],
      [0.54, 0.46, 0.28, 0.032, 'rgba(255, 186, 146, 0.14)'],
      [0.78, 0.64, 0.22, 0.026, 'rgba(255, 214, 168, 0.18)'],
      [0.42, 0.74, 0.30, 0.024, 'rgba(255, 174, 136, 0.15)'],
      [0.86, 0.38, 0.18, 0.022, 'rgba(196, 126, 154, 0.10)'],
    ];
    for (const [cx, cy, rx, ry, color] of clouds) {
      const gx = W * cx, gy = hy * cy, r = W * rx;
      const cg = ctx.createRadialGradient(gx, gy, r * 0.06, gx, gy, r);
      cg.addColorStop(0, color);
      cg.addColorStop(1, 'rgba(255, 160, 130, 0)');
      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(1, (hy * ry) / r);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Solar disc melting into the Atlantic horizon
    const sunR = Math.max(9, H * 0.033);
    const disc = ctx.createRadialGradient(sx, hy, sunR * 0.15, sx, hy, sunR * 1.45);
    disc.addColorStop(0, 'rgba(255, 250, 236, 0.98)');
    disc.addColorStop(0.62, 'rgba(255, 232, 194, 0.92)');
    disc.addColorStop(1, 'rgba(255, 190, 142, 0)');
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(sx, hy + H * 0.008, sunR * 1.45, Math.PI, 0);
    ctx.fill();

    // Distant headland silhouette closing the cove on the left, softened by sea mist
    const headGrad = ctx.createLinearGradient(0, hy - H * 0.09, W * 0.37, hy);
    headGrad.addColorStop(0, '#0e0c24');
    headGrad.addColorStop(0.75, '#191434');
    headGrad.addColorStop(1, '#302044');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.moveTo(0, hy + 4);
    ctx.lineTo(0, hy - H * 0.072);
    ctx.bezierCurveTo(W * 0.05, hy - H * 0.088, W * 0.12, hy - H * 0.052, W * 0.2, hy - H * 0.032);
    ctx.bezierCurveTo(W * 0.27, hy - H * 0.018, W * 0.31, hy - H * 0.006, W * 0.37, hy + 4);
    ctx.closePath();
    ctx.fill();

    // Warm horizon mist veil unifying headland, sky, and ocean seam
    const mist = ctx.createLinearGradient(0, hy - H * 0.055, 0, hy + 6);
    mist.addColorStop(0, 'rgba(255, 182, 134, 0)');
    mist.addColorStop(1, 'rgba(255, 192, 146, 0.24)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, hy - H * 0.055, W, H * 0.055 + 6);

    // Seamless dusk-to-navy backdrop underneath the ocean video (prevents any flash before poster paint)
    const seaBase = ctx.createLinearGradient(0, hy, 0, H);
    seaBase.addColorStop(0, '#c88068');
    seaBase.addColorStop(0.06, '#382a46');
    seaBase.addColorStop(0.35, '#10203a');
    seaBase.addColorStop(1, '#071020');
    ctx.fillStyle = seaBase;
    ctx.fillRect(0, hy, W, H - hy);

    // Display headline set cleanly above the horizon
    const pad = Math.max(W * 0.045, 20 * dpr);
    const narrow = W / H < 0.9;
    let size = Math.min(W * (narrow ? 0.2 : 0.152), hy * (narrow ? 0.31 : 0.37));
    const lines = ['FIND YOUR', 'FIRST WAVE'];
    ctx.font = '400 ' + size + 'px Anton, Impact, "Arial Narrow", sans-serif';
    const widest = Math.max(...lines.map(l => ctx.measureText(l).width));
    if (widest > W - pad * 2) {
      size *= (W - pad * 2) / widest;
      ctx.font = '400 ' + size + 'px Anton, Impact, "Arial Narrow", sans-serif';
    }
    ctx.fillStyle = '#fff5eb';
    ctx.textBaseline = 'alphabetic';
    const b2 = hy - size * 0.075, b1 = b2 - size * 0.98;
    ctx.textAlign = 'left';
    ctx.fillText(lines[0], pad, b1);
    ctx.textAlign = narrow ? 'left' : 'right';
    ctx.fillText(lines[1], narrow ? pad : W - pad, b2);
  }

  let visible = true;
  function syncPlayback() {
    if (!video) return;
    if (reduce || !visible || document.hidden) {
      video.pause();
      if (reduce) video.currentTime = 0;
      return;
    }
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }

  paintSky();
  root.classList.add('has-sea');

  if (video) {
    video.muted = true;
    video.loop = true;
    if (reduce) {
      video.removeAttribute('autoplay');
      video.pause();
    } else {
      syncPlayback();
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }).observe(hero);
    document.addEventListener('visibilitychange', syncPlayback);
  }

  new ResizeObserver(paintSky).observe(hero);
  if (document.fonts && document.fonts.load) {
    document.fonts.load('400 120px Anton').then(paintSky, () => {});
  }
})();
