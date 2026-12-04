// Southline hero: paints the dusk sky, clouds, sun, headland, and headline into a texture,
// and runs an ultra-lightweight single-pass analytic WebGL ocean shader (zero ray-marching)
// with rich 3D wave shadows, backlit Atlantic teal crests, golden sunset glitter, live liquid
// mirror reflections of the headline & headland, and subtle pointer ripples when moving over water.
// Fallback chain: analytic WebGL water -> rippled 2D mirror -> plain photo with real HTML text.
// Freezes under prefers-reduced-motion and pauses automatically when off-screen or hidden.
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
  const mouse = [0.5, 0.75], target = [0.5, 0.75];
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

    // Warm sunset bloom around the setting sun
    const sx = W * 0.7;
    const glow = sctx.createRadialGradient(sx, hy, 0, sx, hy, Math.max(W, H) * 0.52);
    glow.addColorStop(0, 'rgba(255, 224, 174, 0.92)');
    glow.addColorStop(0.14, 'rgba(255, 176, 128, 0.44)');
    glow.addColorStop(0.38, 'rgba(232, 118, 108, 0.16)');
    glow.addColorStop(1, 'rgba(220, 100, 105, 0)');
    sctx.fillStyle = glow;
    sctx.fillRect(0, 0, W, hy + 4);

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

    // Distant headland silhouette closing the cove on the left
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

    // Subtle warm horizon mist veil unifying headland and dusk sky
    const mist = sctx.createLinearGradient(0, hy - H * 0.055, 0, hy + 2);
    mist.addColorStop(0, 'rgba(255, 182, 134, 0)');
    mist.addColorStop(1, 'rgba(255, 192, 146, 0.20)');
    sctx.fillStyle = mist;
    sctx.fillRect(0, hy - H * 0.055, W, H * 0.055 + 2);

    // Display headline set in the sky so the water mirrors and ripples it cleanly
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

  // ---------- Ultra-Lightweight Single-Pass Analytic WebGL Mirror-Ocean ----------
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
    'float hash(vec2 p) {',
    '  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);',
    '}',
    'float noise(vec2 p) {',
    '  vec2 i = floor(p), f = fract(p);',
    '  vec2 w = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x),',
    '             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x), w.y) - 0.5;',
    '}',
    '',
    '// Single-pass asymmetric wave component: returns vec3(height, dH/dx, dH/dz) analytically!',
    'vec3 wave_comp(vec2 p, vec2 dir, float freq, float speed, float amp, float skew, float phaseOffset, float t) {',
    '  float phi = dot(p, dir) * freq + t * speed + phaseOffset;',
    '  float sp = sin(phi);',
    '  float cp = cos(phi);',
    '  float phs = phi + skew * sp;',
    '  float h = sin(phs) * amp;',
    '  float dh = cos(phs) * (1.0 + skew * cp) * freq * amp;',
    '  return vec3(h, dh * dir.x, dh * dir.y);',
    '}',
    '',
    'void main() {',
    '  vec2 uv = vec2(v.x, 1.0 - v.y);',
    '  if (uv.y < u_h - 0.001) {',
    '    gl_FragColor = texture2D(u_scene, uv);',
    '    return;',
    '  }',
    '',
    '  float d = clamp((uv.y - u_h) / max(1.0 - u_h, 0.001), 0.0, 1.0);',
    '  // Perspective projection onto the sea plane (far swells compress smoothly into horizon)',
    '  float z = 1.0 / (d + 0.068);',
    '  vec2 p = vec2((uv.x - 0.5) * u_aspect * z * 1.12, z * 1.48);',
    '  float t = u_time * 0.85;',
    '',
    '  // Gentle organic coastal curve warp so swell lines undulate naturally across the bay',
    '  float warp = sin(p.x * 0.24 + p.y * 0.12 - t * 0.22) * 0.85',
    '             + cos(p.x * 0.15 - p.y * 0.28 + t * 0.16) * 0.55;',
    '',
    '  // Distance-based anti-aliasing weights for high-frequency wavelets (zero far-field sparkle)',
    '  float midW  = smoothstep(13.5, 2.2, z);',
    '  float nearW = smoothstep(8.2, 1.4, z);',
    '  float fineW = smoothstep(5.4, 1.0, z);',
    '',
    '  // Sum 6 analytical asymmetric directional ocean waves (ultra-lightweight, zero ray-marching)',
    '  vec3 w = vec3(0.0);',
    '  // 1. Primary rolling Atlantic groundswell marching toward shore',
    '  w += wave_comp(p, normalize(vec2( 0.08, 1.00)), 0.82, 1.15, 0.30, 0.38, warp, t);',
    '  // 2. Secondary oblique crossing swell',
    '  w += wave_comp(p, normalize(vec2(-0.26, 0.96)), 1.32, 1.48, 0.19, 0.32, warp * 0.7 + 1.8, t);',
    '  // 3. Medium rolling bay swell',
    '  w += wave_comp(p, normalize(vec2( 0.34, 0.94)), 2.15, 1.88, 0.12, 0.24, warp * 0.5 + 3.4, t);',
    '  // 4. Wind chop wavelets (mid-to-near)',
    '  w += wave_comp(p, normalize(vec2(-0.48, 0.88)), 3.55, 2.32, 0.075 * midW,  0.20, 0.9, t);',
    '  // 5. Crisp capillary cross-ripples (foreground)',
    '  w += wave_comp(p, normalize(vec2( 0.64, 0.77)), 6.10, 2.95, 0.044 * nearW, 0.14, 2.5, t);',
    '  // 6. Micro wind shimmer facets (close foreground)',
    '  w += wave_comp(p, normalize(vec2(-0.74, 0.67)), 9.80, 3.55, 0.024 * fineW, 0.10, 4.1, t);',
    '',
    '  // Cheap 2-tap organic wind-ripple micro-detail so specular highlights shatter naturally like real water',
    '  vec2 ripUV = vec2(p.x * 1.15, p.y * 2.2);',
    '  vec2 microN = vec2(',
    '    noise(ripUV * 1.6 + vec2(t * 0.24, t * 0.68)) + noise(ripUV * 3.4 + vec2(-t * 0.35, t * 1.05)) * 0.55,',
    '    noise(ripUV * 1.9 + vec2(-t * 0.20, t * 0.78) + 7.3) + noise(ripUV * 3.8 + vec2(t * 0.30, t * 1.15) + 3.1) * 0.55',
    '  ) * (0.28 * midW + 0.22 * nearW);',
    '  w.yz += microN;',
    '',
    '  // Interactive pointer ripples ONLY while cursor actively moves over the water',
    '  float mActive = u_mouse.z * smoothstep(u_h, u_h + 0.03, u_mouse.y);',
    '  if (mActive > 0.005) {',
    '    vec2 mp = vec2((uv.x - u_mouse.x) * u_aspect, (uv.y - u_mouse.y) * 1.65);',
    '    float md = length(mp);',
    '    float env = exp(-md * 7.5) * mActive;',
    '    float ringH = sin(md * 64.0 - t * 5.8) * env * 0.14;',
    '    float ringD = cos(md * 64.0 - t * 5.8) * 64.0 * env * 0.024;',
    '    vec2 mdir = mp / max(md, 0.001);',
    '    w.x += ringH;',
    '    w.yz += mdir * ringD;',
    '  }',
    '',
    '  // Calm extreme horizon slopes slightly for silky atmospheric perspective',
    '  float farCalm = smoothstep(5.5, 14.5, z);',
    '  vec2 grad = w.yz * mix(0.64, 0.22, farCalm);',
    '  // Exact 3D surface normal: +Y up, +Z toward viewer (front wave face has n.z > 0)',
    '  vec3 n = normalize(vec3(-grad.x, 1.0, grad.y));',
    '',
    '  // 3D view & sun vectors aligned precisely to the setting sun at x = 0.70 on the horizon',
    '  vec3 viewDir = normalize(vec3((uv.x - 0.5) * u_aspect, -(uv.y - u_h) * 1.15 - 0.04, -1.0));',
    '  vec3 sunDir  = normalize(vec3((0.70 - 0.5) * u_aspect, 0.055, -1.0));',
    '  vec3 reflDir = reflect(viewDir, n);',
    '',
    '  // Liquid mirror reflection of u_scene (preserves crisp mirrored FIND YOUR / FIRST WAVE + headland + sun!)',
    '  float distAmp = mix(0.012, 0.064, pow(d, 0.72));',
    '  vec2 reflOff = vec2(n.x * distAmp * 0.85, n.z * distAmp * 1.28);',
    '  float ry = u_h - (uv.y - u_h) * 1.08 + reflOff.y;',
    '  vec2 ruv = vec2(clamp(uv.x + reflOff.x, 0.002, 0.998), clamp(ry, 0.002, u_h - 0.002));',
    '  // Soft liquid anti-aliasing so mirrored letters glide smoothly across rolling crests',
    '  vec2 aa = vec2(0.0020, 0.0030) * (0.5 + d * 1.0);',
    '  vec3 mirror = texture2D(u_scene, ruv).rgb * 0.58',
    '              + texture2D(u_scene, clamp(ruv + vec2(aa.x, 0.0), vec2(0.002), vec2(0.998, u_h - 0.002))).rgb * 0.21',
    '              + texture2D(u_scene, clamp(ruv - vec2(aa.x, 0.0), vec2(0.002), vec2(0.998, u_h - 0.002))).rgb * 0.21;',
    '',
    '  // Physical Fresnel + wave-slope modulation (sunlit wave backs mirror brightly; shadowed front faces dip dark!)',
    '  float ndv = clamp(dot(n, -viewDir), 0.0, 1.0);',
    '  float fresnel = clamp(0.10 + 0.84 * pow(1.0 - ndv, 3.2), 0.10, 0.92);',
    '  // Real 3D wave shadows: steep shoreward faces (n.z > 0) block sunset sky & cast rich rolling shadows',
    '  float frontFace = smoothstep(-0.08, 0.40, n.z);',
    '  float backSlope = smoothstep(0.08, -0.34, n.z);',
    '  float waveHeight = clamp(w.x * 0.88 + 0.5, 0.0, 1.0);',
    '  float troughShadow = mix(0.40, 1.0, smoothstep(0.05, 0.65, waveHeight));',
    '',
    '  // Deep Atlantic ocean body + subtle backlit emerald-teal subsurface glow inside thin crests',
    '  vec3 deepNavy  = vec3(0.009, 0.028, 0.062);',
    '  vec3 sssTeal   = vec3(0.032, 0.28, 0.32);',
    '  float sunView  = pow(max(dot(viewDir, sunDir), 0.0), 2.2);',
    '  float crestGlow = smoothstep(0.44, 0.95, waveHeight) * frontFace * (1.0 - farCalm * 0.65);',
    '  vec3 waterBody = (deepNavy + sssTeal * (crestGlow * (0.45 + 0.48 * sunView))) * troughShadow;',
    '',
    '  // Modulate mirror intensity by wave shadow: wave backs shine cleanly, shaded fronts drop into deep shadow!',
    '  float reflStrength = fresnel * mix(0.94, 0.44, frontFace * (0.45 + 0.55 * d)) * mix(1.0, 0.38, pow(d, 0.82));',
    '  vec3 tintedMirror = mirror * mix(vec3(0.86, 0.91, 1.00), vec3(1.04, 0.97, 0.94), backSlope * (0.4 + 0.6 * sunView));',
    '  vec3 col = mix(waterBody, tintedMirror, clamp(reflStrength, 0.07, 0.92));',
    '  // Rich trough & front-face wave shadows giving dramatic 3D relief across the mirrored surface',
    '  col *= mix(0.60, 1.06, troughShadow * (1.0 - frontFace * 0.26));',
    '',
    '  // Crisp shattered sunset specular shimmer along the sun path under x = 0.70 (fades smoothly over bottom copy)',
    '  float sunPath = exp(-pow((uv.x - 0.70) * 3.4, 2.0));',
    '  float specFade = 1.0 - smoothstep(0.42, 0.86, d) * 0.78;',
    '  float sunSpec = max(dot(normalize(reflDir), sunDir), 0.0);',
    '  float broadSheen = pow(sunSpec, 30.0) * 0.24 * (0.35 + 0.65 * sunPath) * specFade;',
    '  float sharpGlint = pow(sunSpec, 280.0) * 1.55 * (0.25 + 0.75 * sunPath) * specFade * (1.0 - farCalm * 0.35);',
    '  col += vec3(1.0, 0.78, 0.56) * broadSheen + vec3(1.0, 0.93, 0.80) * sharpGlint;',
    '',
    '  // Subtle analytical horizon mist (blends distant swells smoothly without dragging headland shadow down!)',
    '  float sunHoriz = exp(-pow((uv.x - 0.70) * 2.5, 2.0));',
    '  vec3 horizMist = mix(vec3(0.58, 0.36, 0.44), vec3(0.99, 0.73, 0.52), sunHoriz);',
    '  float coveSoft = smoothstep(0.40, 0.02, uv.x);',
    '  horizMist = mix(horizMist, vec3(0.24, 0.20, 0.35), coveSoft * 0.48);',
    '  col = mix(col, horizMist, smoothstep(8.5, 15.0, z) * 0.55);',
    '',
    '  // Razor-thin anti-aliased horizon seam right where water meets sky/headland',
    '  vec3 seam = texture2D(u_scene, vec2(uv.x, u_h - 0.0015)).rgb;',
    '  col = mix(seam, col, smoothstep(0.0, 0.0055, uv.y - u_h));',
    '',
    '  // Filmic highlight rolloff BEFORE bottom text scrim so sun glints never wash out white copy',
    '  col = col / (1.0 + max(col - 0.88, 0.0) * 0.52);',
    '  col = clamp(col, 0.0, 1.0);',
    '',
    '  // Smooth lower-screen contrast cushion for effortless hero copy & meta legibility',
    '  float portrait = smoothstep(1.0, 0.65, u_aspect);',
    '  float scrimStart = mix(0.44, 0.30, portrait);',
    '  float scrimEnd   = mix(0.94, 0.76, portrait);',
    '  float scrimMax   = mix(0.88, 0.92, portrait);',
    '  col = mix(col, vec3(0.026, 0.054, 0.102), smoothstep(scrimStart, scrimEnd, d) * scrimMax);',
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

  // ---------- 2D fallback: smooth rippled mirror reflection with wave shadows ----------
  function paint2D() {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no 2D');
    const hy = Math.round(H * horizon);
    const seaH = H - hy;
    ctx.drawImage(scene, 0, 0);

    const base = ctx.createLinearGradient(0, hy, 0, H);
    base.addColorStop(0, '#4f3554');
    base.addColorStop(0.18, '#1c2848');
    base.addColorStop(0.52, '#0d1f3a');
    base.addColorStop(1, '#071020');
    ctx.fillStyle = base;
    ctx.fillRect(0, hy, W, seaH);

    // Non-overlapping rippled mirror strips (preserves headline reflection cleanly)
    const step = Math.max(1, Math.round(seaH / 220));
    for (let y = 0; y < seaH; y += step) {
      const hSlice = Math.min(step, seaH - y);
      const d = y / seaH;
      const srcY = Math.max(0, Math.min(hy - hSlice, Math.round(hy - y * 1.04 - hSlice)));
      const shift = Math.sin(d * 26 + 1.2) * (1.5 + d * 16) + Math.cos(d * 58) * (0.7 + d * 5);
      const waveShadow = 0.72 + 0.28 * Math.sin(d * 34 + 0.6);
      ctx.globalAlpha = Math.max(0.06, 0.54 * Math.pow(1 - d, 1.1) * waveShadow);
      ctx.drawImage(scene, 0, srcY, W, hSlice, shift, hy + y, W, hSlice);
    }
    ctx.globalAlpha = 1;

    const shade = ctx.createLinearGradient(0, hy + seaH * 0.44, 0, H);
    shade.addColorStop(0, 'rgba(7, 15, 28, 0)');
    shade.addColorStop(1, 'rgba(7, 15, 28, 0.88)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, hy, W, seaH);
  }

  let running = false, visible = true, mode = 'none';
  // Keep pixel budget light (<= 1.25x DPR) so GPU load stays whisper-quiet on laptops
  let quality = 1, last = 0, slowFrames = 0, sampled = 0;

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
    running = false;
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
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' });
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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25) * quality;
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

  // Smooth ~30fps cap keeps ocean motion silky while cutting GPU power draw in half
  function loop(now) {
    if (!running) return;
    if (!last || now - last >= 30) {
      try { frame(now); } catch (error) { use2D(); return; }
      if (last && now - last < 1000) {
        sampled++; if (now - last > 85) slowFrames++;
        if (sampled === 24) {
          if (slowFrames > 14) {
            if (quality > 0.6) { quality = 0.6; resize(); } else { use2D(); return; }
          }
          sampled = 0; slowFrames = 0;
        }
      }
      last = now;
    }
    requestAnimationFrame(loop);
  }
  function setRunning(on) {
    const next = on && mode === 'gl' && !reduce && visible && !document.hidden;
    if (next === running) return;
    running = next;
    if (running) { last = 0; requestAnimationFrame(loop); }
  }

  const dpr0 = Math.min(window.devicePixelRatio || 1, 1.25) * quality;
  W = Math.max(2, Math.round(hero.clientWidth * dpr0));
  H = Math.max(2, Math.round(hero.clientHeight * dpr0));
  canvas.width = W; canvas.height = H;
  horizon = hero.clientWidth / hero.clientHeight < 0.9 ? 0.44 : 0.56;
  if (forced === 'off') {
    usePhoto();
  } else {
    paintScene();
    if (tryGL()) {
      try { upload(); frame(performance.now()); mode = 'gl'; root.classList.add('has-sea'); }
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
  if (document.fonts && document.fonts.load) document.fonts.load('400 120px Anton').then(resize, () => {});
})();
