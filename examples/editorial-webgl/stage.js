// Kestrel Studio — Zero-dependency WebGL2 Ferrofluid + Emergent 3D Sculpture Stage
// Fallback chain: WebGL2 (GLSL ES 3.00) -> 2D Canvas -> CSS atmospheric backdrop.
// Supports ?gl=2d and ?gl=off for QA, pauses off-screen/hidden tabs, and freezes on prefers-reduced-motion.
(() => {
  const host = document.getElementById('stageHost');
  const hero = document.getElementById('hero');
  if (!host || !hero) return;

  const forced = new URLSearchParams(location.search).get('gl');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;';
  host.appendChild(canvas);

  // ---------- CPU damped ferrofluid heightfield (144x96, ~0.3ms/frame, RGBA8 universal) ----------
  const GW = 144, GH = 96, N = GW * GH;
  const h = new Float32Array(N), v = new Float32Array(N), hNext = new Float32Array(N);
  const simBytes = new Uint8Array(N * 4);

  function lift(nx, ny, radius, strength) {
    const cx = nx * GW, cy = ny * GH;
    const r = radius * GH, r2 = r * r;
    const x0 = Math.max(1, Math.floor(cx - r * 2.2)), x1 = Math.min(GW - 2, Math.ceil(cx + r * 2.2));
    const y0 = Math.max(1, Math.floor(cy - r * 2.2)), y1 = Math.min(GH - 2, Math.ceil(cy + r * 2.2));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        v[y * GW + x] += strength * Math.exp(-(dx * dx + dy * dy) / r2);
      }
    }
  }

  function stepFluid(dt, time, pointer, vel) {
    const c2 = 22.0;
    const damp = Math.exp(-2.6 * dt);
    lift(0.28 + Math.sin(time * 0.34) * 0.18, 0.34 + Math.cos(time * 0.27) * 0.14, 0.18, 0.24 * dt);
    lift(0.72 + Math.cos(time * 0.29) * 0.16, 0.64 + Math.sin(time * 0.39) * 0.12, 0.15, -0.18 * dt);
    const speed = Math.hypot(vel[0], vel[1]);
    if (speed > 0.0005) {
      lift(pointer[0], 1.0 - pointer[1], 0.11, Math.min(0.9, speed * 22.0));
    }
    for (let y = 1; y < GH - 1; y++) {
      const row = y * GW;
      for (let x = 1; x < GW - 1; x++) {
        const i = row + x;
        const lap = h[i - 1] + h[i + 1] + h[i - GW] + h[i + GW] - 4.0 * h[i];
        v[i] = (v[i] + lap * c2 * dt) * damp;
        hNext[i] = Math.max(-1.0, Math.min(1.0, h[i] + v[i] * dt));
      }
    }
    h.set(hNext);
    for (let i = 0; i < N; i++) {
      simBytes[i * 4]     = Math.max(0, Math.min(255, Math.round((h[i] * 0.5 + 0.5) * 255)));
      simBytes[i * 4 + 1] = Math.max(0, Math.min(255, Math.round((Math.tanh(v[i]) * 0.5 + 0.5) * 255)));
      simBytes[i * 4 + 2] = 128;
      simBytes[i * 4 + 3] = 255;
    }
  }

  // ---------- GLSL ES 3.00 Shaders ----------
  const VERT = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

  const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uSim;
uniform vec2  uRes, uPointer;
uniform float uTime, uPresence, uEnergy;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = rot * p * 2.03 + vec2(13.7, 29.1);
    a *= 0.5;
  }
  return s;
}
vec3 thinFilm(float ndv, float opd) {
  float phase = 6.28318 * (opd * sqrt(max(0.08, 1.0 - (1.0 - ndv * ndv) * 0.58)));
  vec3 irid = 0.5 + 0.5 * cos(phase + vec3(0.0, 2.094, 4.188));
  return pow(irid, vec3(1.6)) * 1.45;
}
vec3 studioEnv(vec3 R) {
  // Deep obsidian darkroom with razor-sharp overhead studio softbox strips
  vec3 base = vec3(0.003, 0.0035, 0.005);
  float topStrip = exp(-pow((R.y - 0.34) * 14.0, 2.0)) * 1.55;
  float midRibbon = exp(-pow((R.y + 0.22) * 16.0, 2.0)) * 1.25;
  float edgeHair = exp(-pow((abs(R.y) - 0.11) * 24.0, 2.0)) * 0.38;
  float keySpec = pow(max(0.0, dot(R, normalize(vec3(-0.26, 0.68, 0.68)))), 32.0) * 2.5;
  float rimSpec = pow(max(0.0, dot(R, normalize(vec3(0.48, -0.42, 0.76)))), 22.0) * 1.25;
  return base
    + vec3(0.92, 0.94, 1.00) * topStrip
    + vec3(0.80, 0.84, 0.94) * midRibbon
    + vec3(0.68, 0.72, 0.80) * edgeHair
    + vec3(1.00, 0.99, 0.98) * keySpec
    + vec3(0.76, 0.84, 1.00) * rimSpec;
}
float microFlecks(vec2 uv, vec3 N, vec3 V) {
  vec2 cell = floor(uv * 165.0);
  float rnd = hash21(cell);
  if (rnd < 0.982) return 0.0;
  vec2 f = fract(uv * 165.0) - 0.5;
  float mask = smoothstep(0.24, 0.03, length(f));
  float twinkle = 0.45 + 0.55 * sin(uTime * 1.1 + rnd * 92.0);
  return mask * twinkle * 0.72;
}
float fluidHeight(vec2 p) {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 simUv = clamp(p * vec2(0.5 / aspect, 0.5) + 0.5, 0.01, 0.99);
  float sim = (texture(uSim, simUv).r - 0.5) * 2.0;

  // Smooth silk-like obsidian waves with clean ribbon folds (never noisy mud)
  vec2 w = vec2(
    fbm(p * 0.72 + vec2(uTime * 0.05, -uTime * 0.035)),
    fbm(p * 0.82 + vec2(-uTime * 0.04, uTime * 0.055) + 3.7)
  );
  float ribbonA = sin(p.y * 2.55 + w.x * 3.3 + p.x * 0.58) * 0.24;
  float ribbonB = sin(p.y * 4.1 - w.y * 2.7 - p.x * 0.82) * 0.085;
  float baseWaves = sim * 0.28 + ribbonA + ribbonB;

  // Emergent sculpted obsidian-chrome monolith rising cleanly when awakened
  float sculpt = 0.0;
  if (uPresence > 0.001) {
    float pEase = smoothstep(0.0, 1.0, uPresence);
    vec2 c = p - vec2(0.0, 0.06) - (uPointer - 0.5) * vec2(0.14, -0.10);
    float r = length(c * vec2(1.24, 0.88));
    float angle = atan(c.y, c.x);
    // Crisp sculpted silhouette: smooth obsidian dome + beveled halo ridge + acoustic facets
    float dome = smoothstep(0.56, 0.06, r) * 0.62;
    float bevelRing = exp(-pow((r - 0.44) * 22.0, 2.0)) * (0.16 + 0.04 * cos(angle * 2.0));
    float innerLens = exp(-pow((r - 0.22) * 18.0, 2.0)) * (0.11 + 0.06 * sin(angle * 3.0 + uTime * 1.2));
    float pulse = 1.0 + uEnergy * 0.14 * sin(uTime * 8.5 + r * 14.0);
    sculpt = (dome + bevelRing + innerLens) * pulse * pEase;
    baseWaves *= mix(1.0, 0.55, pEase * smoothstep(0.75, 0.18, r));
  }
  return baseWaves + sculpt;
}
vec3 calcNormal(vec2 p) {
  vec2 e = vec2(0.004, 0.0);
  float dx = fluidHeight(p + e.xy) - fluidHeight(p - e.xy);
  float dy = fluidHeight(p + e.yx) - fluidHeight(p - e.yx);
  return normalize(vec3(-dx * 4.6, -dy * 4.6, 1.0));
}
vec3 filmicFinish(vec3 col, vec2 fc) {
  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
  col = clamp((col * (a * col + b)) / (col * (c * col + d) + e), 0.0, 1.0);
  col = pow(col, vec3(1.0 / 2.2));
  return clamp(col + (hash21(fc) - 0.5) / 255.0, 0.0, 1.0);
}
void main() {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0) * 2.0;
  vec3 ro = vec3(p * 0.90, 1.32);
  vec3 rd = normalize(vec3(p * 0.14, -1.0));
  float t = 0.0, prevT = 0.0;
  vec3 hitPos = ro;
  for (int i = 0; i < 18; i++) {
    vec3 q = ro + rd * t;
    if (q.z < fluidHeight(q.xy)) {
      float lo = prevT, hi = t;
      for (int j = 0; j < 4; j++) {
        float mid = 0.5 * (lo + hi);
        vec3 m = ro + rd * mid;
        if (m.z < fluidHeight(m.xy)) hi = mid; else lo = mid;
      }
      hitPos = ro + rd * (0.5 * (lo + hi));
      break;
    }
    prevT = t; t += 0.105; hitPos = q;
  }
  vec3 N = calcNormal(hitPos.xy);
  vec3 V = normalize(-rd);
  vec3 R = reflect(-V, N);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = 0.03 + 0.97 * pow(1.0 - ndv, 3.2);
  float slope = length(N.xy);

  // Pitch-obsidian mercury base + razor-sharp silver studio contours on wave crests
  vec3 env = studioEnv(R);
  vec3 col = mix(vec3(0.0025, 0.003, 0.0045), env, 0.10 + 0.90 * fresnel);

  // Vivid thin-film oil-slick iridescence concentrated along steep rims & awakened sculpture edges
  float hVal = fluidHeight(hitPos.xy);
  float steepRim = smoothstep(0.14, 0.64, slope);
  vec3 irid = thinFilm(ndv, 1.25 + hVal * 2.1 + uPresence * 1.1);
  float iridAmt = mix(0.22, 1.05, uPresence) * steepRim * smoothstep(-0.08, 0.34, hVal);
  col += irid * iridAmt;

  // Crisp metallic micro-flecks floating in the dark fluid
  col += vec3(0.86, 0.89, 0.96) * microFlecks(vUv * vec2(aspect, 1.0), N, V) * 0.34;

  float vig = smoothstep(1.62, 0.28, length((vUv - 0.5) * vec2(1.05, 1.22)));
  col *= mix(0.35, 1.0, vig);
  fragColor = vec4(filmicFinish(col, gl_FragCoord.xy), 1.0);
}`;

  // ---------- WebGL2 Lifecycle + 3-Step Fallback ----------
  let gl = null, prog = null, vao = null, simTex = null, u = {};
  let mode = 'css', running = false, visible = true, rafId = 0;
  let quality = 1.0, W = 2, H = 2, last = 0, sampled = 0, slowFrames = 0;
  const pointer = [0.5, 0.5], target = [0.5, 0.5], vel = [0, 0];
  let presence = 0, presenceTarget = 0, energy = 0, energyTarget = 0;
  const t0 = performance.now();

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function initGL() {
    gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 unavailable');
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    simTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, simTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, GW, GH, 0, gl.RGBA, gl.UNSIGNED_BYTE, simBytes);
    ['uSim', 'uRes', 'uPointer', 'uTime', 'uPresence', 'uEnergy'].forEach(k => {
      u[k] = gl.getUniformLocation(prog, k);
    });
    mode = 'gl';
  }

  function draw2D(c) {
    const ctx = c.getContext('2d');
    if (!ctx) { c.hidden = true; mode = 'css'; return; }
    ctx.fillStyle = '#07080c';
    ctx.fillRect(0, 0, W, H);
    const g1 = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.04, W * 0.5, H * 0.5, W * 0.45);
    g1.addColorStop(0, 'rgba(130, 150, 195, 0.24)');
    g1.addColorStop(0.55, 'rgba(26, 30, 42, 0.35)');
    g1.addColorStop(1, 'rgba(6, 7, 10, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(244, 243, 240, 0.22)';
    ctx.lineWidth = Math.max(1.5, H * 0.0022);
    ctx.beginPath();
    for (let x = 0; x <= W; x += 8) {
      const y = H * 0.56 + Math.sin(x * 0.0055) * H * 0.045 + Math.cos(x * 0.011) * H * 0.02;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function fallback2D() {
    running = false; cancelAnimationFrame(rafId);
    const next = canvas.cloneNode(false);
    canvas.replaceWith(next);
    next.width = W; next.height = H;
    mode = '2d';
    draw2D(next);
  }

  function renderFrame(now, dt, isStatic) {
    const elapsed = isStatic ? 6.4 : (now - t0) / 1000;
    const prevX = pointer[0], prevY = pointer[1];
    pointer[0] += (target[0] - pointer[0]) * 0.08;
    pointer[1] += (target[1] - pointer[1]) * 0.08;
    vel[0] = pointer[0] - prevX; vel[1] = pointer[1] - prevY;
    presence += (presenceTarget - presence) * (isStatic ? 1.0 : Math.min(1, dt * 3.8));
    energy += (energyTarget - energy) * (isStatic ? 1.0 : Math.min(1, dt * 6.0));
    stepFluid(dt, elapsed, pointer, vel);
    gl.viewport(0, 0, W, H);
    gl.useProgram(prog);
    gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, simTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RGBA, gl.UNSIGNED_BYTE, simBytes);
    gl.uniform1i(u.uSim, 0);
    gl.uniform2f(u.uRes, W, H);
    gl.uniform2f(u.uPointer, pointer[0], pointer[1]);
    gl.uniform1f(u.uTime, elapsed);
    gl.uniform1f(u.uPresence, presence);
    gl.uniform1f(u.uEnergy, energy);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75) * quality;
    W = Math.max(2, Math.round(host.clientWidth * dpr));
    H = Math.max(2, Math.round(host.clientHeight * dpr));
    canvas.width = W; canvas.height = H;
    if (mode === 'gl' && gl && !gl.isContextLost()) renderFrame(performance.now(), 0.016, reduce);
    else if (mode === '2d') draw2D(canvas);
  }

  function tick(now) {
    if (!running || mode !== 'gl') return;
    const dt = last ? Math.min(0.04, (now - last) / 1000) : 0.016;
    try { renderFrame(now, dt, false); } catch { fallback2D(); return; }
    if (last && now - last < 1000) {
      sampled++;
      if (now - last > 50) slowFrames++;
      if (sampled >= 24) {
        if (slowFrames > 12) {
          if (quality > 0.55) { quality = 0.5; resize(); } else { fallback2D(); return; }
        }
        sampled = 0; slowFrames = 0;
      }
    }
    last = now;
    rafId = requestAnimationFrame(tick);
  }

  function syncRun() {
    const next = mode === 'gl' && !reduce && visible && !document.hidden;
    if (next === running) return;
    running = next;
    if (running) { last = 0; rafId = requestAnimationFrame(tick); }
    else cancelAnimationFrame(rafId);
  }

  const modeChip = document.getElementById('modeChip');
  function updateModeChip() {
    if (!modeChip) return;
    if (mode === 'gl') modeChip.textContent = reduce ? '[ WebGL2 · Reduced motion ]' : '[ WebGL2 · 60 FPS ]';
    else if (mode === '2d') modeChip.textContent = '[ 2D Canvas fallback ]';
    else modeChip.textContent = '[ Static CSS stage ]';
  }

  // Boot
  if (forced === 'off') {
    canvas.hidden = true; mode = 'css';
  } else if (forced === '2d') {
    resize(); fallback2D();
  } else {
    try {
      initGL();
      for (let i = 0; i < 8; i++) stepFluid(0.016, i * 0.1, pointer, [0, 0]);
      resize();
      syncRun();
    } catch {
      resize(); fallback2D();
    }
  }
  updateModeChip();

  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    target[0] = (e.clientX - r.left) / Math.max(1, r.width);
    target[1] = (e.clientY - r.top) / Math.max(1, r.height);
  });
  hero.addEventListener('pointerleave', () => { target[0] = 0.5; target[1] = 0.5; });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); fallback2D(); });
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; syncRun(); }).observe(hero);
  document.addEventListener('visibilitychange', syncRun);

  // ---------- Interactive UI Wiring ----------
  const STATEMENT = 'We design autonomous software and AI instruments: clear architecture, tactile controls, and systems engineered in code.';
  const ANSWERS = [
    { k: ['shader', 'webgl', 'fluid', '3d'], a: 'This hero runs a zero-dependency WebGL2 GLSL ES 3.00 heightfield raymarcher over a damped 144×96 fluid grid, lit with studio contour bands, thin-film interference, and ACES filmic tone mapping.' },
    { k: ['veldt', 'grid', 'energy'], a: 'Veldt is a grid dispatch workspace we designed for European battery operators: live substation telemetry, automated bidding guardrails, and sub-second manual override.' },
    { k: ['helio', 'medical', 'clinical'], a: 'Helio pairs clinicians with triage summaries inside a fixed three-column workspace — zero floating modals over patient vitals, backed by a 140-token light/dark system.' },
    { k: ['contact', 'hire', 'zurich', 'studio'], a: 'Kestrel Systems is a fictional reference studio in Zurich built to demonstrate Direction 11 + craft-webgl in the UI Design Skill.' },
  ];

  const statementEl = document.getElementById('heroStatement');
  const labelEl = document.getElementById('heroLabelText');
  const orbTitleEl = document.getElementById('orbTitle');
  const orbBtn = document.getElementById('orbBtn');
  const askForm = document.getElementById('askForm');
  const askInput = document.getElementById('askInput');
  const stopBtn = document.getElementById('stopBtn');
  let awake = false, energyTimer = 0;

  function setAwake(on, customQuery) {
    awake = on;
    hero.classList.toggle('is-awake', on);
    presenceTarget = on ? 1.0 : 0.0;
    if (on) {
      labelEl.textContent = 'Sculpture awake · Interactive stage';
      orbTitleEl.textContent = 'Sculpture active';
      replyTo(customQuery || 'Ask about the WebGL2 shader, Veldt, Helio, or how this studio monograph is structured.');
      if (reduce && mode === 'gl') renderFrame(performance.now(), 0.016, true);
      askInput.focus();
    } else {
      energyTarget = 0;
      labelEl.textContent = 'Statement';
      orbTitleEl.textContent = 'Wake the sculpture';
      statementEl.textContent = STATEMENT;
      if (reduce && mode === 'gl') renderFrame(performance.now(), 0.016, true);
    }
  }

  function replyTo(text) {
    const q = text.toLowerCase();
    const hit = ANSWERS.find(x => x.k.some(w => q.includes(w)));
    statementEl.textContent = hit ? hit.a : text;
    energyTarget = 0.85;
    clearTimeout(energyTimer);
    energyTimer = setTimeout(() => { energyTarget = 0.15; }, 1800);
  }

  orbBtn.addEventListener('click', () => setAwake(!awake));
  stopBtn.addEventListener('click', () => setAwake(false));
  askForm.addEventListener('submit', e => {
    e.preventDefault();
    const q = askInput.value.trim();
    if (!q) return;
    askInput.value = '';
    const hit = ANSWERS.find(x => x.k.some(w => q.toLowerCase().includes(w)));
    replyTo(hit ? hit.a : 'We pair real-time WebGL2 craft with restrained Swiss editorial structure — try asking about "shader", "Veldt", or "Helio".');
  });

  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'BUTTON', 'A'].includes(document.activeElement?.tagName) && window.scrollY < window.innerHeight * 0.6 && !deckEl.classList.contains('open')) {
      e.preventDefault();
      setAwake(!awake);
    }
  });

  // Expandable archive ledger (P14)
  const archiveBtn = document.getElementById('archiveBtn');
  const extraRows = document.querySelectorAll('.ledger-row[data-extra]');
  let archiveOpen = false;
  archiveBtn.addEventListener('click', () => {
    archiveOpen = !archiveOpen;
    extraRows.forEach(r => r.classList.toggle('is-hidden', !archiveOpen));
    archiveBtn.setAttribute('aria-expanded', String(archiveOpen));
    archiveBtn.textContent = archiveOpen ? 'Show fewer ↑' : 'Full archive (10) ↓';
  });

  // Theme switch (Dark / Paper)
  const themeBtn = document.getElementById('themeSwitch');
  themeBtn.addEventListener('click', () => {
    const isPaper = document.documentElement.getAttribute('data-theme') === 'paper';
    document.documentElement.setAttribute('data-theme', isPaper ? 'dark' : 'paper');
    themeBtn.setAttribute('aria-checked', String(isPaper));
  });

  // Mobile drawer
  const mobBtn = document.getElementById('mobMenuBtn');
  const mobDrawer = document.getElementById('mobDrawer');
  mobBtn.addEventListener('click', () => {
    const open = mobDrawer.classList.toggle('open');
    mobBtn.setAttribute('aria-expanded', String(open));
  });

  // Floating contextual pill on scroll
  const floatPill = document.getElementById('floatPill');
  const floatBubble = document.getElementById('floatBubble');
  const floatOrb = document.getElementById('floatOrb');
  window.addEventListener('scroll', () => {
    floatPill.classList.toggle('show', window.scrollY > window.innerHeight * 0.7);
  }, { passive: true });
  [floatBubble, floatOrb].forEach(el => el.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    setAwake(true, 'shader');
  }));

  // Fullscreen Presentation Deck
  const SLIDES = [
    { k: '01 · Overview', t: 'Kestrel Systems', p: 'Zurich product design and creative-engineering practice building calm control surfaces for complex autonomous systems.' },
    { k: '02 · WebGL2 Craft', t: 'Real physics, never fake glass', p: 'Every immersive hero compiles zero-dependency GLSL ES 3.00 with adaptive GPU throttling, off-screen pausing, and a 3-step fallback chain.' },
    { k: '03 · Veldt Grid', t: 'Sub-second battery dispatch', p: 'Unified 140 substations into one high-contrast operator cockpit with plain-language safety rules.' },
    { k: '04 · Helio Triage', t: 'Zero modals over patient vitals', p: 'Three-panel clinical supervision layout backed by 140 semantic light/dark color tokens.' },
    { k: '05 · Orbis Audio', t: 'Hardware-caliper mastering', p: 'Optical refractive visualizer paired with tactile rotary dials and keyboard-first stem controls.' },
    { k: '06 · Close', t: 'Let’s build something durable.', p: 'hello@kestrel-studio.example · Zurich, CH' },
  ];
  const deckEl = document.getElementById('deck');
  const deckKicker = document.getElementById('deckKicker');
  const deckTitle = document.getElementById('deckTitle');
  const deckCopy = document.getElementById('deckCopy');
  const deckCount = document.getElementById('deckCount');
  const deckSegs = document.getElementById('deckSegs');
  let slideIdx = 0;

  function renderSlide() {
    const s = SLIDES[slideIdx];
    deckKicker.textContent = s.k;
    deckTitle.textContent = s.t;
    deckCopy.textContent = s.p;
    deckCount.textContent = `${String(slideIdx + 1).padStart(2, '0')} / ${String(SLIDES.length).padStart(2, '0')}`;
    deckSegs.innerHTML = SLIDES.map((_, i) => `<span class="deck-seg ${i <= slideIdx ? 'on' : ''}"></span>`).join('');
  }
  function openDeck() { slideIdx = 0; renderSlide(); deckEl.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeDeck() { deckEl.classList.remove('open'); document.body.style.overflow = ''; }

  document.querySelectorAll('[data-open-deck]').forEach(b => b.addEventListener('click', openDeck));
  document.getElementById('deckClose').addEventListener('click', closeDeck);
  document.getElementById('deckPrev').addEventListener('click', () => { slideIdx = Math.max(0, slideIdx - 1); renderSlide(); });
  document.getElementById('deckNext').addEventListener('click', () => { slideIdx = Math.min(SLIDES.length - 1, slideIdx + 1); renderSlide(); });
  document.addEventListener('keydown', e => {
    if (!deckEl.classList.contains('open')) return;
    if (e.key === 'Escape') closeDeck();
    if (e.key === 'ArrowRight') { slideIdx = Math.min(SLIDES.length - 1, slideIdx + 1); renderSlide(); }
    if (e.key === 'ArrowLeft') { slideIdx = Math.max(0, slideIdx - 1); renderSlide(); }
  });
})();
