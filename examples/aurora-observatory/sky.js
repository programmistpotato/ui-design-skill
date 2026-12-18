// Solvang Observatory — Real-Time WebGL2 Volumetric Aurora Borealis & Fjord Reflection Stage
// Zero-dependency GLSL ES 3.00 18-step volumetric raymarched aurora + procedural starfield + fjord water reflections.
// 3-step fallback: WebGL2 -> 2D Canvas -> CSS backdrop. Freezes cleanly under prefers-reduced-motion.
(() => {
  const host = document.getElementById('auroraHost');
  const hero = document.getElementById('sky-stage');
  if (!host || !hero) return;

  const forced = new URLSearchParams(location.search).get('gl');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;';
  host.appendChild(canvas);

  const state = {
    kp: 5.6,
    targetKp: 5.6,
    panX: 0.0,
    panY: 0.0,
    targetPanX: 0.0,
    targetPanY: 0.0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragBaseX: 0,
    dragBaseY: 0,
    mode: 'webgl2',
    fps: 60,
  };

  // ---------- GLSL ES 3.00 Volumetric Aurora + Starfield + Fjord Water ----------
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

uniform vec2  uRes;
uniform vec2  uPan;
uniform float uTime;
uniform float uKp;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return s;
}

float ridged(float x) {
  float s = 0.0;
  float a = 0.52;
  float f = 1.0;
  for (int i = 0; i < 5; i++) {
    float n = vnoise(vec2(x * f + float(i) * 19.3, 2.7));
    s += (1.0 - abs(n * 2.0 - 1.0)) * a;
    f *= 2.08;
    a *= 0.5;
  }
  return s;
}

// Crisp starfield with subtle color temperature and slow arctic scintillation
vec3 starfield(vec3 rd, float t) {
  vec2 sph = vec2(atan(rd.x, rd.z), asin(clamp(rd.y, -1.0, 1.0)));
  vec3 col = vec3(0.0);
  for (int layer = 0; layer < 2; layer++) {
    float scale = layer == 0 ? 95.0 : 185.0;
    vec2 gv = sph * scale;
    vec2 id = floor(gv);
    vec2 f = fract(gv) - 0.5;
    vec2 rnd = hash22(id + float(layer) * 41.7);
    if (rnd.x > 0.945) {
      vec2 offset = (rnd - 0.5) * 0.64;
      float d = length(f - offset);
      float size = mix(0.035, 0.085, fract(rnd.y * 17.3));
      float glow = smoothstep(size, 0.0, d);
      float tw = 0.75 + 0.25 * sin(t * (1.2 + rnd.y * 2.6) + rnd.x * 62.0);
      vec3 tint = mix(vec3(0.76, 0.89, 1.0), vec3(1.0, 0.91, 0.76), fract(rnd.x * 31.7));
      col += tint * glow * glow * tw * (layer == 0 ? 1.85 : 1.05);
    }
  }
  return col;
}

float tri(float x) {
  return clamp(abs(fract(x) - 0.5), 0.01, 0.49);
}
vec2 tri2(vec2 p) {
  return vec2(tri(p.x) + tri(p.y), tri(p.y + tri(p.x)));
}

// Curled triangular interference field — yields silky vertical aurora rays without horizontal slicing
float triNoise2d(vec2 p, float spd, float t) {
  float z = 1.8;
  float z2 = 2.5;
  float rz = 0.0;
  mat2 m2 = mat2(0.95534, 0.29552, -0.29552, 0.95534);
  p *= mat2(cos(p.x * 0.06), sin(p.x * 0.06), -sin(p.x * 0.06), cos(p.x * 0.06));
  vec2 bp = p;
  for (int i = 0; i < 4; i++) {
    vec2 dg = tri2(bp * 1.85) * 0.75;
    dg *= mat2(cos(t * spd), sin(t * spd), -sin(t * spd), cos(t * spd));
    p -= dg / z2;
    bp *= 1.3;
    z2 *= 0.45;
    z *= 0.42;
    p *= 1.21 + (rz - 1.0) * 0.02;
    rz += tri(p.x + tri(p.y)) * z;
    p *= -m2;
  }
  return clamp(1.0 / pow(rz * 24.0, 1.35), 0.0, 0.65);
}

// 28-step smooth volumetric aurora curtains with dramatic midnight-sky contrast & violet/crimson upper crown
vec3 sampleAurora(vec3 rd, float t, float kpNorm) {
  if (rd.y < 0.012) return vec3(0.0);
  vec3 acc = vec3(0.0);
  float avg = 0.0;
  float spd = mix(0.22, 0.48, kpNorm);
  float intensity = mix(1.05, 2.35, kpNorm);
  float violetBoost = smoothstep(0.18, 0.85, kpNorm);
  float dither = hash12(gl_FragCoord.xy + fract(t) * 13.0);

  for (int i = 0; i < 28; i++) {
    float fi = float(i);
    float pt = (0.78 + pow(fi, 1.38) * 0.0046) / (rd.y * 2.0 + 0.36);
    pt -= dither * 0.008;
    vec2 bpos = (rd * pt).xz * 0.68 + vec2(0.0, -0.22);

    // Sweeping focal arc so dark starry sky frames the glowing ribbons
    float arcCurve = sin(bpos.x * 1.35 + t * spd * 0.25) * 0.36;
    float corridor = exp(-pow((bpos.y - arcCurve + 0.55) * mix(1.7, 1.15, kpNorm), 2.0));

    float rzt = triNoise2d(bpos * vec2(1.05, 1.35) + vec2(t * spd * 0.08, 0.0), spd, t);
    float rzt2 = smoothstep(0.06, 0.52, rzt) * corridor;
    avg = mix(avg, rzt2, 0.55);

    float hNorm = fi / 27.0;
    // Physical emission spectrum: glowing 557.7nm emerald base -> electric cyan -> 630.0nm violet-magenta top
    vec3 lowEmerald = mix(vec3(0.10, 0.98, 0.58), vec3(0.18, 0.96, 0.90), smoothstep(0.35, 0.85, kpNorm) * (1.0 - hNorm * 1.6));
    vec3 midTeal    = vec3(0.08, 0.78, 0.68);
    vec3 upperCrown = mix(vec3(0.24, 0.42, 0.88), vec3(0.84, 0.20, 0.68), violetBoost);

    vec3 bandCol = mix(lowEmerald, midTeal, smoothstep(0.08, 0.42, hNorm));
    bandCol = mix(bandCol, upperCrown, smoothstep(0.38, 0.88, hNorm));

    float altFade = smoothstep(0.0, 0.14, hNorm) * exp(-hNorm * 1.85);
    float horizonFade = smoothstep(0.015, 0.22, rd.y);
    acc += bandCol * avg * altFade * horizonFade;
  }

  return acc * intensity * 0.30;
}

vec3 renderSky(vec3 rd, float t, float kpNorm, out vec3 ambientAurora) {
  // Deep midnight-indigo arctic sky for luminous contrast
  vec3 zenith = vec3(0.004, 0.009, 0.024);
  vec3 horizon = mix(vec3(0.014, 0.038, 0.068), vec3(0.022, 0.068, 0.082), kpNorm);
  vec3 sky = mix(horizon, zenith, pow(clamp(rd.y, 0.0, 1.0), 0.52));

  // Faint Milky Way arc
  float mw = fbm(vec2(rd.x * 2.8 + rd.y * 1.3, rd.z * 2.8)) * smoothstep(0.14, 0.82, rd.y);
  sky += vec3(0.018, 0.032, 0.060) * pow(mw, 2.3) * 0.95;

  // Crisp starry sky
  sky += starfield(rd, t) * smoothstep(0.02, 0.22, rd.y);

  // Volumetric aurora curtains
  vec3 aurora = sampleAurora(rd, t, kpNorm);
  ambientAurora = mix(vec3(0.05, 0.38, 0.28), vec3(0.32, 0.18, 0.36), smoothstep(0.45, 1.0, kpNorm)) * (0.45 + 0.55 * kpNorm);

  // Subtle horizon glow picking up aurora bounce
  sky += ambientAurora * exp(-max(rd.y, 0.0) * 7.5) * 0.28;
  return sky + aurora;
}

float mountainHeight(float x) {
  // Iconic jagged Tromso fjord peaks framing a central sea channel
  float valley = 1.0 - 0.58 * exp(-pow((x - 0.04) * 1.55, 2.0));
  float ridgeA = ridged(x * 1.35 + 3.4) * 0.19 * valley;
  float ridgeB = ridged(x * 2.65 - 5.1) * 0.075;
  return 0.012 + ridgeA + ridgeB * 0.42;
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);
  float kpNorm = clamp((uKp - 2.0) / 7.0, 0.0, 1.0);

  // Horizon at 33% from bottom so both soaring curtains and rippled fjord reflection breathe
  float horizonY = 0.33 + uPan.y * 0.05;
  vec2 ndc = vec2((uv.x - 0.5) * aspect, uv.y - horizonY);

  float yaw = uPan.x * 0.72;
  float cy = cos(yaw), sy = sin(yaw);
  vec3 rdBase = normalize(vec3(ndc.x, ndc.y * 1.16, 0.92));
  vec3 rd = normalize(vec3(rdBase.x * cy + rdBase.z * sy, rdBase.y, -rdBase.x * sy + rdBase.z * cy));

  float wx = atan(rd.x, rd.z);
  float mH = mountainHeight(wx);

  vec3 col;
  vec3 amb;

  if (ndc.y >= 0.0) {
    col = renderSky(rd, uTime, kpNorm, amb);
    float mEdge = smoothstep(mH - 0.0035, mH + 0.0035, ndc.y);
    float snowFac = ridged(wx * 6.5 + ndc.y * 18.0);
    vec3 mountainCol = vec3(0.008, 0.015, 0.026) + amb * (0.09 + 0.14 * snowFac) * smoothstep(0.0, mH, ndc.y);
    col = mix(mountainCol, col, mEdge);

    // Distant warm Tromso fjord village pinpricks along the shoreline
    float shoreBand = exp(-pow((ndc.y - 0.005) * 280.0, 2.0));
    float lightCell = hash12(vec2(floor(wx * 50.0), 7.0));
    float lightDot = smoothstep(0.94, 0.992, lightCell) * smoothstep(0.28, 0.0, abs(fract(wx * 50.0) - 0.5));
    col += vec3(1.0, 0.76, 0.44) * shoreBand * lightDot * 1.75;
  } else {
    float depth = max(-ndc.y, 0.002);
    float persp = 0.16 / (depth + 0.032);
    vec2 wUv = vec2(wx * 4.2 + uTime * 0.04, persp * 1.35 - uTime * 0.45);
    float r1 = fbm(wUv * vec2(1.5, 2.4)) - 0.5;
    float r2 = sin(wUv.y * 15.0 + r1 * 6.5 + uTime * 1.4) * 0.5;
    vec2 ripple = vec2(r1 * 0.06, (r1 * 0.038 + r2 * 0.020)) * smoothstep(0.0, 0.08, depth);

    vec3 rdRefl = normalize(vec3(rd.x + ripple.x, abs(rd.y) + ripple.y * 0.55, rd.z));
    vec3 reflSky = renderSky(rdRefl, uTime, kpNorm, amb);

    float reflM = smoothstep(mH * 0.85 - 0.012, mH * 0.85 + 0.025, depth + ripple.y * 0.35);
    vec3 darkWater = vec3(0.006, 0.014, 0.026) + amb * 0.07;
    float fresnel = mix(0.36, 0.88, pow(1.0 - clamp(depth * 2.1, 0.0, 1.0), 1.8));
    col = mix(darkWater, reflSky * mix(0.24, 0.95, reflM), fresnel);

    float shoreGlow = exp(-depth * 62.0);
    col += amb * shoreGlow * 0.28;
  }

  // ACES Filmic Tone Mapping + subtle 1/255 dither
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(0.94));
  col += (hash12(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;

  fragColor = vec4(col, 1.0);
}`;

  const modeChip = document.getElementById('modeChip');
  const kpSlider = document.getElementById('kpSlider');
  const kpNumeric = document.getElementById('kpNumeric');
  const kpReadout = document.getElementById('kpReadout');
  const cameraReadout = document.getElementById('cameraReadout');
  const cloudReadout = document.getElementById('cloudReadout');
  const emissionNote = document.getElementById('emissionNote');
  const presetBtns = [...document.querySelectorAll('.preset-btn')];

  function kpLabel(kp) {
    if (kp < 4.0) return 'Quiet Arc';
    if (kp < 6.4) return 'Substorm';
    if (kp < 8.0) return 'Corona';
    return 'Crimson Surge';
  }

  function emissionCopy(kp) {
    if (kp < 4.0) return '557.7 nm quiet green horizon arc';
    if (kp < 6.4) return '557.7 nm oxygen emerald + 427.8 nm nitrogen edge';
    if (kp < 8.0) return 'High-energy emerald & electric teal overhead corona';
    return '630.0 nm crimson-violet high-altitude storm crown';
  }

  function updateModeChip() {
    if (!modeChip) return;
    if (state.mode === 'webgl2') modeChip.textContent = `[ WebGL2 · ${state.fps} FPS ]`;
    else if (state.mode === '2d') modeChip.textContent = '[ 2D Canvas ]';
    else modeChip.textContent = '[ CSS Stage ]';
  }

  function setKp(val, syncSlider = true) {
    const clamped = Math.max(2.0, Math.min(9.0, Number(val)));
    state.targetKp = clamped;
    if (syncSlider && kpSlider) kpSlider.value = clamped.toFixed(1);
    if (kpNumeric) kpNumeric.textContent = clamped.toFixed(1);
    if (kpReadout) kpReadout.textContent = `Kp ${clamped.toFixed(1)} · ${kpLabel(clamped)}`;
    if (emissionNote) emissionNote.textContent = emissionCopy(clamped);
    for (const btn of presetBtns) {
      const match = Math.abs(Number(btn.dataset.kp) - clamped) < 0.25;
      btn.setAttribute('aria-pressed', String(match));
    }
    if (reduce) renderStaticOnce();
  }

  function updateCameraReadout() {
    if (!cameraReadout) return;
    const az = Math.round(((12 + state.panX * 48) % 360 + 360) % 360);
    const el = Math.round(34 - state.panY * 14);
    const dir = az < 23 || az >= 338 ? 'N' : az < 68 ? 'NE' : az < 113 ? 'E' : az > 292 ? 'NW' : 'NNE';
    cameraReadout.textContent = `AZ ${String(az).padStart(3, '0')}° ${dir} · EL +${el}°`;
  }

  // ---------- Pointer / Drag Camera ----------
  hero.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, input, label, .solar-dock')) return;
    state.dragging = true;
    state.dragStartX = e.clientX;
    state.dragStartY = e.clientY;
    state.dragBaseX = state.targetPanX;
    state.dragBaseY = state.targetPanY;
  });
  window.addEventListener('pointermove', (e) => {
    if (state.dragging) {
      const dx = (e.clientX - state.dragStartX) / Math.max(innerWidth, 1);
      const dy = (e.clientY - state.dragStartY) / Math.max(innerHeight, 1);
      state.targetPanX = Math.max(-1.0, Math.min(1.0, state.dragBaseX - dx * 2.2));
      state.targetPanY = Math.max(-0.6, Math.min(0.6, state.dragBaseY + dy * 1.4));
    } else if (e.clientY < hero.offsetHeight) {
      const nx = (e.clientX / Math.max(innerWidth, 1) - 0.5) * 0.42;
      const ny = (e.clientY / Math.max(hero.offsetHeight, 1) - 0.5) * 0.24;
      state.targetPanX = nx;
      state.targetPanY = ny;
    }
  }, { passive: true });
  window.addEventListener('pointerup', () => { state.dragging = false; });

  // ---------- 2D Canvas Fallback Renderer ----------
  let renderStaticOnce = () => {};
  function start2DFallback() {
    state.mode = '2d';
    updateModeChip();
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      state.mode = 'css';
      canvas.remove();
      updateModeChip();
      return;
    }
    let raf = 0;
    let visible = true;
    function resize2D() {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(2, Math.floor(host.clientWidth * dpr));
      canvas.height = Math.max(2, Math.floor(host.clientHeight * dpr));
    }
    resize2D();
    addEventListener('resize', resize2D);

    function draw2D(t) {
      const w = canvas.width, h = canvas.height;
      const kpNorm = (state.kp - 2.0) / 7.0;
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      sky.addColorStop(0, '#040812');
      sky.addColorStop(1, '#0b1e2c');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Soft aurora ribbons
      for (let i = 0; i < 4; i++) {
        const yBase = h * (0.20 + i * 0.08);
        const grad = ctx.createLinearGradient(0, yBase - h * 0.16, 0, yBase + h * 0.08);
        grad.addColorStop(0, kpNorm > 0.6 ? 'rgba(180, 62, 132, 0)' : 'rgba(40, 140, 180, 0)');
        grad.addColorStop(0.55, kpNorm > 0.6 ? 'rgba(165, 62, 152, 0.28)' : 'rgba(40, 210, 150, 0.26)');
        grad.addColorStop(1, 'rgba(54, 211, 153, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.72);
        for (let x = 0; x <= w; x += 40) {
          const wave = Math.sin(x * 0.004 + t * 0.6 + i * 1.4) * h * 0.06;
          ctx.lineTo(x, yBase + wave);
        }
        ctx.lineTo(w, h * 0.72);
        ctx.closePath();
        ctx.fill();
      }
      // Dark mountains + fjord water
      ctx.fillStyle = '#050a12';
      ctx.fillRect(0, h * 0.71, w, h * 0.29);
    }

    renderStaticOnce = () => {
      state.kp = state.targetKp;
      draw2D(12.0);
    };
    if (reduce) { renderStaticOnce(); return; }

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.02 });
    io.observe(hero);

    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      state.kp += (state.targetKp - state.kp) * 0.08;
      draw2D(now * 0.001);
    }
    raf = requestAnimationFrame(loop);
    addEventListener('pagehide', () => cancelAnimationFrame(raf));
  }

  // ---------- WebGL2 Engine ----------
  function startWebGL2() {
    if (forced === 'off') {
      state.mode = 'css';
      canvas.remove();
      updateModeChip();
      return;
    }
    if (forced === '2d') {
      start2DFallback();
      return;
    }

    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) {
      start2DFallback();
      return;
    }

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    let program = null;
    let loc = {};
    let vao = null;
    let contextLost = false;
    let dprCap = 1.65;

    function buildProgram() {
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return false;
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
      vao = gl.createVertexArray();
      loc = {
        res: gl.getUniformLocation(program, 'uRes'),
        pan: gl.getUniformLocation(program, 'uPan'),
        time: gl.getUniformLocation(program, 'uTime'),
        kp: gl.getUniformLocation(program, 'uKp'),
      };
      return true;
    }

    if (!buildProgram()) {
      start2DFallback();
      return;
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      const w = Math.max(2, Math.floor(host.clientWidth * dpr));
      const h = Math.max(2, Math.floor(host.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      contextLost = true;
    }, false);
    canvas.addEventListener('webglcontextrestored', () => {
      contextLost = false;
      buildProgram();
      resize();
    }, false);

    function drawFrame(t) {
      if (contextLost || !program) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(loc.res, canvas.width, canvas.height);
      gl.uniform2f(loc.pan, state.panX, state.panY);
      gl.uniform1f(loc.time, t);
      gl.uniform1f(loc.kp, state.kp);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    renderStaticOnce = () => {
      state.kp = state.targetKp;
      state.panX = state.targetPanX;
      state.panY = state.targetPanY;
      drawFrame(14.6);
      updateCameraReadout();
    };

    if (reduce) {
      state.mode = 'webgl2';
      state.fps = 0;
      if (modeChip) modeChip.textContent = '[ WebGL2 · Reduced motion ]';
      renderStaticOnce();
      return;
    }

    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.02 });
    io.observe(hero);

    let raf = 0;
    let last = performance.now();
    let elapsed = 14.0;
    let frames = 0;
    let fpsClock = last;
    let slowCount = 0;

    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden || contextLost) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) * 0.001);
      last = now;
      elapsed += dt;

      state.kp += (state.targetKp - state.kp) * Math.min(1, dt * 6.0);
      state.panX += (state.targetPanX - state.panX) * Math.min(1, dt * 5.5);
      state.panY += (state.targetPanY - state.panY) * Math.min(1, dt * 5.5);

      drawFrame(elapsed);
      updateCameraReadout();

      frames++;
      if (now - fpsClock >= 900) {
        state.fps = Math.min(60, Math.round((frames * 1000) / (now - fpsClock)));
        if (state.fps < 36 && dprCap > 1.0) {
          slowCount++;
          if (slowCount >= 2) {
            dprCap = Math.max(0.85, dprCap - 0.3);
            resize();
            slowCount = 0;
          }
        }
        frames = 0;
        fpsClock = now;
        updateModeChip();
      }
    }
    updateModeChip();
    raf = requestAnimationFrame(tick);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) last = performance.now();
    });
    addEventListener('pagehide', () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    });
  }

  // ---------- UI Wiring: Solar Controls, Forecast Ledger & Booking Workbench ----------
  if (kpSlider) {
    kpSlider.addEventListener('input', (e) => setKp(e.target.value, false));
  }
  for (const btn of presetBtns) {
    btn.addEventListener('click', () => setKp(btn.dataset.kp));
  }

  const SLOT_INFO = {
    '21:00': { range: '21:00 – 22:30', kp: 3.4, clouds: '32% · Broken Cloud', shuttle: '20:25 · Prostneset Pier 4', soldout: false },
    '22:30': { range: '22:30 – 00:00', kp: 5.6, clouds: '14% · Clear Fjord', shuttle: '21:55 · Prostneset Pier 4', soldout: false },
    '00:00': { range: '00:00 – 01:30', kp: 7.4, clouds: '11% · Crystal Clear', shuttle: '23:25 · Prostneset Pier 4', soldout: true },
    '01:30': { range: '01:30 – 03:00', kp: 8.4, clouds: '18% · Clear Ridge', shuttle: '00:55 · Prostneset Pier 4', soldout: false },
  };

  const booking = {
    date: 'Tonight · Dec 18',
    slot: '22:30',
    guests: 2,
    kit: true,
    confirmed: false,
  };

  const windowRows = [...document.querySelectorAll('.window-row')];
  const bookSlotBtns = [...document.querySelectorAll('[data-book-slot]')];
  const dateBtns = [...document.querySelectorAll('[data-date]')];
  const soldoutNotice = document.getElementById('soldoutNotice');
  const jumpNextOpen = document.getElementById('jumpNextOpen');
  const guestDec = document.getElementById('guestDec');
  const guestInc = document.getElementById('guestInc');
  const guestCount = document.getElementById('guestCount');
  const thermalKit = document.getElementById('thermalKit');
  const guestEmail = document.getElementById('guestEmail');
  const reserveBtn = document.getElementById('reserveBtn');
  const bookingForm = document.getElementById('bookingForm');
  const confirmBanner = document.getElementById('confirmBanner');
  const confirmEmail = document.getElementById('confirmEmail');
  const confirmMeta = document.getElementById('confirmMeta');
  const editBookingBtn = document.getElementById('editBookingBtn');
  const passCode = document.getElementById('passCode');

  function formatNok(n) {
    return n.toLocaleString('en-US') + ' NOK';
  }

  function renderBooking() {
    const info = SLOT_INFO[booking.slot];
    const base = booking.guests * 990;
    const kitCost = booking.kit ? booking.guests * 240 : 0;
    const total = base + kitCost;
    const eur = Math.round(total / 11.7);

    if (guestCount) guestCount.textContent = String(booking.guests);
    document.getElementById('sumDate').textContent = booking.date;
    document.getElementById('sumSlot').textContent = `${info.range} (Kp ${info.kp.toFixed(1)})`;
    document.getElementById('sumShuttle').textContent = info.shuttle;
    document.getElementById('sumGuests').textContent = `${booking.guests} ${booking.guests === 1 ? 'adult' : 'adults'} · Dome North`;
    document.getElementById('sumBase').textContent = formatNok(base);
    document.getElementById('sumKit').textContent = booking.kit ? formatNok(kitCost) : 'Included coat only';
    document.getElementById('sumTotal').textContent = formatNok(total);
    document.getElementById('sumEur').textContent = `≈ €${eur} EUR · zero prepayment`;

    if (soldoutNotice) soldoutNotice.hidden = !info.soldout;
    if (reserveBtn) {
      reserveBtn.disabled = info.soldout;
      reserveBtn.textContent = info.soldout
        ? '00:00 window is sold out'
        : `Reserve ${booking.guests} ${booking.guests === 1 ? 'pass' : 'passes'} · ${formatNok(total)}`;
    }
    if (cloudReadout) cloudReadout.textContent = info.clouds;

    for (const b of dateBtns) b.setAttribute('aria-pressed', String(b.dataset.date === booking.date));
    for (const b of bookSlotBtns) b.setAttribute('aria-pressed', String(b.dataset.bookSlot === booking.slot));
    for (const row of windowRows) {
      const active = row.dataset.slot === booking.slot;
      row.classList.toggle('is-selected', active);
      const btn = row.querySelector('[data-select-slot]');
      if (btn) {
        btn.setAttribute('aria-pressed', String(active));
        if (row.dataset.status === 'soldout') btn.textContent = active ? 'Previewing sky' : 'Preview sky';
        else btn.textContent = active ? 'Selected' : 'Preview & select';
      }
    }

    if (!booking.confirmed && confirmBanner) {
      confirmBanner.hidden = true;
      if (passCode) passCode.textContent = 'DRAFT · 69.65°N';
    }
  }

  function selectSlot(slot, scrollToSky = false) {
    if (!SLOT_INFO[slot]) return;
    booking.slot = slot;
    booking.confirmed = false;
    setKp(SLOT_INFO[slot].kp);
    renderBooking();
    if (scrollToSky) hero.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }

  for (const btn of document.querySelectorAll('[data-select-slot]')) {
    btn.addEventListener('click', () => selectSlot(btn.dataset.selectSlot));
  }
  for (const btn of bookSlotBtns) {
    btn.addEventListener('click', () => selectSlot(btn.dataset.bookSlot));
  }
  for (const btn of dateBtns) {
    btn.addEventListener('click', () => {
      booking.date = btn.dataset.date;
      booking.confirmed = false;
      renderBooking();
    });
  }
  if (jumpNextOpen) jumpNextOpen.addEventListener('click', () => selectSlot('01:30'));
  if (guestDec) guestDec.addEventListener('click', () => { booking.guests = Math.max(1, booking.guests - 1); booking.confirmed = false; renderBooking(); });
  if (guestInc) guestInc.addEventListener('click', () => { booking.guests = Math.min(6, booking.guests + 1); booking.confirmed = false; renderBooking(); });
  if (thermalKit) thermalKit.addEventListener('change', () => { booking.kit = thermalKit.checked; booking.confirmed = false; renderBooking(); });

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const info = SLOT_INFO[booking.slot];
      if (info.soldout) return;
      const email = (guestEmail?.value || '').trim();
      if (!email || !email.includes('@')) {
        guestEmail?.focus();
        return;
      }
      booking.confirmed = true;
      const code = `SLV-${booking.slot.replace(':', '')}-K${Math.round(info.kp)}`;
      if (passCode) passCode.textContent = `CONFIRMED · ${code}`;
      if (confirmEmail) confirmEmail.textContent = email;
      if (confirmMeta) confirmMeta.textContent = `${booking.date}, ${info.range} · Shuttle ${info.shuttle} (${code}).`;
      if (confirmBanner) confirmBanner.hidden = false;
    });
  }
  if (editBookingBtn) {
    editBookingBtn.addEventListener('click', () => {
      booking.confirmed = false;
      renderBooking();
      guestEmail?.focus();
    });
  }

  for (const card of document.querySelectorAll('.spec-card')) {
    card.addEventListener('click', () => {
      setKp(card.dataset.kp);
      hero.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  renderBooking();
  startWebGL2();
})();
