# Real-Time WebGL2 & GLSL ES 3.00 Engineering Reference (Tier-3)

*Tier-3 On-Demand Reference — `0` tokens loaded at startup; read when implementing a real-time WebGL2 hero, ferrofluid simulation, thin-film iridescent material, refractive glass SDF, or interactive 3D relief stage.*

Choose a technique from the subject and the interaction. The examples below are independent building blocks. The [working scenes](#worked-implementations) show three different ways to use them.

---

## 1. Zero-VBO Fullscreen Triangle Vertex Shader (`#version 300 es`)

One oversized triangle covers NDC `[-1, 1]` without diagonal seam artifacts and requires zero vertex buffer setup:

```glsl
#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
```

Draw with `gl.drawArrays(gl.TRIANGLES, 0, 3)` (bind an empty VAO in WebGL2).

---

## 2. Physically-Inspired Optical & Lighting Kit (GLSL ES 3.00)

Use the functions that fit the material and colour space. Tone-map linear light before display encoding. Skip a second gamma conversion if the colours are already display encoded.

```glsl
// Smooth value noise + 4-octave FBM
float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return s;
}

// Smooth union for organic SDF blending (liquid + emergent form)
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

// Thin-film interference (oil-slick / titanium oxide iridescence)
// ndv = dot(normal, view), opd = optical path difference (0.6..3.2)
vec3 thinFilm(float ndv, float opd) {
  float phase = 6.28318 * (opd * sqrt(max(0.08, 1.0 - (1.0 - ndv * ndv) * 0.58)));
  vec3 irid = 0.5 + 0.5 * cos(phase + vec3(0.0, 2.094, 4.188));
  return pow(irid, vec3(1.6)) * 1.45;
}

// Studio darkroom environment: pitch-black void + narrow overhead softbox strips.
// Keeping 85% of the sphere near-black makes flat liquid read as glossy obsidian
// while sharp white contour bands fire strictly on wave crests and beveled edges.
float square(float x) { return x * x; }
vec3 studioEnv(vec3 R) {
  vec3 base = vec3(0.003, 0.0035, 0.005);
  float topStrip = exp(-square((R.y - 0.34) * 14.0)) * 1.55;
  float midRibbon = exp(-square((R.y + 0.22) * 16.0)) * 1.25;
  float edgeHair = exp(-square((abs(R.y) - 0.11) * 24.0)) * 0.38;
  float keySpec = pow(max(0.0, dot(R, normalize(vec3(-0.26, 0.68, 0.68)))), 32.0) * 2.5;
  float rimSpec = pow(max(0.0, dot(R, normalize(vec3(0.48, -0.42, 0.76)))), 22.0) * 1.25;
  return base
    + vec3(0.92, 0.94, 1.00) * topStrip
    + vec3(0.80, 0.84, 0.94) * midRibbon
    + vec3(0.68, 0.72, 0.80) * edgeHair
    + vec3(1.00, 0.99, 0.98) * keySpec
    + vec3(0.76, 0.84, 1.00) * rimSpec;
}

// Subtle metallic micro-flecks suspended in dark fluid (never loud glitter)
float microFlecks(vec2 uv, vec3 N, vec3 V, float time) {
  vec2 cell = floor(uv * 170.0);
  float rnd = hash21(cell);
  if (rnd < 0.978) return 0.0;
  vec2 f = fract(uv * 170.0) - 0.5;
  float dotMask = 1.0 - smoothstep(0.04, 0.26, length(f));
  float twinkle = 0.55 + 0.45 * sin(time * 1.3 + rnd * 90.0);
  float spec = pow(max(0.0, dot(reflect(-V, N), normalize(vec3(0.1, 0.7, 0.7)))), 4.0);
  return dotMask * twinkle * (0.25 + 0.75 * spec);
}

// ACES Filmic Tone Mapping + Gamma 2.2 + anti-banding dither
vec3 filmicFinish(vec3 col, vec2 fragCoord) {
  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
  col = clamp((col * (a * col + b)) / (col * (c * col + d) + e), 0.0, 1.0);
  col = pow(col, vec3(1.0 / 2.2));
  float dither = (hash21(fragCoord) - 0.5) / 255.0;
  return clamp(col + dither, 0.0, 1.0);
}
```

---

## 3. Archetype A: Interactive Ferrofluid + Emergent 3D Sculpture

### CPU heightfield solver (`Float32Array` to packed `RGBA8`)

A 144×96 grid supports viscous damping, pointer magnetic lift, and ambient organic swells without requiring `EXT_color_buffer_float` FBO support:

```js
function createFluidGrid(gw = 144, gh = 96) {
  const n = gw * gh;
  const h = new Float32Array(n);
  const v = new Float32Array(n);
  const next = new Float32Array(n);
  const rgba = new Uint8Array(n * 4); // Packed height + velocity works on EVERY WebGL2 GPU (even without float textures)

  function lift(nx, ny, radius, strength) {
    const cx = nx * gw, cy = ny * gh;
    const r = radius * gh, r2 = r * r;
    const x0 = Math.max(1, Math.floor(cx - r * 2.2)), x1 = Math.min(gw - 2, Math.ceil(cx + r * 2.2));
    const y0 = Math.max(1, Math.floor(cy - r * 2.2)), y1 = Math.min(gh - 2, Math.ceil(cy + r * 2.2));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const w = Math.exp(-(dx * dx + dy * dy) / r2);
        v[y * gw + x] += strength * w;
      }
    }
  }

  function step(dt, time) {
    const c2 = 24.0;          // wave propagation speed
    const damp = Math.exp(-2.8 * dt); // viscous ferrofluid damping
    // Gentle autonomous magnetic swells so the idle surface always breathes
    lift(0.28 + Math.sin(time * 0.37) * 0.16, 0.36 + Math.cos(time * 0.29) * 0.14, 0.16, 0.18 * dt);
    lift(0.72 + Math.cos(time * 0.31) * 0.14, 0.62 + Math.sin(time * 0.41) * 0.12, 0.14, -0.14 * dt);

    for (let y = 1; y < gh - 1; y++) {
      const row = y * gw;
      for (let x = 1; x < gw - 1; x++) {
        const i = row + x;
        const lap = h[i - 1] + h[i + 1] + h[i - gw] + h[i + gw] - 4.0 * h[i];
        v[i] = (v[i] + lap * c2 * dt) * damp;
        next[i] = Math.max(-1.0, Math.min(1.0, h[i] + v[i] * dt));
      }
    }
    h.set(next);
    // Pack height (-1..1 -> 0..255 in R) and velocity (-1..1 -> 0..255 in G) for universal RGBA8 linear filtering
    for (let i = 0; i < n; i++) {
      rgba[i * 4]     = Math.max(0, Math.min(255, Math.round((h[i] * 0.5 + 0.5) * 255)));
      rgba[i * 4 + 1] = Math.max(0, Math.min(255, Math.round((Math.tanh(v[i]) * 0.5 + 0.5) * 255)));
      rgba[i * 4 + 2] = 128;
      rgba[i * 4 + 3] = 255;
    }
  }

  return { gw, gh, rgba, lift, step };
}
```

### Heightfield Raymarch + Emergent 3D Sculpture Fragment Shader

Blends the live ferrofluid waves with an emergent sculptural relief when `uPresence` transitions from `0` to `1` (e.g., activating an interactive mode, voice assistant, or product inspect view):

```glsl
#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uSim;
uniform vec2  uRes, uPointer;
uniform float uTime, uPresence, uEnergy;

// Include hash21, vnoise, fbm, smin, thinFilm, square, studioEnv, microFlecks, filmicFinish from §2

float fluidHeight(vec2 p) {
  vec2 simUv = clamp(p * vec2(0.5 / (uRes.x / max(uRes.y, 1.0)), 0.5) + 0.5, 0.01, 0.99);
  float sim = (texture(uSim, simUv).r - 0.5) * 2.0;

  // Domain-warped obsidian ribbon folds (gives high-contrast liquid bands)
  vec2 w = vec2(fbm(p * 1.15 + vec2(uTime * 0.07, -uTime * 0.05)),
                fbm(p * 1.25 + vec2(-uTime * 0.06, uTime * 0.08) + 4.3));
  float ridge = sin(p.y * 3.1 + w.x * 3.6 + p.x * 0.8) * 0.16;
  float swell = fbm(p * 1.45 + w * 0.95) * 0.24 - 0.12;

  // Emergent 3D geometric-organic monolith/sculpture rising when uPresence > 0
  float form = 0.0;
  if (uPresence > 0.001) {
    vec2 c = p - vec2(0.0, 0.06) - (uPointer - 0.5) * 0.08;
    float r = length(c * vec2(1.22, 0.92));
    float dome = exp(-r * r * 6.5) * 0.72;
    float crown = exp(-square(length(c - vec2(0.0, 0.12)) * 4.2)) * 0.24;
    float ring = exp(-square((r - 0.26) * 14.0)) * (0.12 + 0.08 * sin(atan(c.y, c.x) * 6.0 + uTime * 1.4));
    float pulse = 1.0 + uEnergy * 0.18 * sin(uTime * 9.0 + r * 12.0);
    form = (dome + crown + ring) * pulse * smoothstep(0.0, 1.0, uPresence);
  }

  return sim * 0.28 + ridge + swell + form * (1.0 + uEnergy * 0.06);
}

vec3 calcNormal(vec2 p) {
  vec2 e = vec2(0.0045, 0.0);
  float dx = fluidHeight(p + e.xy) - fluidHeight(p - e.xy);
  float dy = fluidHeight(p + e.yx) - fluidHeight(p - e.yx);
  // Account for the sample spacing before scaling the relief.
  vec2 slope = 0.22 * vec2(dx, dy) / (2.0 * e.x);
  return normalize(vec3(-slope, 1.0));
}

void main() {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0) * 2.0;

  // 18-step heightfield parallax raymarch + 4-step refinement
  vec3 ro = vec3(p * 0.88, 1.35);
  vec3 rd = normalize(vec3(p * 0.16, -1.0));
  float t = 0.0, prevT = 0.0;
  vec3 hitPos = ro;
  for (int i = 0; i < 18; i++) {
    vec3 q = ro + rd * t;
    float h = fluidHeight(q.xy);
    if (q.z < h) {
      float lo = prevT, hi = t;
      for (int j = 0; j < 4; j++) {
        float mid = 0.5 * (lo + hi);
        vec3 m = ro + rd * mid;
        if (m.z < fluidHeight(m.xy)) hi = mid; else lo = mid;
      }
      hitPos = ro + rd * (0.5 * (lo + hi));
      break;
    }
    prevT = t;
    t += 0.11;
    hitPos = q;
  }

  vec3 N = calcNormal(hitPos.xy);
  vec3 V = normalize(-rd);
  vec3 R = reflect(-V, N);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = 0.06 + 0.94 * pow(1.0 - ndv, 4.2);

  // Obsidian liquid metal base + studio contour reflections
  vec3 env = studioEnv(R);
  vec3 col = mix(vec3(0.012, 0.013, 0.017), env, 0.24 + 0.76 * fresnel);

  // Subtle iridescent oil-slick sheen on grazing angles & emergent sculpture rim
  float h = fluidHeight(hitPos.xy);
  float rimMask = smoothstep(0.18, 0.65, 1.0 - ndv);
  vec3 irid = thinFilm(ndv, 1.35 + h * 1.45 + uPresence * 0.85);
  float iridStrength = mix(0.16, 0.62, uPresence) * rimMask * smoothstep(0.04, 0.42, h + 0.18);
  col += irid * iridStrength;

  // Suspended micro-flecks
  col += vec3(0.85, 0.88, 0.96) * microFlecks(vUv * vec2(aspect, 1.0), N, V, uTime) * 0.38;

  // Soft vignette toward edges so sidebars & typography feel anchored
  float vig = 1.0 - smoothstep(0.32, 1.65, length((vUv - 0.5) * vec2(1.1, 1.25)));
  col *= mix(0.45, 1.0, vig);

  fragColor = vec4(filmicFinish(col, gl_FragCoord.xy), 1.0);
}
```

---

## 4. Archetype B: Chromatic Refractive Glass (3-Offset Dispersion)

For daylight or cobalt spatial stages (`craft-spatial-3d`), compute three slightly offset refraction rays for R, G, and B instead of fake CSS `backdrop-filter`:

```glsl
vec3 refractChromatic(vec3 V, vec3 N, float iorBase, float dispersion) {
  vec3 rRay = refract(-V, N, 1.0 / (iorBase - dispersion));
  vec3 gRay = refract(-V, N, 1.0 / iorBase);
  vec3 bRay = refract(-V, N, 1.0 / (iorBase + dispersion));
  return vec3(studioEnv(rRay).r, studioEnv(gRay).g, studioEnv(bRay).b);
}
```

---

## 5. Integrating a scene

Use the [shared WebGL2 lifecycle](../examples/shader-stage.js) as the reference implementation. The examples load it as a classic script so they work from disk. Give the host a positioning context, a stable size and a matching fallback background. Provide a poster that fits those bounds. A rotated face needs the same transform for its poster, canvas and hit area.

```js
// Load examples/shader-stage.js first. The host and the input live in the page.
// fragment declares in vec2 vUv, uniform float uTime and uniform float uValue.
const slider = document.querySelector('#strength');
const stage = createShaderStage(document.querySelector('#surface'), {
  fragment,
  still: () => Number(slider.value) > 0.5 ? 'bright.webp' : 'quiet.webp',
  setup(gl, program, u) {
    // Allocate textures and buffers here. This runs again after context restoration.
    return ({ time, w, h, staticFrame }) => {
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uValue, Number(slider.value));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }
});
slider.addEventListener('input', stage.invalidate);
// On component teardown, remove the input listener and call stage.destroy().
```

The helper supplies the vertex shader from §1 by default. Pass a custom `vertex` for instancing and depth. The returned renderer receives `{ time, dt, w, h, staticFrame }`. Use seconds for time and the drawing buffer size for pixel units. When `staticFrame` is true, apply the selected state immediately. A reduced-motion user can change the scene while the clock stays still.

- `stage.pause(true)` holds the scene. `stage.cover(true)` suspends drawing behind a modal. Pass `false` on resume or close.
- `stage.invalidate()` requests one draw when visible. Use it after an explicit change even if the scene normally animates.
- `still()` returns a local image URL for the current selection. The host also uses this image when canvas contexts are unavailable. An optional `paint(ctx, image, w, h)` can pan or crop the 2D still.
- The example budget caps DPR at 1.75 and the backing store at roughly 2.3 million pixels. After repeated slow frames, the helper reduces resolution in steps, then uses a still. Tune this using frame times on the target hardware.
- Check `data-renderer` on the host in DevTools. The active renderer can change after context loss or recovery. A canvas that has acquired WebGL cannot be repurposed as a 2D canvas.

### Worked implementations

| Source | Technique to study | Try changing |
| --- | --- | --- |
| [Field–01](../examples/maren-audio/stage.js) | A two-axis projection registers the membrane with the chassis. Central differences give continuous highlights across pixel quads. | Change the mass while audio is playing. Follow the pitch readout and the membrane. |
| [Solvang](../examples/aurora-observatory/sky.js) and [terrain](../examples/aurora-observatory/fjord.js) | Bake the terrain once. Integrate several layers of light across a folded curtain. Sample the same landscape at distorted reflection coordinates. | Pan and change Kp. Check the village lights against their reflection. |
| [Kestrel](../examples/editorial-webgl/stage.js) | Reuse the vertex and index buffers. Transform positions and normals per instance and use depth testing for occlusion. | Switch projects, pause and rotate. Check the bevels and gaps on each form. |

## 6. Verification

Run `python3 scripts/test_webgl.py` with Playwright and Chrome for interactive checks. Add `--chromium` to use Playwright's browser. Inspect screenshots at phone and desktop sizes alongside the results.

- Compare a held frame, a state change, `?gl=2d` and `?gl=off`. Confirm that resizing does not clear the visible canvas and the action remains available.
- Change the operating system motion setting without reloading. Check for one redraw on interaction and no idle draws while reduced, behind a dialog or offscreen.
- Simulate loss and restoration with `WEBGL_lose_context`. Inspect link errors as well as shader compilation errors. Declare matching precision for uniforms shared across both stages.
- Check the darkest and brightest frames for contrast and clipping. Record measured frame intervals separately from visual review.
