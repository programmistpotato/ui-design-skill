// Maren Audio Field-01 — Real-Time WebGL2 Cymatic Ferrofluid Acoustic Resonator
// Zero-dependency GLSL ES 3.00 heightfield raymarch + Chladni standing-wave interference + thin-film optics.
// 3-step fallback: WebGL2 -> 2D Canvas -> CSS backdrop. Freezes cleanly under prefers-reduced-motion.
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

  const PATCHES = [
    { id: 'sub', name: 'Subharmonic 48 Hz', hz: 48.0, m: 3.0, n: 2.0, freq: 96, copy: 'Deep iron-core standing wave tuned to 48 Hz with slow magnetic decay across the liquid plate.' },
    { id: 'glass', name: 'Glass Harmonics', hz: 216.0, m: 5.0, n: 3.0, freq: 216, copy: 'Crystalline fifths carving sharp hexagonal Chladni nodes with high-dispersion thin-film edges.' },
    { id: 'brass', name: 'Brushed Brass', hz: 144.0, m: 4.0, n: 2.0, freq: 144, copy: 'Warm asymmetric overtones driven through an analog wavefolder and copper-tinted specular rim.' },
    { id: 'tape', name: 'Tape Drift', hz: 72.4, m: 2.0, n: 4.0, freq: 110, copy: 'Detuned dual-oscillator flutter creating slow breathing crests and quiet suspended flecks.' },
  ];

  // ---------- 144x96 Damped Fluid Plate Simulation ----------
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
    const c2 = 24.0;
    const damp = Math.exp(-2.5 * dt);
    lift(0.24 + Math.sin(time * 0.36) * 0.16, 0.36 + Math.cos(time * 0.28) * 0.14, 0.18, 0.25 * dt);
    lift(0.76 + Math.cos(time * 0.31) * 0.14, 0.62 + Math.sin(time * 0.42) * 0.12, 0.15, -0.20 * dt);
    const speed = Math.hypot(vel[0], vel[1]);
    if (speed > 0.0005) lift(pointer[0], 1.0 - pointer[1], 0.10, Math.min(0.95, speed * 24.0));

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

  // ---------- GLSL ES 3.00 Cymatic Ferrofluid Resonator ----------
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
uniform vec2  uRes, uPointer, uHarmonics;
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
    p = rot * p * 2.02 + vec2(11.3, 27.9);
    a *= 0.5;
  }
  return s;
}
vec3 thinFilm(float ndv, float opd) {
  float phase = 6.28318 * (opd * sqrt(max(0.08, 1.0 - (1.0 - ndv * ndv) * 0.58)));
  vec3 irid = 0.5 + 0.5 * cos(phase + vec3(0.0, 2.094, 4.188));
  return pow(irid, vec3(1.55)) * 1.65;
}
vec3 studioEnv(vec3 R) {
  // Deep pitch-obsidian darkroom + crisp silver softbox strips & warm copper rim
  vec3 base = vec3(0.002, 0.0024, 0.0036);
  float topStrip  = exp(-pow((R.y - 0.36) * 12.5, 2.0)) * 1.55;
  float lowStrip  = exp(-pow((R.y + 0.28) * 14.5, 2.0)) * 1.05;
  float copperRim = pow(max(0.0, dot(R, normalize(vec3(0.62, -0.28, 0.73)))), 18.0) * 1.55;
  float coolKey   = pow(max(0.0, dot(R, normalize(vec3(-0.36, 0.68, 0.63)))), 28.0) * 2.15;
  return base
    + vec3(0.95, 0.96, 1.00) * topStrip
    + vec3(0.76, 0.82, 0.96) * lowStrip
    + vec3(1.00, 0.56, 0.32) * copperRim
    + vec3(0.96, 0.98, 1.00) * coolKey;
}
float microFlecks(vec2 uv) {
  vec2 cell = floor(uv * 168.0);
  float rnd = hash21(cell);
  if (rnd < 0.984) return 0.0;
  vec2 f = fract(uv * 168.0) - 0.5;
  float mask = smoothstep(0.24, 0.03, length(f));
  return mask * (0.45 + 0.55 * sin(uTime * 1.2 + rnd * 88.0)) * 0.55;
}
float plateHeight(vec2 p) {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 simUv = clamp(p * vec2(0.5 / aspect, 0.5) + 0.5, 0.01, 0.99);
  float sim = (texture(uSim, simUv).r - 0.5) * 2.0;

  // Flowing obsidian velvet silk backdrop
  vec2 w = vec2(fbm(p * 0.72 + vec2(uTime * 0.055, -uTime * 0.038)),
                fbm(p * 0.82 + vec2(-uTime * 0.042, uTime * 0.052) + 4.1));
  float ribbon = sin(p.y * 2.4 + w.x * 3.1 + p.x * 0.58) * 0.12
               + sin(p.y * 4.1 - w.y * 2.4 - p.x * 0.72) * 0.05;

  // Commanding 3D Cymatic Ferrofluid Acoustic Resonator centered above hero copy
  vec2 c = p - vec2(0.0, 0.16) - (uPointer - 0.5) * vec2(0.14, -0.10);
  float r = length(c * vec2(1.0, 1.04));
  float ang = atan(c.y, c.x);
  float env = exp(-r * r * 3.1);
  float mask = smoothstep(0.90, 0.16, r);
  float radialSafe = smoothstep(0.08, 0.30, r);
  float m = uHarmonics.x;
  float n = uHarmonics.y;

  // Smooth central mercury dome surrounded by sculpted harmonic lobes (zero center pinch)
  float chladni = (cos(m * ang + uTime * 0.52) * sin(n * r * 5.8 - uTime * (1.25 + uEnergy * 1.5))
                + 0.55 * sin(n * ang - uTime * 0.34) * cos(m * r * 4.6)) * radialSafe;
  float petals = cos(m * ang + sin(r * 4.8 - uTime * 0.85) * 0.75) * exp(-pow((r - 0.38) * 4.4, 2.0)) * radialSafe;
  float ringOuter = exp(-pow((r - 0.56) * 9.5, 2.0)) * 0.24;
  float ringMid   = exp(-pow((r - 0.30) * 10.5, 2.0)) * 0.22;
  float coreDome  = exp(-r * r * 9.5) * (0.48 + 0.09 * sin(uTime * 3.0));
  float presence  = mix(0.65, 1.02, smoothstep(0.0, 1.0, uPresence));
  float membrane  = (coreDome + ringOuter + ringMid + petals * 0.22 + chladni * 0.14 * (0.72 + uEnergy * 0.65)) * (0.32 + 0.68 * env) * mask * presence;

  return sim * 0.18 + ribbon * mix(0.75, 0.22, mask * env) + membrane;
}
vec3 calcNormal(vec2 p) {
  vec2 e = vec2(0.005, 0.0);
  float dx = plateHeight(p + e.xy) - plateHeight(p - e.xy);
  float dy = plateHeight(p + e.yx) - plateHeight(p - e.yx);
  return normalize(vec3(-dx * 7.8, -dy * 7.8, 1.0));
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
  vec3 ro = vec3(p * 0.90, 1.45);
  vec3 rd = normalize(vec3(p * 0.14, -1.0));
  float t = 0.0, prevT = 0.0;
  vec3 hitPos = ro;
  for (int i = 0; i < 20; i++) {
    vec3 q = ro + rd * t;
    if (q.z < plateHeight(q.xy)) {
      float lo = prevT, hi = t;
      for (int j = 0; j < 4; j++) {
        float mid = 0.5 * (lo + hi);
        vec3 m = ro + rd * mid;
        if (m.z < plateHeight(m.xy)) hi = mid; else lo = mid;
      }
      hitPos = ro + rd * (0.5 * (lo + hi));
      break;
    }
    prevT = t; t += 0.10; hitPos = q;
  }
  vec3 N = calcNormal(hitPos.xy);
  vec3 V = normalize(-rd);
  vec3 R = reflect(-V, N);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = 0.03 + 0.97 * pow(1.0 - ndv, 3.0);
  float slope = length(N.xy);

  vec3 envCol = studioEnv(R);
  vec3 col = mix(vec3(0.002, 0.0025, 0.004), envCol, 0.10 + 0.90 * fresnel);

  // Thin-film iridescent oil-slick + warm copper specular shimmer strictly on steep sculpted rims
  float hVal = plateHeight(hitPos.xy);
  float steep = smoothstep(0.18, 0.66, slope);
  vec3 irid = thinFilm(ndv, 1.15 + hVal * 2.2 + uPresence * 0.75);
  vec3 copperTint = mix(vec3(0.98, 0.52, 0.28), irid, 0.72);
  col += copperTint * mix(0.42, 0.78, uPresence) * steep * smoothstep(0.02, 0.36, hVal);

  // Crisp controlled studio glints on harmonic crests
  float spec = pow(max(0.0, dot(R, normalize(vec3(-0.25, 0.55, 0.80)))), 36.0);
  col += vec3(0.96, 0.95, 0.98) * spec * smoothstep(0.10, 0.45, hVal) * 0.85;

  // Suspended metallic dust flecks
  col += vec3(0.92, 0.90, 0.96) * microFlecks(vUv * vec2(aspect, 1.0)) * 0.28;

  float vig = smoothstep(1.62, 0.24, length((vUv - 0.5) * vec2(1.05, 1.22)));
  col *= mix(0.32, 1.0, vig);
  fragColor = vec4(filmicFinish(col, gl_FragCoord.xy), 1.0);
}`;

  // ---------- WebGL2 Lifecycle + 3-Step Fallback ----------
  let gl = null, prog = null, vao = null, simTex = null, u = {};
  let mode = 'css', running = false, visible = true, rafId = 0;
  let quality = 1.0, W = 2, H = 2, last = 0, sampled = 0, slowFrames = 0;
  const pointer = [0.5, 0.5], target = [0.5, 0.5], vel = [0, 0];
  let presence = 0.78, presenceTarget = 0.78, energy = 0.38, energyTarget = 0.38;
  let curPatch = PATCHES[0];
  let harmM = curPatch.m, harmN = curPatch.n;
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
    ['uSim', 'uRes', 'uPointer', 'uHarmonics', 'uTime', 'uPresence', 'uEnergy'].forEach(k => {
      u[k] = gl.getUniformLocation(prog, k);
    });
    mode = 'gl';
  }

  function draw2D(c) {
    const ctx = c.getContext('2d');
    if (!ctx) { c.hidden = true; mode = 'css'; return; }
    ctx.fillStyle = '#06070a';
    ctx.fillRect(0, 0, W, H);
    const cx = W * 0.5, cy = H * 0.44;
    for (let r = 40; r < Math.min(W, H) * 0.42; r += 34) {
      ctx.strokeStyle = 'rgba(244, 243, 239, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function fallback2D() {
    running = false; cancelAnimationFrame(rafId);
    const next = canvas.cloneNode(false);
    canvas.replaceWith(next);
    next.width = W; next.height = H;
    mode = '2d';
    draw2D(next);
    updateModeChip();
  }

  function renderFrame(now, dt, isStatic) {
    const elapsed = isStatic ? 7.2 : (now - t0) / 1000;
    const prevX = pointer[0], prevY = pointer[1];
    pointer[0] += (target[0] - pointer[0]) * 0.08;
    pointer[1] += (target[1] - pointer[1]) * 0.08;
    vel[0] = pointer[0] - prevX; vel[1] = pointer[1] - prevY;
    presence += (presenceTarget - presence) * (isStatic ? 1.0 : Math.min(1, dt * 3.8));
    energy += (energyTarget - energy) * (isStatic ? 1.0 : Math.min(1, dt * 5.0));
    harmM += (curPatch.m - harmM) * (isStatic ? 1.0 : Math.min(1, dt * 3.2));
    harmN += (curPatch.n - harmN) * (isStatic ? 1.0 : Math.min(1, dt * 3.2));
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
    gl.uniform2f(u.uHarmonics, harmM, harmN);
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
    if (mode === 'gl') modeChip.textContent = reduce ? '[ WebGL2 · Static ]' : '[ WebGL2 · 60 FPS ]';
    else if (mode === '2d') modeChip.textContent = '[ 2D Fallback ]';
    else modeChip.textContent = '[ Static Stage ]';
  }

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

  // ---------- Optional Web Audio Synthesizer (off until user clicks [ Sound on ]) ----------
  let audioCtx = null, osc1 = null, osc2 = null, gainNode = null, soundOn = false;
  function stopAudio() {
    if (gainNode && audioCtx) {
      gainNode.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
    }
  }
  function triggerTone(freq) {
    if (!soundOn) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass'; filter.frequency.value = 520;
        gainNode = audioCtx.createGain(); gainNode.gain.value = 0.0001;
        osc1 = audioCtx.createOscillator(); osc1.type = 'sine';
        osc2 = audioCtx.createOscillator(); osc2.type = 'triangle';
        osc1.connect(filter); osc2.connect(filter);
        filter.connect(gainNode); gainNode.connect(audioCtx.destination);
        osc1.start(); osc2.start();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      osc1.frequency.setTargetAtTime(freq, audioCtx.currentTime, 0.08);
      osc2.frequency.setTargetAtTime(freq * 1.498, audioCtx.currentTime, 0.08);
      gainNode.gain.setTargetAtTime(0.075, audioCtx.currentTime, 0.1);
    } catch {}
  }

  // ---------- Interactive UI Wiring ----------
  const STATEMENT = 'Physical resonance, sculpted in dark aluminum and real-time DSP. Audition four harmonic plates before pre-order.';
  const soundBtn = document.getElementById('soundBtn');
  const orbBtn = document.getElementById('orbBtn');
  const orbTitle = document.getElementById('orbTitle');
  const labelText = document.getElementById('heroLabelText');
  const statementEl = document.getElementById('heroStatement');
  const patchBtns = [...document.querySelectorAll('[data-patch]')];
  let awake = false;

  function applyPatch(id, wakeNow = true) {
    const found = PATCHES.find(p => p.id === id) || PATCHES[0];
    curPatch = found;
    patchBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.patch === found.id)));
    if (wakeNow) setAwake(true);
    else if (awake) {
      labelText.textContent = `${found.name} · ${found.hz.toFixed(1)} HZ`;
      statementEl.textContent = found.copy;
      triggerTone(found.freq);
    }
  }

  function setAwake(on) {
    awake = on;
    hero.classList.toggle('is-awake', on);
    presenceTarget = on ? 1.0 : 0.2;
    energyTarget = on ? 0.85 : 0.15;
    if (on) {
      labelText.textContent = `${curPatch.name} · ${curPatch.hz.toFixed(1)} HZ`;
      orbTitle.textContent = 'Resonator active';
      statementEl.textContent = curPatch.copy;
      triggerTone(curPatch.freq);
    } else {
      labelText.textContent = 'Field-01 · Acoustic monograph';
      orbTitle.textContent = 'Audition resonance';
      statementEl.textContent = STATEMENT;
      stopAudio();
    }
    if (reduce && mode === 'gl') renderFrame(performance.now(), 0.016, true);
  }

  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.textContent = soundOn ? '[ Sound on ]' : '[ Sound off ]';
    if (soundOn && awake) triggerTone(curPatch.freq);
    else stopAudio();
  });

  orbBtn.addEventListener('click', () => setAwake(!awake));
  patchBtns.forEach(b => b.addEventListener('click', () => applyPatch(b.dataset.patch, true)));

  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'BUTTON', 'A'].includes(document.activeElement?.tagName) && window.scrollY < window.innerHeight * 0.6 && !deckEl.classList.contains('open')) {
      e.preventDefault();
      setAwake(!awake);
    }
  });

  // Expandable Specs Ledger (P14)
  const specBtn = document.getElementById('specBtn');
  const extraRows = document.querySelectorAll('.ledger-row[data-extra]');
  let specsOpen = false;
  specBtn.addEventListener('click', () => {
    specsOpen = !specsOpen;
    extraRows.forEach(r => r.classList.toggle('is-hidden', !specsOpen));
    specBtn.setAttribute('aria-expanded', String(specsOpen));
    specBtn.textContent = specsOpen ? 'Show fewer ↑' : 'Full specs (10) ↓';
  });

  // Theme switch (Obsidian / Paper)
  const themeBtn = document.getElementById('themeSwitch');
  themeBtn.addEventListener('click', () => {
    const isPaper = document.documentElement.getAttribute('data-theme') === 'paper';
    document.documentElement.setAttribute('data-theme', isPaper ? 'dark' : 'paper');
    themeBtn.setAttribute('aria-checked', String(isPaper));
  });

  // Mobile menu
  const mobBtn = document.getElementById('mobMenuBtn');
  const mobDrawer = document.getElementById('mobDrawer');
  mobBtn.addEventListener('click', () => {
    const open = mobDrawer.classList.toggle('open');
    mobBtn.setAttribute('aria-expanded', String(open));
  });

  // Floating contextual trigger
  const floatPill = document.getElementById('floatPill');
  const floatBubble = document.getElementById('floatBubble');
  const floatOrb = document.getElementById('floatOrb');
  window.addEventListener('scroll', () => {
    floatPill.classList.toggle('show', window.scrollY > window.innerHeight * 0.7);
  }, { passive: true });
  [floatBubble, floatOrb].forEach(el => el.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    setAwake(true);
  }));

  // Spec Deck
  const SLIDES = [
    { k: '01 · Field-01', t: 'Maren Audio', p: 'A desktop physical-modeling resonance engine milled from bead-blasted aluminum in Berlin.' },
    { k: '02 · Resonator', t: 'Four coupled acoustic plates', p: 'Iron-core subharmonic, borosilicate glass, brushed brass, and tape drift — modeled in 64-bit floating-point DSP.' },
    { k: '03 · Signal Path', t: '1.2 ms round-trip latency', p: 'Dual AKM 32-bit converters, balanced TRS outputs, Eurorack ±10V CV inputs, and class-compliant USB-C audio.' },
    { k: '04 · Ergonomics', t: 'Zero menu diving', p: 'Six weighted optical encoders, magnetic patch cards, and a crisp hairline OLED readout.' },
    { k: '05 · Batch 02', t: '€1,480 · Ships October', p: 'Numbered batch of 250 units assembled and calibrated by hand in Berlin-Kreuzberg.' },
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
