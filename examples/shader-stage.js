// Shared lifecycle only. Each example owns its geometry, uniforms and stills.
// A classic script so the examples also run from file://.
window.createShaderStage = function createShaderStage(host, { vertex, fragment, setup, still, paint, onLeave }) {
  const mode = new URLSearchParams(location.search).get('gl');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  const backup = document.createElement('canvas');
  host.append(canvas, backup);
  for (const layer of [canvas, backup]) {
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  }

  let gl, render, ctx, photo;
  let visible = false, covered = false, paused = false, dirty = true;
  let raf = 0, last = 0, time = 0, samples = 0, slow = 0, quality = 1;
  const events = new AbortController();
  const options = { signal: events.signal };
  const supported = () => host.dataset.renderer === 'webgl2';
  const stopped = () => motion.matches || paused || !supported();

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    return shader;
  }

  function build() {
    const program = gl.createProgram();
    const vs = compile(gl.VERTEX_SHADER, vertex || `#version 300 es
      out vec2 vUv;
      void main() {
        vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
        vUv = p;
        gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
      }`);
    const fs = compile(gl.FRAGMENT_SHADER, fragment);
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(program, i);
      u[name] = gl.getUniformLocation(program, name);
    }
    gl.useProgram(program);
    render = setup(gl, program, u);
  }

  function resize() {
    if (!supported() && !ctx) return;
    const layer = supported() ? canvas : backup;
    const width = host.clientWidth, height = host.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75,
      Math.sqrt(2300000 / Math.max(1, width * height))) * (supported() ? quality : 1);
    const w = Math.max(2, Math.round(width * ratio)), h = Math.max(2, Math.round(height * ratio));
    if (layer.width !== w || layer.height !== h) {
      layer.width = w;
      layer.height = h;
      invalidate();
    }
  }

  function drawStill() {
    const src = still();
    if (photo?.getAttribute('src') !== src) {
      photo = new Image();
      photo.onload = invalidate;
      photo.src = src;
      host.style.backgroundImage = 'url("' + src + '")';
    }
    if (!ctx || !photo.naturalWidth) return;
    const w = backup.width, h = backup.height;
    ctx.clearRect(0, 0, w, h);
    if (paint) paint(ctx, photo, w, h);
    else ctx.drawImage(photo, 0, 0, w, h);
  }

  function useStill() {
    canvas.style.display = 'none';
    ctx = mode === 'off' ? null : backup.getContext('2d');
    backup.style.display = ctx ? 'block' : 'none';
    host.dataset.renderer = ctx ? '2d' : 'css';
    resize();
    sync();
  }

  function start() {
    if (mode === '2d' || mode === 'off') return useStill();
    try {
      gl = canvas.getContext('webgl2', { alpha: false, antialias: !!vertex, depth: !!vertex });
      if (!gl) return useStill();
      build();
      canvas.style.display = 'block';
      backup.style.display = 'none';
      host.dataset.renderer = 'webgl2';
      resize();
      sync();
    } catch (error) {
      console.warn('Using stage still.', error);
      useStill();
    }
  }

  function tick(now) {
    raf = 0;
    dirty = false;
    if (!supported()) return drawStill();
    if (gl.isContextLost()) return useStill();
    const delta = last ? now - last : 0;
    last = now;
    const dt = stopped() ? 0 : Math.min(0.06, delta / 1000);
    time += dt;
    const w = canvas.width, h = canvas.height;
    gl.viewport(0, 0, w, h);
    try {
      render({ time, dt, w, h, staticFrame: stopped() });
    } catch (error) {
      console.warn('Using stage still.', error);
      return useStill();
    }
    // Ignore initialization, tab changes and user-requested single frames.
    if (!stopped() && delta > 0) {
      if (delta > 42) slow++;
      if (++samples === 32) {
        if (slow > 16) {
          if (quality <= 0.55) return useStill();
          quality *= 0.72;
          resize();
        }
        samples = slow = 0;
      }
    }
    schedule();
  }

  function schedule() {
    if (!raf && visible && !covered && !document.hidden && (dirty || !stopped())) {
      raf = requestAnimationFrame(tick);
    }
  }
  function invalidate() {
    dirty = true;
    schedule();
  }
  function sync() {
    cancelAnimationFrame(raf);
    raf = last = samples = slow = 0;
    invalidate();
  }
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    useStill();
  }, options);
  canvas.addEventListener('webglcontextrestored', start, options);
  const bounds = new ResizeObserver(resize);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) onLeave?.();
    sync();
  });
  bounds.observe(host);
  intersection.observe(host);
  document.addEventListener('visibilitychange', sync, options);
  motion.addEventListener('change', sync, options);
  window.addEventListener('pageshow', sync, options);
  start();

  return {
    invalidate,
    get frozen() { return stopped(); },
    pause(value) {
      if (value !== paused) { paused = value; sync(); }
      else invalidate();
    },
    cover(value) { covered = value; sync(); },
    destroy() {
      visible = false;
      cancelAnimationFrame(raf);
      events.abort();
      bounds.disconnect();
      intersection.disconnect();
      canvas.remove();
      backup.remove();
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
};
