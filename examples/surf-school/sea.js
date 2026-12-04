// Southline hero: the dusk sky, clouds, sun, headland, and headline are painted into a
// texture, and a real-time 3D WebGL heightfield ocean shader renders rolling Atlantic
// swells, trochoidal wave crests, backlit subsurface scattering, sparkling sun glints,
// lacy crest foam, and live pointer ripples reflecting the sky and headline.
// Fallback chain, so the first screen is never empty:
//   WebGL 3D ocean -> rippled 2D reflection -> plain photo with real HTML text.
// Freezes cleanly under reduced motion. ?gl=0 forces 2D, ?gl=off forces photo.
(() => {
  const root = document.documentElement;
  if (root.dataset.layout === 'baseline') return;
  let canvas = document.getElementById('sea');
  if (!canvas) return;
  const hero = canvas.parentElement;
  const forced = new URLSearchParams(location.search).get('gl');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = document.createElement('canvas');
  const sctx = scene.getContext('2d');
  let W = 0, H = 0, horizon = 0.56;
  const mouse = [0.5, 0.72], target = [0.5, 0.72];
  let mAmp = 0, mTargetAmp = 0, lastMove = 0;

  function paintScene() {
    scene.width = W; scene.height = H;
    const hy = Math.round(H * horizon);

    // Rich Atlantic dusk sky gradient
    const sky = sctx.createLinearGradient(0, 0, 0, hy);
    sky.addColorStop(0, '#070f26');
    sky.addColorStop(0.36, '#1a275c');
    sky.addColorStop(0.68, '#663f80');
    sky.addColorStop(0.88, '#de7166');
    sky.addColorStop(1, '#ffb67f');
    sctx.fillStyle = sky;
    sctx.fillRect(0, 0, W, hy + 4);

    // Warm sunset atmospheric bloom around the setting sun
    const sx = W * 0.7;
    const outerGlow = sctx.createRadialGradient(sx, hy, 0, sx, hy, Math.max(W, H) * 0.52);
    outerGlow.addColorStop(0, 'rgba(255, 224, 174, 0.92)');
    outerGlow.addColorStop(0.14, 'rgba(255, 176, 128, 0.44)');
    outerGlow.addColorStop(0.38, 'rgba(232, 118, 108, 0.16)');
    outerGlow.addColorStop(1, 'rgba(220, 100, 105, 0)');
    sctx.fillStyle = outerGlow;
    sctx.fillRect(0, 0, W, hy + 4);

    // Soft backlit dusk cloud wisps catching coral/gold light
    sctx.save();
    const clouds = [
      [0.24, 0.56, 0.24, 0.036, 'rgba(244, 152, 134, 0.12)'],
      [0.54, 0.46, 0.28, 0.032, 'rgba(255, 186, 146, 0.14)'],
      [0.78, 0.64, 0.22, 0.026, 'rgba(255, 214, 168, 0.18)'],
      [0.42, 0.74, 0.30, 0.024, 'rgba(255, 174, 136, 0.15)'],
      [0.86, 0.38, 0.18, 0.022, 'rgba(196, 126, 154, 0.10)'],
    ];
    for (const [cx, cy, rx, ry, color] of clouds) {
      const gx = W * cx, gy = hy * cy, r = W * rx;
      const cg = sctx.createRadialGradient(gx, gy, r * 0.06, gx, gy, r);
      cg.addColorStop(0, color);
      cg.addColorStop(1, 'rgba(255, 160, 130, 0)');
      sctx.save();
      sctx.translate(gx, gy);
      sctx.scale(1, (hy * ry) / r);
      sctx.fillStyle = cg;
      sctx.beginPath();
      sctx.arc(0, 0, r, 0, Math.PI * 2);
      sctx.fill();
      sctx.restore();
    }
    sctx.restore();

    // Solar disc melting into the Atlantic horizon
    const sunR = Math.max(9, H * 0.033);
    const disc = sctx.createRadialGradient(sx, hy, sunR * 0.15, sx, hy, sunR * 1.45);
    disc.addColorStop(0, 'rgba(255, 250, 236, 0.98)');
    disc.addColorStop(0.62, 'rgba(255, 232, 194, 0.92)');
    disc.addColorStop(1, 'rgba(255, 190, 142, 0)');
    sctx.fillStyle = disc;
    sctx.beginPath();
    sctx.arc(sx, hy + H * 0.008, sunR * 1.45, Math.PI, 0);
    sctx.fill();

    // Distant headland silhouette closing the cove on the left, softened by sea mist
    const headGrad = sctx.createLinearGradient(0, hy - H * 0.09, W * 0.37, hy);
    headGrad.addColorStop(0, '#0e0c24');
    headGrad.addColorStop(0.75, '#191434');
    headGrad.addColorStop(1, '#302044');
    sctx.fillStyle = headGrad;
    sctx.beginPath();
    sctx.moveTo(0, hy + 2);
    sctx.lineTo(0, hy - H * 0.072);
    sctx.bezierCurveTo(W * 0.05, hy - H * 0.088, W * 0.12, hy - H * 0.052, W * 0.2, hy - H * 0.032);
    sctx.bezierCurveTo(W * 0.27, hy - H * 0.018, W * 0.31, hy - H * 0.006, W * 0.37, hy + 2);
    sctx.closePath();
    sctx.fill();

    // Warm horizon mist veil unifying headland and sky
    const mist = sctx.createLinearGradient(0, hy - H * 0.055, 0, hy + 2);
    mist.addColorStop(0, 'rgba(255, 182, 134, 0)');
    mist.addColorStop(1, 'rgba(255, 192, 146, 0.22)');
    sctx.fillStyle = mist;
    sctx.fillRect(0, hy - H * 0.055, W, H * 0.055 + 2);

    // The headline, set in the sky so the 3D sea can break and reflect it across rolling swells.
    const pad = Math.max(W * 0.045, 20 * (window.devicePixelRatio || 1));
    const narrow = W / H < 0.9;
    let size = Math.min(W * (narrow ? 0.2 : 0.152), hy * (narrow ? 0.31 : 0.37));
    const lines = ['FIND YOUR', 'FIRST WAVE'];
    sctx.font = '400 ' + size + 'px Anton, Impact, "Arial Narrow", sans-serif';
    const widest = Math.max(...lines.map(l => sctx.measureText(l).width));
    if (widest > W - pad * 2) {
      size *= (W - pad * 2) / widest;
      sctx.font = '400 ' + size + 'px Anton, Impact, "Arial Narrow", sans-serif';
    }
    sctx.fillStyle = '#fff5eb';
    sctx.textBaseline = 'alphabetic';
    const b2 = hy - size * 0.075, b1 = b2 - size * 0.98;
    sctx.textAlign = 'left';
    sctx.fillText(lines[0], pad, b1);
    sctx.textAlign = narrow ? 'left' : 'right';
    sctx.fillText(lines[1], narrow ? pad : W - pad, b2);
  }

  // ---------- WebGL: Real-Time 3D Ray-Marched Atlantic Ocean ----------
  let gl = null, program, texture, u = {};
  const VERT = 'attribute vec2 a; varying vec2 v; void main(){ v = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }';
  const FRAG = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'varying vec2 v;',
    'uniform sampler2D u_scene;',
    'uniform float u_time;',
    'uniform float u_h;',
    'uniform vec3 u_mouse;',
    'uniform float u_aspect;',
    '',
    'const float SEA_HEIGHT = 0.28;',
    'const float SEA_CHOPPY = 2.65;',
    'const float SEA_FREQ   = 0.18;',
    'const float MAX_SEA_H  = 1.72;',
    'const mat2 OCTAVE_M    = mat2(1.64, 1.16, -1.16, 1.64);',
    '',
    'float hash(vec2 p) {',
    '  float h = dot(p, vec2(127.1, 311.7));',
    '  return fract(sin(h) * 43758.5453123);',
    '}',
    'float noise(vec2 p) {',
    '  vec2 i = floor(p);',
    '  vec2 f = fract(p);',
    '  vec2 w = f * f * (3.0 - 2.0 * f);',
    '  return -1.0 + 2.0 * mix(',
    '    mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x),',
    '    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x),',
    '    w.y);',
    '}',
    '',
    '// Peaked trochoidal wind-wave octave (sharp crests, smooth rounded troughs)',
    'float sea_octave(vec2 uv, float choppy) {',
    '  uv += noise(uv) * 0.82;',
    '  vec2 wv  = 1.0 - abs(sin(uv));',
    '  vec2 swv = abs(cos(uv));',
    '  wv = mix(wv, swv, wv);',
    '  return pow(1.0 - pow(wv.x * wv.y, 0.65), choppy);',
    '}',
    '',
    '// Asymmetric Gerstner-like wave profile: gentle sun-catching back, steeper shoreward front',
    'float skewed_wave(float phi, float skew, float sharp) {',
    '  float s = 0.5 + 0.5 * sin(phi - skew * sin(phi));',
    '  return pow(s, sharp);',
    '}',
    '',
    '// Coherent Atlantic groundswell sets rolling continuously toward shore (+Z)',
    'float swell_train(vec2 p, float t) {',
    '  float warp = noise(p * 0.052 + vec2(t * 0.032, -t * 0.022)) * 1.50;',
    '  // Natural wave-set envelope so swells build and breathe across the cove',
    '  float setEnv = 0.66 + 0.34 * sin(p.y * 0.082 - t * 0.36 + warp * 0.42);',
    '  // Primary long-period Atlantic groundswell',
    '  float s1 = skewed_wave(p.y * 0.34 + p.x * 0.042 + warp - t * 1.15, 0.44, 1.72);',
    '  // Secondary slightly oblique crossing swell',
    '  float s2 = skewed_wave(p.y * 0.58 - p.x * 0.135 + warp * 0.65 - t * 1.48 + 2.1, 0.36, 1.82);',
    '  // Medium nearshore wind-swell chop',
    '  float s3 = skewed_wave(p.y * 0.96 + p.x * 0.22 + warp * 0.38 - t * 1.88 + 4.3, 0.28, 1.90);',
    '  return (s1 * 0.50 + s2 * 0.24 + s3 * 0.12) * setEnv;',
    '}',
    '',
    '// Coarse 3D heightfield for tight wave-occluding ray intersection',
    'float map_sea(vec3 p, float t) {',
    '  float freq = SEA_FREQ;',
    '  float amp = SEA_HEIGHT;',
    '  float choppy = SEA_CHOPPY;',
    '  vec2 uv = p.xz;',
    '  uv.x *= 0.58;',
    '  float h = swell_train(p.xz, t);',
    '  for (int i = 0; i < 2; i++) {',
    '    float d = sea_octave((uv + vec2(0.0, -t * 0.66)) * freq, choppy);',
    '    d += sea_octave((uv - vec2(t * 0.20, t * 0.50)) * freq, choppy);',
    '    h += d * amp;',
    '    uv *= OCTAVE_M;',
    '    freq *= 1.95;',
    '    amp *= 0.28;',
    '    choppy = mix(choppy, 1.0, 0.22);',
    '  }',
    '  return p.y - h;',
    '}',
    '',
    '// Band-limited detailed 3D heightfield with crisp liquid micro-wavelets',
    'float map_detailed(vec3 p, float t, float dist, vec2 mWorld, float mActive) {',
    '  float freq = SEA_FREQ;',
    '  float amp = SEA_HEIGHT;',
    '  float choppy = SEA_CHOPPY;',
    '  vec2 uv = p.xz;',
    '  uv.x *= 0.58;',
    '  float h = swell_train(p.xz, t);',
    '  float midFade = 1.0 - smoothstep(22.0, 88.0, dist);',
    '  float nearFade = 1.0 - smoothstep(10.0, 42.0, dist);',
    '  float microFade = 1.0 - smoothstep(6.0, 22.0, dist);',
    '  for (int i = 0; i < 5; i++) {',
    '    float octWeight = 1.0;',
    '    if (i == 2) octWeight = midFade;',
    '    else if (i == 3) octWeight = nearFade;',
    '    else if (i == 4) octWeight = microFade;',
    '    float d = sea_octave((uv + vec2(0.0, -t * 0.66)) * freq, choppy);',
    '    d += sea_octave((uv - vec2(t * 0.20, t * 0.50)) * freq, choppy);',
    '    h += d * amp * octWeight;',
    '    uv *= OCTAVE_M;',
    '    freq *= 1.95;',
    '    amp *= 0.30;',
    '    choppy = mix(choppy, 1.0, 0.20);',
    '  }',
    '  // Subtle live pointer disturbance rings only while user actively glides over water',
    '  if (mActive > 0.005) {',
    '    float md = length(p.xz - mWorld);',
    '    float ripple = sin(md * 5.2 - t * 6.8) * exp(-md * 0.48) * 0.065 * mActive;',
    '    h += ripple;',
    '  }',
    '  return p.y - h;',
    '}',
    '',
    '// High-precision bounded wave-volume ray march + bisection (zero crest-skip slits)',
    'float trace_sea(vec3 ori, vec3 dir, float t, out vec3 p) {',
    '  float tMin = max(0.5, (MAX_SEA_H - ori.y) / dir.y);',
    '  if (tMin >= 235.0) {',
    '    p = ori + dir * 235.0;',
    '    return 235.0;',
    '  }',
    '  float tMax = min(235.0, -ori.y / dir.y);',
    '  float dt = max((tMax - tMin) / 26.0, 0.03);',
    '  float tPrev = tMin;',
    '  float hPrev = map_sea(ori + dir * tPrev, t);',
    '  float tHit = tMax;',
    '  float hHit = -1.0;',
    '  bool found = false;',
    '  for (int i = 1; i <= 26; i++) {',
    '    float tc = tMin + dt * float(i);',
    '    float hc = map_sea(ori + dir * tc, t);',
    '    if (hc <= 0.0) {',
    '      tHit = tc;',
    '      hHit = hc;',
    '      found = true;',
    '      break;',
    '    }',
    '    tPrev = tc;',
    '    hPrev = hc;',
    '  }',
    '  if (!found) {',
    '    p = ori + dir * tMax;',
    '    return tMax;',
    '  }',
    '  float tm = tPrev, tx = tHit, hm = hPrev, hx = hHit;',
    '  float tmid = tx;',
    '  for (int i = 0; i < 7; i++) {',
    '    tmid = mix(tm, tx, clamp(hm / max(hm - hx, 0.0001), 0.0, 1.0));',
    '    p = ori + dir * tmid;',
    '    float hmid = map_sea(p, t);',
    '    if (hmid < 0.0) { tx = tmid; hx = hmid; }',
    '    else { tm = tmid; hm = hmid; }',
    '  }',
    '  p = ori + dir * tmid;',
    '  return tmid;',
    '}',
    '',
    '// Anti-aliased finite-difference normal matching world-space pixel footprint',
    'vec3 get_normal(vec3 p, float eps, float t, float dist, vec2 mWorld, float mActive) {',
    '  vec3 n;',
    '  n.y = map_detailed(p, t, dist, mWorld, mActive);',
    '  n.x = map_detailed(vec3(p.x + eps, p.y, p.z), t, dist, mWorld, mActive) - n.y;',
    '  n.z = map_detailed(vec3(p.x, p.y, p.z + eps), t, dist, mWorld, mActive) - n.y;',
    '  n.y = eps;',
    '  return normalize(n);',
    '}',
    '',
    '// Analytical dusk sky matching paintScene() for smooth grazing reflections & horizon mist',
    'vec3 analytic_sky(vec3 rdir, vec3 sunDir) {',
    '  float elev = clamp(rdir.y, 0.0, 1.0);',
    '  vec3 cHoriz = vec3(0.95, 0.66, 0.47);',
    '  vec3 cCoral = vec3(0.80, 0.40, 0.38);',
    '  vec3 cPlum  = vec3(0.35, 0.22, 0.46);',
    '  vec3 cDusk  = vec3(0.09, 0.14, 0.34);',
    '  vec3 cNight = vec3(0.025, 0.055, 0.14);',
    '  vec3 sky = mix(cHoriz, cCoral, smoothstep(0.0, 0.12, elev));',
    '  sky = mix(sky, cPlum, smoothstep(0.09, 0.28, elev));',
    '  sky = mix(sky, cDusk, smoothstep(0.24, 0.56, elev));',
    '  sky = mix(sky, cNight, smoothstep(0.50, 0.90, elev));',
    '  float sGlow = max(dot(rdir, sunDir), 0.0);',
    '  sky += vec3(1.0, 0.70, 0.44) * pow(sGlow, 6.0) * 0.36;',
    '  sky += vec3(1.0, 0.86, 0.66) * pow(sGlow, 38.0) * 0.42;',
    '  return sky;',
    '}',
    '',
    '// Fine filigree wind-streaked seafoam noise (strictly high-detail near crests)',
    'float foam_filigree(vec2 p, float t) {',
    '  vec2 wp = vec2(p.x * 0.85, p.y * 1.9);',
    '  float w = noise(wp * 0.8 + vec2(t * 0.08, -t * 0.24)) * 0.75;',
    '  float f1 = noise(wp * 2.1 + w + vec2(t * 0.12, -t * 0.36)) * 0.5 + 0.5;',
    '  float f2 = noise(wp * 5.2 - w * 0.5 + vec2(-t * 0.18, -t * 0.58)) * 0.5 + 0.5;',
    '  return f1 * f2;',
    '}',
    '',
    'void main() {',
    '  vec2 uv = vec2(v.x, 1.0 - v.y);',
    '  // Sky above the horizon comes directly from the painted dusk + headline texture',
    '  if (uv.y < u_h - 0.0015) {',
    '    gl_FragColor = texture2D(u_scene, uv);',
    '    return;',
    '  }',
    '',
    '  float t = u_time * 0.82;',
    '  float fovY = 1.02;',
    '  vec3 ori = vec3(0.0, 4.15, 0.0);',
    '  // Exact horizon match: ray is perfectly horizontal when uv.y == u_h',
    '  float rayY = (u_h - uv.y) * fovY;',
    '  vec3 dir = normalize(vec3((uv.x - 0.5) * u_aspect, min(rayY, -0.0015), -1.0));',
    '',
    '  // Project pointer onto sea plane only when pointer is actively gliding across ocean',
    '  float mActive = u_mouse.z * smoothstep(u_h, u_h + 0.04, u_mouse.y);',
    '  vec2 mWorld = vec2(0.0, -999.0);',
    '  if (mActive > 0.005) {',
    '    vec3 mDir = normalize(vec3((u_mouse.x - 0.5) * u_aspect, min((u_h - u_mouse.y) * fovY, -0.02), -1.0));',
    '    float mT = clamp(-ori.y / mDir.y, 2.0, 80.0);',
    '    mWorld = (ori + mDir * mT).xz;',
    '  }',
    '',
    '  vec3 p;',
    '  float dist = trace_sea(ori, dir, t, p);',
    '  float eps = clamp(0.011 + 0.00075 * dist * dist, 0.011, 1.25);',
    '  vec3 n = get_normal(p, eps, t, dist, mWorld, mActive);',
    '',
    '  // Smoothly calm extreme horizon normals so distant swells settle softly into ocean mist',
    '  float farCalm = smoothstep(26.0, 140.0, dist);',
    '  n = normalize(mix(n, vec3(0.0, 1.0, 0.0), farCalm * 0.65));',
    '',
    '  // Sun direction aligned precisely to the setting sun at x = 0.70 on the horizon',
    '  vec3 sunDir = normalize(vec3((0.70 - 0.5) * u_aspect, 0.046, -1.0));',
    '  vec3 reflDir = reflect(dir, n);',
    '  reflDir.y = max(reflDir.y, 0.004);',
    '',
    '  // Softly filtered reflection back into u_scene (organic liquid shimmer of sky & headline)',
    '  float slope = 1.0 - n.y;',
    '  float rz = max(-reflDir.z, 0.25);',
    '  float reflU = 0.5 + (reflDir.x / rz) / u_aspect;',
    '  float reflV = u_h - reflDir.y / (fovY * max(rz, 0.45));',
    '  vec2 ruv = vec2(clamp(reflU, 0.004, 0.996), clamp(reflV, 0.004, u_h - 0.004));',
    '  vec2 blur = vec2(0.005, 0.007) * (0.55 + slope * 2.1 + farCalm * 0.9);',
    '  vec3 sceneRefl = texture2D(u_scene, ruv).rgb * 0.44;',
    '  sceneRefl += texture2D(u_scene, clamp(ruv + vec2(blur.x, 0.0), vec2(0.002), vec2(0.998, u_h - 0.003))).rgb * 0.19;',
    '  sceneRefl += texture2D(u_scene, clamp(ruv - vec2(blur.x, 0.0), vec2(0.002), vec2(0.998, u_h - 0.003))).rgb * 0.19;',
    '  sceneRefl += texture2D(u_scene, clamp(ruv - vec2(0.0, blur.y), vec2(0.002), vec2(0.998, u_h - 0.003))).rgb * 0.18;',
    '  // Compress bright reflected headline highlights slightly so water feels wet & natural, not chalky',
    '  sceneRefl = sceneRefl / (1.0 + max(sceneRefl - 0.68, 0.0) * 0.85);',
    '  vec3 skyAnalytic = analytic_sky(reflDir, sunDir);',
    '  float outOfBounds = smoothstep(0.0, 0.18, abs(reflU - clamp(reflU, 0.02, 0.98)));',
    '  vec3 skyRefl = mix(sceneRefl, skyAnalytic, clamp(0.32 + farCalm * 0.48 + outOfBounds * 0.68, 0.0, 0.84));',
    '',
    '  // Physical Schlick Fresnel (grazing angles mirror sunset; steep faces reveal deep Atlantic water)',
    '  float ndv = clamp(dot(n, -dir), 0.0, 1.0);',
    '  float fresnel = 0.025 + 0.975 * pow(1.0 - ndv, 4.9);',
    '  fresnel = clamp(fresnel, 0.025, 0.88);',
    '',
    '  // Deep wet Atlantic ocean body + luminous backlit sea-glass teal subsurface scattering',
    '  float swellH = swell_train(p.xz, t);',
    '  float waveHeight = clamp((p.y - 0.06) / 1.18, 0.0, 1.0);',
    '  float frontFace = smoothstep(0.02, 0.44, n.z);',
    '  float sunAlignView = pow(max(dot(dir, sunDir), 0.0), 2.4);',
    '  float diffuse = pow(max(dot(n, sunDir), 0.0) * 0.45 + 0.55, 3.2);',
    '  float crestThin = smoothstep(0.34, 0.94, waveHeight) * (0.42 + 0.58 * frontFace) * (1.0 - farCalm * 0.72);',
    '  vec3 deepOcean = vec3(0.007, 0.028, 0.062);',
    '  vec3 sssTeal   = vec3(0.028, 0.32, 0.35);',
    '  vec3 sssWarm   = vec3(0.30, 0.21, 0.14);',
    '  vec3 refracted = deepOcean + sssTeal * (diffuse * 0.16 + crestThin * (0.36 + sunAlignView * 0.52));',
    '  // Subtle warm sea-glass amber transmission right through thin sun-path wave crests',
    '  refracted += sssWarm * crestThin * sunAlignView * smoothstep(0.45, 0.92, swellH) * 0.46;',
    '  // Natural trough ambient occlusion gives heavy liquid weight to rolling valleys',
    '  float troughAO = mix(0.55, 1.0, smoothstep(0.0, 0.44, waveHeight));',
    '  refracted *= troughAO;',
    '',
    '  // Combine deep refracted Atlantic water with dusk sky & organic headline shimmer',
    '  vec3 col = mix(refracted, skyRefl * vec3(0.92, 0.94, 0.99), fresnel);',
    '',
    '  // Crisp multi-lobe golden sunset glitter path fracturing across rolling wavelets',
    '  float sunSpec = max(dot(reflDir, sunDir), 0.0);',
    '  float broadSheen = pow(sunSpec, 22.0) * 0.22;',
    '  float midGlint   = pow(sunSpec, 125.0) * 0.68;',
    '  float crispSpark = pow(sunSpec, 480.0) * 2.15 * (1.0 - farCalm * 0.50);',
    '  vec3 sunWarm = vec3(1.0, 0.74, 0.50);',
    '  vec3 sunHot  = vec3(1.0, 0.92, 0.78);',
    '  col += sunWarm * (broadSheen + midGlint) + sunHot * crispSpark;',
    '',
    '  // Delicate, realistic crest whitewater lace strictly on the steepest breaking near ridges',
    '  float nearDist = smoothstep(26.0, 5.5, dist);',
    '  float filigree = foam_filigree(p.xz, t);',
    '  float breakingLip = smoothstep(0.68, 0.96, waveHeight) * smoothstep(0.18, 0.46, slope) * smoothstep(0.38, 0.85, swellH);',
    '  float crestFoam = smoothstep(0.30, 0.62, filigree + breakingLip * 0.36) * breakingLip * nearDist;',
    '  vec3 foamCol = mix(vec3(0.62, 0.70, 0.78), vec3(0.98, 0.84, 0.74), 0.38 + 0.62 * sunAlignView);',
    '  col = mix(col, foamCol, clamp(crestFoam * 0.62, 0.0, 0.62));',
    '',
    '  // Analytical horizon atmospheric mist (never drags dark headland silhouette into the ocean!)',
    '  float sunHoriz = exp(-pow((uv.x - 0.70) * 2.55, 2.0));',
    '  vec3 horizonAtmos = mix(vec3(0.62, 0.38, 0.44), vec3(0.99, 0.72, 0.50), sunHoriz);',
    '  float coveSoft = smoothstep(0.42, 0.02, uv.x);',
    '  vec3 farOceanCol = mix(horizonAtmos, vec3(0.26, 0.22, 0.36), coveSoft * 0.46);',
    '  float haze = smoothstep(48.0, 195.0, dist);',
    '  col = mix(col, farOceanCol, haze * 0.90);',
    '',
    '  // Razor-thin anti-aliased horizon seam blend right where ocean meets sky/headland',
    '  vec3 seamCol = texture2D(u_scene, vec2(uv.x, u_h - 0.0015)).rgb;',
    '  col = mix(seamCol, col, smoothstep(0.0, 0.0045, uv.y - u_h));',
    '',
    '  // Filmic highlight rolloff BEFORE UI contrast cushion so HDR sun glints never bleed through text',
    '  col = col / (1.0 + max(col - 0.88, 0.0) * 0.55);',
    '  col = clamp(col, 0.0, 1.0);',
    '',
    '  // Smooth lower-screen contrast cushion for effortless hero copy & location meta legibility',
    '  float d = clamp((uv.y - u_h) / max(1.0 - u_h, 0.001), 0.0, 1.0);',
    '  float portrait = smoothstep(1.0, 0.65, u_aspect);',
    '  float scrimStart = mix(0.46, 0.28, portrait);',
    '  float scrimEnd   = mix(1.00, 0.78, portrait);',
    '  float scrimMax   = mix(0.80, 0.86, portrait);',
    '  col = mix(col, vec3(0.024, 0.052, 0.098), smoothstep(scrimStart, scrimEnd, d) * scrimMax);',
    '',
    '  gl_FragColor = vec4(col, 1.0);',
    '}',
  ].join('\n');

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function setupGL() {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['u_scene', 'u_time', 'u_h', 'u_mouse', 'u_aspect'].forEach(k => { u[k] = gl.getUniformLocation(program, k); });
    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(u.u_scene, 0);
  }
  function upload() {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
  }
  const t0 = performance.now();
  function frame(now) {
    if (!gl || gl.isContextLost()) throw new Error('no GL');
    mouse[0] += (target[0] - mouse[0]) * 0.08;
    mouse[1] += (target[1] - mouse[1]) * 0.08;
    if (mTargetAmp > 0 && now - lastMove > 1400) mTargetAmp = 0;
    mAmp += (mTargetAmp - mAmp) * 0.06;
    gl.viewport(0, 0, W, H);
    gl.uniform1f(u.u_time, reduce ? 14.5 : (now - t0) / 1000);
    gl.uniform1f(u.u_h, horizon);
    gl.uniform3f(u.u_mouse, mouse[0], mouse[1], mAmp);
    gl.uniform1f(u.u_aspect, W / H);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---------- 2D fallback: smooth painterly Atlantic swells & sunset reflection ----------
  function paint2D() {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no 2D');
    const hy = Math.round(H * horizon);
    const seaH = H - hy;
    ctx.drawImage(scene, 0, 0);

    // Deep Atlantic dusk ocean gradient
    const base = ctx.createLinearGradient(0, hy, 0, H);
    base.addColorStop(0, '#5a3a54');
    base.addColorStop(0.14, '#242c4c');
    base.addColorStop(0.45, '#0f233e');
    base.addColorStop(1, '#071020');
    ctx.fillStyle = base;
    ctx.fillRect(0, hy, W, seaH);

    // Exact non-overlapping wave-displaced reflection rows (zero horizontal zebra striping)
    const step = Math.max(1, Math.round(seaH / 240));
    for (let y = 0; y < seaH; y += step) {
      const hSlice = Math.min(step, seaH - y);
      const d = y / seaH;
      const srcY = Math.max(0, Math.min(hy - hSlice, Math.round(hy - y * 0.88 - hSlice)));
      const shift = Math.sin(d * 28 + 1.2) * (1.5 + d * 18) + Math.cos(d * 62) * (0.8 + d * 6);
      ctx.globalAlpha = Math.max(0.05, 0.36 * Math.pow(1 - d, 1.35));
      ctx.drawImage(scene, 0, srcY, W, hSlice, shift, hy + y, W, hSlice);
    }
    ctx.globalAlpha = 1;

    // Soft rolling Atlantic swell silhouettes with backlit teal-emerald crest edges
    const sx = W * 0.7;
    for (let i = 0; i < 11; i++) {
      const p = (i + 1) / 12;
      const d = Math.pow(p, 1.65);
      const ry = hy + d * seaH * 0.94;
      const amp = (2.5 + d * 14);
      const freq = (0.0055 - d * 0.0018);
      ctx.beginPath();
      ctx.moveTo(0, ry + amp * 2.4);
      for (let x = 0; x <= W; x += Math.max(12, W / 48)) {
        const wy = ry + Math.sin(x * freq + i * 2.1) * amp + Math.cos(x * freq * 2.1 - i) * (amp * 0.35);
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(W, ry + amp * 2.8);
      ctx.closePath();
      const swGrad = ctx.createLinearGradient(0, ry - amp, 0, ry + amp * 2.5);
      swGrad.addColorStop(0, `rgba(48, 128, 138, ${(0.18 * (0.4 + d * 0.6)).toFixed(3)})`);
      swGrad.addColorStop(0.35, `rgba(12, 32, 58, ${(0.55 * (0.35 + d * 0.65)).toFixed(3)})`);
      swGrad.addColorStop(1, 'rgba(8, 18, 36, 0)');
      ctx.fillStyle = swGrad;
      ctx.fill();

      // Soft warm sun-path shimmer riding the sunset-facing swell ridge
      const sw = W * (0.12 + d * 0.28);
      const glint = ctx.createRadialGradient(sx, ry, 0, sx, ry, sw);
      glint.addColorStop(0, `rgba(255, 214, 168, ${(0.34 * (1 - d * 0.58)).toFixed(3)})`);
      glint.addColorStop(0.45, `rgba(255, 178, 136, ${(0.14 * (1 - d * 0.58)).toFixed(3)})`);
      glint.addColorStop(1, 'rgba(255, 178, 136, 0)');
      ctx.save();
      ctx.translate(sx, ry);
      ctx.scale(1, Math.max(0.025, 0.018 + d * 0.032));
      ctx.fillStyle = glint;
      ctx.beginPath();
      ctx.arc(0, 0, sw, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Bottom contrast cushion for hero copy & location meta
    const shade = ctx.createLinearGradient(0, hy + seaH * 0.44, 0, H);
    shade.addColorStop(0, 'rgba(7, 15, 28, 0)');
    shade.addColorStop(1, 'rgba(7, 15, 28, 0.86)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, hy, W, seaH);
  }

  let useGL = false, running = false, visible = true, mode = 'none';
  let quality = 1, last = 0, slowFrames = 0, sampled = 0; // quality drops gracefully on weak GPUs

  function freshCanvas() {
    const next = canvas.cloneNode(false);
    canvas.replaceWith(next);
    canvas = next;
    canvas.width = W; canvas.height = H;
  }
  function usePhoto() {
    running = false; mode = 'photo';
    root.classList.remove('has-sea');
    canvas.hidden = true;
  }
  function use2D() {
    running = false; useGL = false;
    try {
      freshCanvas();
      paintScene();
      paint2D();
      mode = '2d';
      root.classList.add('has-sea');
    } catch (error) { usePhoto(); }
  }
  function tryGL() {
    if (forced === '0' || forced === 'off') return false;
    try {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
      if (!gl) return false;
      setupGL();
      return true;
    } catch (error) {
      gl = null;
      return false;
    }
  }

  function resize() {
    if (mode === 'photo') return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * quality;
    W = Math.max(2, Math.round(hero.clientWidth * dpr));
    H = Math.max(2, Math.round(hero.clientHeight * dpr));
    horizon = hero.clientWidth / hero.clientHeight < 0.9 ? 0.44 : 0.56;
    try {
      if (mode === 'gl') {
        canvas.width = W; canvas.height = H;
        paintScene(); upload(); frame(performance.now());
      } else if (mode === '2d') {
        canvas.width = W; canvas.height = H;
        paintScene(); paint2D();
      }
    } catch (error) {
      if (mode === 'gl') use2D(); else usePhoto();
    }
  }

  function loop(now) {
    if (!running) return;
    try { frame(now); } catch (error) { use2D(); return; }
    // Weak GPU? Drop pixel scale first before falling back to still rippled sea.
    if (last && now - last < 1000) {
      sampled++; if (now - last > 65) slowFrames++;
      if (sampled === 28) {
        if (slowFrames > 16) {
          if (quality > 0.55) { quality = 0.55; resize(); } else { use2D(); return; }
        }
        sampled = 0; slowFrames = 0;
      }
    }
    last = now;
    requestAnimationFrame(loop);
  }
  function setRunning(on) {
    const next = on && mode === 'gl' && !reduce && visible && !document.hidden;
    if (next === running) return;
    running = next;
    if (running) { last = 0; requestAnimationFrame(loop); }
  }

  // Start: measure, then try WebGL; any failure drops one step down the chain.
  const dpr0 = Math.min(window.devicePixelRatio || 1, 1.5) * quality;
  W = Math.max(2, Math.round(hero.clientWidth * dpr0));
  H = Math.max(2, Math.round(hero.clientHeight * dpr0));
  canvas.width = W; canvas.height = H;
  horizon = hero.clientWidth / hero.clientHeight < 0.9 ? 0.44 : 0.56;
  if (forced === 'off') {
    usePhoto();
  } else {
    paintScene();
    if (tryGL()) {
      try { upload(); frame(performance.now()); mode = 'gl'; useGL = true; root.classList.add('has-sea'); }
      catch (error) { gl = null; use2D(); }
    } else {
      use2D();
    }
  }

  hero.addEventListener('pointermove', event => {
    const r = hero.getBoundingClientRect();
    target[0] = (event.clientX - r.left) / r.width;
    target[1] = (event.clientY - r.top) / r.height;
    mTargetAmp = target[1] > horizon ? 1 : 0;
    lastMove = performance.now();
  });
  hero.addEventListener('pointerleave', () => { mTargetAmp = 0; });

  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); use2D(); });
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; setRunning(true); }).observe(hero);
  document.addEventListener('visibilitychange', () => setRunning(true));
  setRunning(true);
  // Repaint once the display face has loaded so the headline is set in Anton.
  if (document.fonts && document.fonts.load) document.fonts.load('400 120px Anton').then(resize, () => {});
})();
