// Southline hero: draws the Atlantic dusk sky, clouds, sun, headland, and headline once
// on a crisp static canvas, and builds layered illustrated SVG surf waves animated purely
// with lightweight GPU-composited CSS transforms (zero WebGL, zero JS loop, zero video).
// Automatically pauses off-screen and freezes under prefers-reduced-motion.
(() => {
  const root = document.documentElement;
  if (root.dataset.layout === 'baseline') return;
  const canvas = document.getElementById('sea');
  const wavesHost = document.getElementById('sea-waves');
  if (!canvas || !wavesHost) return;
  const hero = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (new URLSearchParams(location.search).get('gl') === 'off') {
    canvas.hidden = true;
    wavesHost.hidden = true;
    return;
  }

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
    ctx.fillRect(0, 0, W, hy + 4);

    // Warm sunset atmospheric bloom around the setting sun
    const sx = W * 0.7;
    const outerGlow = ctx.createRadialGradient(sx, hy, 0, sx, hy, Math.max(W, H) * 0.52);
    outerGlow.addColorStop(0, 'rgba(255, 224, 174, 0.92)');
    outerGlow.addColorStop(0.14, 'rgba(255, 176, 128, 0.44)');
    outerGlow.addColorStop(0.38, 'rgba(232, 118, 108, 0.16)');
    outerGlow.addColorStop(1, 'rgba(220, 100, 105, 0)');
    ctx.fillStyle = outerGlow;
    ctx.fillRect(0, 0, W, hy + 4);

    // Soft backlit dusk cloud bands catching coral/gold light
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

    // Distant coastal headland silhouette closing the cove on the left
    const headGrad = ctx.createLinearGradient(0, hy - H * 0.09, W * 0.37, hy);
    headGrad.addColorStop(0, '#0e0c24');
    headGrad.addColorStop(0.75, '#191434');
    headGrad.addColorStop(1, '#302044');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.moveTo(0, hy + 2);
    ctx.lineTo(0, hy - H * 0.072);
    ctx.bezierCurveTo(W * 0.05, hy - H * 0.088, W * 0.12, hy - H * 0.052, W * 0.2, hy - H * 0.032);
    ctx.bezierCurveTo(W * 0.27, hy - H * 0.018, W * 0.31, hy - H * 0.006, W * 0.37, hy + 2);
    ctx.closePath();
    ctx.fill();

    // Warm horizon mist veil unifying headland and dusk sky
    const mist = ctx.createLinearGradient(0, hy - H * 0.055, 0, hy + 2);
    mist.addColorStop(0, 'rgba(255, 182, 134, 0)');
    mist.addColorStop(1, 'rgba(255, 192, 146, 0.22)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, hy - H * 0.055, W, H * 0.055 + 2);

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

  // Generate C1-continuous, asymmetric trochoidal surf-wave Bezier paths tiled cleanly across [0..2880]
  function buildWavePaths(cfg) {
    const W_TILE = 1440, STEPS = 30, dx = W_TILE / STEPS;
    const evalY = x => {
      const t = (x / W_TILE) * Math.PI * 2;
      const w1 = Math.sin(cfg.k1 * t + cfg.p1 - cfg.skew * Math.sin(cfg.k1 * t + cfg.p1));
      const w2 = Math.sin(cfg.k2 * t + cfg.p2 - cfg.skew * 0.65 * Math.sin(cfg.k2 * t + cfg.p2));
      const w3 = Math.sin(cfg.k3 * t + cfg.p3);
      return cfg.y - (cfg.a1 * w1 + cfg.a2 * w2 + cfg.a3 * w3);
    };
    const evalDY = x => (evalY(x + 0.05) - evalY(x - 0.05)) / 0.1;
    const pts = [];
    for (let i = 0; i <= STEPS * 2; i++) {
      const x = i * dx;
      pts.push([x, evalY(x), evalDY(x)]);
    }
    let crest = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0, m0] = pts[i];
      const [x1, y1, m1] = pts[i + 1];
      crest += ` C ${(x0 + dx / 3).toFixed(1)},${(y0 + m0 * dx / 3).toFixed(1)} ${(x1 - dx / 3).toFixed(1)},${(y1 - m1 * dx / 3).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
    }
    // Soft organic highlight ribbon hugging ONLY the upper crests (thicker at peaks, fading to 0 in troughs!)
    const upperPts = [], lowerPts = [];
    const lipH = cfg.lip || 12;
    for (let i = 0; i <= STEPS * 2; i++) {
      const [x, y] = pts[i];
      const crestness = Math.max(0, Math.min(1, (cfg.y - y) / Math.max(1, cfg.a1 + cfg.a2)));
      const thickness = lipH * Math.pow(crestness, 1.45);
      upperPts.push([x, y]);
      lowerPts.push([x, y + thickness]);
    }
    let lip = `M ${upperPts[0][0].toFixed(1)},${upperPts[0][1].toFixed(1)}`;
    for (let i = 1; i < upperPts.length; i++) lip += ` L ${upperPts[i][0].toFixed(1)},${upperPts[i][1].toFixed(1)}`;
    for (let i = lowerPts.length - 1; i >= 0; i--) lip += ` L ${lowerPts[i][0].toFixed(1)},${lowerPts[i][1].toFixed(1)}`;
    lip += ' Z';

    const body = `${crest} L ${W_TILE * 2},420 L 0,420 Z`;
    return { body, lip };
  }

  function mountWaves() {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs) => {
      const node = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      return node;
    };

    // Illustrated horizontal sunset light reflections gliding under the sun (x = 70%)
    const shimmers = [
      { y: '1.8%',  w: '26%', h: '2.5px', a: '0.78', z: 10, dur: '5.4s', delay: '-0.8s' },
      { y: '5.0%',  w: '21%', h: '2.2px', a: '0.62', z: 10, dur: '6.6s', delay: '-3.1s' },
      { y: '9.2%',  w: '16%', h: '2.0px', a: '0.46', z: 10, dur: '7.5s', delay: '-1.9s' },
      { y: '14.4%', w: '12%', h: '1.8px', a: '0.36', z: 10, dur: '6.1s', delay: '-4.2s' },
      { y: '21.0%', w: '8.5%', h: '1.6px', a: '0.26', z: 10, dur: '7.0s', delay: '-2.4s' },
    ];
    for (const s of shimmers) {
      const bar = document.createElement('span');
      bar.className = 'wave-shimmer';
      bar.style.cssText = `--y:${s.y};--w:${s.w};--h:${s.h};--a:${s.a};--z:${s.z};--dur:${s.dur};--delay:${s.delay}`;
      wavesHost.appendChild(bar);
    }

    // 7 painterly illustrated Atlantic swell layers in true perspective spacing (tight near horizon -> bold foreground)
    const layers = [
      {
        id: 'w1', z: 2, y: 16, a1: 4.2, a2: 2.0, a3: 0.9, k1: 2, k2: 3, k3: 5, p1: 0.4, p2: 1.6, p3: 0.8, skew: 0.28,
        stops: [['0%', '#a55c6e'], ['36%', '#643d67'], ['100%', '#362d5a']],
        lip: 5, lipColor: 'rgba(255, 212, 168, 0.34)',
        dir: 'wave-drift-l', speed: '44s', delay: '-6s', bob: '10.5s', bobDelay: '-2s', amp: '1.5px',
      },
      {
        id: 'w2', z: 3, y: 40, a1: 6.8, a2: 3.2, a3: 1.3, k1: 2, k2: 3, k3: 5, p1: 2.0, p2: 0.5, p3: 2.3, skew: 0.34,
        stops: [['0%', '#563c67'], ['40%', '#2d2f5a'], ['100%', '#1b264a']],
        lip: 7, lipColor: 'rgba(255, 190, 152, 0.26)',
        dir: 'wave-drift-r', speed: '34s', delay: '-15s', bob: '9.2s', bobDelay: '-4.2s', amp: '2px',
      },
      {
        id: 'w3', z: 4, y: 74, a1: 10.5, a2: 4.8, a3: 1.8, k1: 2, k2: 3, k3: 5, p1: 3.4, p2: 2.1, p3: 1.1, skew: 0.38,
        stops: [['0%', '#273a61'], ['44%', '#192f52'], ['100%', '#11223d']],
        lip: 9, lipColor: 'rgba(255, 186, 148, 0.20)',
        dir: 'wave-drift-l', speed: '26s', delay: '-9s', bob: '8.4s', bobDelay: '-1.3s', amp: '2.5px',
      },
      {
        id: 'w4', z: 5, y: 118, a1: 14.5, a2: 6.4, a3: 2.2, k1: 2, k2: 3, k3: 5, p1: 1.0, p2: 3.8, p3: 2.7, skew: 0.42,
        stops: [['0%', '#1c546e'], ['36%', '#133955'], ['100%', '#0e223b']],
        lip: 12, lipColor: 'rgba(132, 214, 216, 0.24)',
        dir: 'wave-drift-r', speed: '20s', delay: '-11s', bob: '7.5s', bobDelay: '-3.5s', amp: '3.5px',
      },
      {
        id: 'w5', z: 6, y: 174, a1: 19.5, a2: 8.5, a3: 2.8, k1: 2, k2: 3, k3: 5, p1: 2.6, p2: 1.0, p3: 0.3, skew: 0.46,
        stops: [['0%', '#1d7588'], ['22%', '#14536b'], ['62%', '#0e304b'], ['100%', '#0b182c']],
        lip: 16, lipColor: 'rgba(246, 241, 233, 0.32)',
        dir: 'wave-drift-l', speed: '15.5s', delay: '-4s', bob: '6.7s', bobDelay: '-0.9s', amp: '4px',
      },
      {
        id: 'w6', z: 7, y: 242, a1: 21.0, a2: 9.0, a3: 2.6, k1: 2, k2: 3, k3: 5, p1: 4.5, p2: 2.8, p3: 1.9, skew: 0.42,
        stops: [['0%', '#134c64'], ['34%', '#0e2c46'], ['100%', '#0b1424']],
        lip: 13, lipColor: 'rgba(210, 236, 238, 0.20)',
        dir: 'wave-drift-r', speed: '12s', delay: '-7s', bob: '6.0s', bobDelay: '-2.6s', amp: '4px',
      },
      {
        id: 'w7', z: 8, y: 316, a1: 17.0, a2: 7.2, a3: 2.0, k1: 2, k2: 3, k3: 5, p1: 0.7, p2: 4.1, p3: 3.0, skew: 0.34,
        stops: [['0%', '#0e243e'], ['45%', '#0b172b'], ['100%', '#0b1424']],
        lip: 9, lipColor: 'rgba(130, 198, 214, 0.12)',
        dir: 'wave-drift-l', speed: '9.5s', delay: '-2s', bob: '5.4s', bobDelay: '-1.8s', amp: '3px',
      },
    ];

    for (const cfg of layers) {
      const { body, lip } = buildWavePaths(cfg);
      const wrap = document.createElement('div');
      wrap.className = 'wave-layer';
      wrap.style.setProperty('--z', cfg.z);

      const heave = document.createElement('div');
      heave.className = 'wave-heave';
      heave.style.cssText = `--bob:${cfg.bob};--bob-delay:${cfg.bobDelay};--amp:${cfg.amp}`;

      const track = document.createElement('div');
      track.className = 'wave-track';
      track.style.cssText = `--dir:${cfg.dir};--speed:${cfg.speed};--delay:${cfg.delay}`;

      const svg = el('svg', { viewBox: '0 0 2880 400', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
      const defs = el('defs', {});
      const grad = el('linearGradient', { id: 'grad-' + cfg.id, x1: '0', y1: '0', x2: '0', y2: '1' });
      for (const [offset, color] of cfg.stops) grad.appendChild(el('stop', { offset, 'stop-color': color }));
      defs.appendChild(grad);
      svg.appendChild(defs);

      svg.appendChild(el('path', { d: body, fill: `url(#grad-${cfg.id})` }));
      svg.appendChild(el('path', { d: lip, fill: cfg.lipColor }));

      track.appendChild(svg);
      heave.appendChild(track);
      wrap.appendChild(heave);
      wavesHost.appendChild(wrap);
    }

    // Stationary warm sunset light wash warming wave crests directly beneath the sun (x = 70%)
    const glow = document.createElement('div');
    glow.className = 'wave-sun-glow';
    wavesHost.appendChild(glow);
  }

  paintSky();
  mountWaves();
  root.classList.add('has-sea');

  // Pause CSS animations automatically when scrolled past the hero or when tab is hidden
  let visible = true;
  const syncPause = () => hero.classList.toggle('is-paused', !visible || document.hidden);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncPause(); }).observe(hero);
  document.addEventListener('visibilitychange', syncPause);

  new ResizeObserver(paintSky).observe(hero);
  if (document.fonts && document.fonts.load) {
    document.fonts.load('400 120px Anton').then(paintSky, () => {});
  }
})();
