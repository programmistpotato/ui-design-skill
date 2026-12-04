// Southline hero: the sky and the headline are painted into a texture, and a WebGL
// shader turns the lower part of the screen into water that reflects them.
// Fallback chain, so the first screen is never empty:
//   WebGL water -> still 2D reflection on a fresh canvas -> the plain photo with real HTML text.
// Freezes under reduced motion. Add ?gl=0 to force the 2D version, ?gl=off to force the photo.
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
  let W = 0, H = 0, horizon = 0.62;
  const mouse = [0.5, 0.95], target = [0.5, 0.95];

  function paintScene() {
    scene.width = W; scene.height = H;
    const hy = Math.round(H * horizon);

    const sky = sctx.createLinearGradient(0, 0, 0, hy);
    sky.addColorStop(0, '#081028');
    sky.addColorStop(0.4, '#1e2b66');
    sky.addColorStop(0.72, '#6f4387');
    sky.addColorStop(0.9, '#e0736a');
    sky.addColorStop(1, '#ffb27a');
    sctx.fillStyle = sky;
    sctx.fillRect(0, 0, W, hy + 2);

    const sx = W * 0.7;
    const glow = sctx.createRadialGradient(sx, hy, 0, sx, hy, H * 0.55);
    glow.addColorStop(0, 'rgba(255,214,160,.9)');
    glow.addColorStop(0.16, 'rgba(255,165,120,.38)');
    glow.addColorStop(1, 'rgba(255,140,110,0)');
    sctx.fillStyle = glow;
    sctx.fillRect(0, 0, W, hy + 2);
    sctx.fillStyle = 'rgba(255,238,210,.96)';
    sctx.beginPath();
    sctx.arc(sx, hy + H * 0.01, Math.max(8, H * 0.034), Math.PI, 0);
    sctx.fill();

    // The headland that closes the cove on the left.
    sctx.fillStyle = '#100d26';
    sctx.beginPath();
    sctx.moveTo(0, hy);
    sctx.lineTo(0, hy - H * 0.075);
    sctx.bezierCurveTo(W * 0.05, hy - H * 0.09, W * 0.12, hy - H * 0.052, W * 0.2, hy - H * 0.032);
    sctx.bezierCurveTo(W * 0.27, hy - H * 0.018, W * 0.31, hy - H * 0.006, W * 0.37, hy);
    sctx.closePath();
    sctx.fill();

    // The headline, set in the sky so the sea can reflect it.
    const pad = Math.max(W * 0.045, 20 * (window.devicePixelRatio || 1));
    const narrow = W / H < 0.9;
    let size = Math.min(W * (narrow ? 0.2 : 0.155), hy * (narrow ? 0.3 : 0.36));
    const lines = ['FIND YOUR', 'FIRST WAVE'];
    sctx.font = '400 ' + size + 'px Anton, Impact, "Arial Narrow", sans-serif';
    const widest = Math.max(...lines.map(l => sctx.measureText(l).width));
    if (widest > W - pad * 2) {
      size *= (W - pad * 2) / widest;
      sctx.font = '400 ' + size + 'px Anton, Impact, "Arial Narrow", sans-serif';
    }
    sctx.fillStyle = '#fff4ea';
    sctx.textBaseline = 'alphabetic';
    const b2 = hy - size * 0.07, b1 = b2 - size * 0.98;
    sctx.textAlign = 'left';
    sctx.fillText(lines[0], pad, b1);
    sctx.textAlign = narrow ? 'left' : 'right';
    sctx.fillText(lines[1], narrow ? pad : W - pad, b2);
  }

  // ---------- WebGL ----------
  let gl = null, program, texture, u = {};
  const VERT = 'attribute vec2 a; varying vec2 v; void main(){ v = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }';
  const FRAG = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'varying vec2 v;',
    'uniform sampler2D u_scene; uniform float u_time; uniform float u_h; uniform vec2 u_mouse; uniform float u_aspect;',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 w = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x), w.y); }',
    'float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }',
    'void main(){',
    '  vec2 uv = vec2(v.x, 1.0 - v.y);',
    '  if (uv.y < u_h) { gl_FragColor = texture2D(u_scene, uv); return; }',
    '  float d = (uv.y - u_h) / (1.0 - u_h);',
    '  float z = 1.0 / (d + 0.06);',
    '  vec2 q = vec2((uv.x - 0.5) * u_aspect * z * 0.9, z * 1.4);',
    '  float t = u_time;',
    '  vec2 n = vec2(fbm(q * 0.9 + vec2(t * 0.08, t * 0.35)), fbm(q * 1.7 + vec2(-t * 0.12, t * 0.5) + 5.2)) - 0.5;',
    '  vec2 mp = vec2((uv.x - u_mouse.x) * u_aspect, (uv.y - u_mouse.y) * 1.8);',
    '  float md = length(mp);',
    '  float ring = sin(md * 80.0 - t * 4.5) * exp(-md * 8.0) * step(u_h, u_mouse.y);',
    '  float amp = mix(0.005, 0.05, d);',
    '  vec2 off = n * amp + vec2(ring * 0.01, ring * 0.018);',
    '  float ry = u_h - (uv.y - u_h) * 1.15 + off.y;',
    '  vec3 refl = texture2D(u_scene, vec2(uv.x + off.x, clamp(ry, 0.002, u_h - 0.002))).rgb;',
    '  vec3 deep = vec3(0.018, 0.05, 0.1);',
    '  float fres = mix(0.9, 0.16, pow(d, 0.55));',
    '  vec3 col = mix(deep, refl * vec3(0.9, 0.95, 1.0), fres);',
    '  float glint = smoothstep(0.64, 0.92, fbm(q * 3.2 + vec2(t * 0.3, -t * 0.6)));',
    '  float path = exp(-pow((uv.x - 0.7) * 5.5, 2.0));',
    '  col += vec3(1.0, 0.78, 0.6) * glint * (0.12 + 0.7 * path) * (1.0 - d * 0.6);',
    '  col = mix(col, deep, smoothstep(0.22, 0.95, d) * 0.86);',
    '  vec3 edge = texture2D(u_scene, vec2(uv.x, u_h - 0.003)).rgb;',
    '  col = mix(edge, col, smoothstep(0.0, 0.01, uv.y - u_h));',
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
    gl.viewport(0, 0, W, H);
    gl.uniform1f(u.u_time, reduce ? 12.0 : (now - t0) / 1000);
    gl.uniform1f(u.u_h, horizon);
    gl.uniform2f(u.u_mouse, mouse[0], mouse[1]);
    gl.uniform1f(u.u_aspect, W / H);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---------- 2D fallback: a still, softened mirror image ----------
  function paint2D() {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no 2D');
    const hy = Math.round(H * horizon);
    ctx.drawImage(scene, 0, 0);
    ctx.save();
    ctx.translate(0, hy);
    ctx.scale(1, -0.87);
    ctx.globalAlpha = 0.55;
    ctx.drawImage(scene, 0, 0, W, hy, 0, -hy, W, hy);
    ctx.restore();
    const shade = ctx.createLinearGradient(0, hy, 0, H);
    shade.addColorStop(0, 'rgba(5,13,26,.35)');
    shade.addColorStop(1, 'rgba(5,13,26,.92)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, hy, W, H - hy);
  }

  let useGL = false, running = false, visible = true, mode = 'none';
  let quality = 1, last = 0, slowFrames = 0, sampled = 0; // quality drops on weak GPUs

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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75) * quality;
    W = Math.max(2, Math.round(hero.clientWidth * dpr));
    H = Math.max(2, Math.round(hero.clientHeight * dpr));
    horizon = hero.clientWidth / hero.clientHeight < 0.9 ? 0.44 : 0.62;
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
    // Weak GPU? Render fewer pixels first, then give up on motion and keep a still sea.
    if (last && now - last < 1000) {
      sampled++; if (now - last > 55) slowFrames++;
      if (sampled === 24) {
        if (slowFrames > 12) {
          if (quality > 0.55) { quality = 0.5; resize(); } else { use2D(); return; }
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
  const dpr0 = Math.min(window.devicePixelRatio || 1, 1.75) * quality;
  W = Math.max(2, Math.round(hero.clientWidth * dpr0));
  H = Math.max(2, Math.round(hero.clientHeight * dpr0));
  canvas.width = W; canvas.height = H;
  horizon = hero.clientWidth / hero.clientHeight < 0.9 ? 0.44 : 0.62;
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
  });
  hero.addEventListener('pointerleave', () => { target[0] = 0.5; target[1] = 0.95; });

  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); use2D(); });
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; setRunning(true); }).observe(hero);
  document.addEventListener('visibilitychange', () => setRunning(true));
  setRunning(true);
  // Repaint once the display face has loaded so the headline is set in Anton.
  if (document.fonts && document.fonts.load) document.fonts.load('400 120px Anton').then(resize, () => {});
})();
