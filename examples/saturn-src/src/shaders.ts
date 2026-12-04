// Procedural Saturn: banded clouds, the north polar hexagon, rings with real radii,
// the rings' shadow on the planet and the planet's shadow on the rings.
// Distances are in Saturn equatorial radii (1 = 60,268 km).

const common = /* glsl */ `
  float h1(float x) { return fract(sin(x * 12.9898) * 43758.5453); }
  float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
  float band(float r, float a, float b, float s) { return smoothstep(a - s, a + s, r) * (1.0 - smoothstep(b - s, b + s, r)); }

  float ringDensity(float r, float fine) {
    float d = 0.0;
    d += 0.07 * band(r, 1.110, 1.236, 0.004);                                   // D
    d += (0.16 + 0.12 * mix(0.5, n1(r * 180.0), fine)) * band(r, 1.239, 1.527, 0.003);   // C
    d += (0.80 + 0.16 * mix(0.5, n1(r * 240.0), fine)) * band(r, 1.527, 1.951, 0.002);   // B
    d += 0.045 * band(r, 1.951, 2.027, 0.002);                                    // Cassini Division
    d += (0.56 + 0.14 * mix(0.5, n1(r * 300.0), fine)) * band(r, 2.027, 2.269, 0.002)   // A
         * (1.0 - band(r, 2.2139, 2.2193, 0.0006));                               // Encke Gap
    d += 0.6 * band(r, 2.3235, 2.3285, 0.0008);                                   // F
    d *= 1.0 - fine * (0.2 - 0.2 * sin(r * 1500.0 + n1(r * 90.0) * 6.0));         // ringlets, faded out when too fine to draw
    return clamp(d, 0.0, 0.97);
  }

  vec3 ringColor(float r) {
    vec3 c = vec3(0.46, 0.40, 0.33);
    c = mix(c, vec3(0.89, 0.76, 0.57), smoothstep(1.50, 1.60, r));
    c = mix(c, vec3(0.75, 0.65, 0.51), smoothstep(1.94, 2.06, r));
    return c * (0.86 + 0.28 * n1(r * 130.0));
  }
`

export const planetVertex = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vWorld;
  varying vec3 vN;
  void main() {
    vLocal = position;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    // Normal of the flattened sphere: inverse-transpose of the scale.
    vN = normalize(mat3(modelMatrix) * (normal * vec3(1.0, 1.229, 1.0)));
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`

export const planetFragment = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uRingN;
  uniform vec3 uCam;
  uniform float uSpin;
  varying vec3 vLocal;
  varying vec3 vWorld;
  varying vec3 vN;
  ${common}

  float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float n3(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * n3(p); p *= 2.02; a *= 0.5; } return v; }

  void main() {
    float cs = cos(uSpin), sn = sin(uSpin);
    vec3 p = vec3(cs * vLocal.x - sn * vLocal.z, vLocal.y, sn * vLocal.x + cs * vLocal.z);
    float lat = p.y;

    // Cloud bands, stretched east-west by anisotropic noise.
    float turb = fbm(vec3(p.x * 2.6, p.y * 34.0, p.z * 2.6)) - 0.5;
    float w = lat + turb * 0.018;
    float fw = fwidth(w);
    float k1 = 1.0 - smoothstep(0.02, 0.06, fw * 73.0);   // drop detail that would alias near the poles
    float k2 = 1.0 - smoothstep(0.02, 0.06, fw * 38.0);
    float b = sin(w * 38.0) * 0.5 * k2 + sin(w * 17.0 + 1.3) * 0.35 + sin(w * 73.0 + 0.4) * 0.15 * k1;
    vec3 cream = vec3(0.91, 0.76, 0.50), tan = vec3(0.79, 0.56, 0.29), brown = vec3(0.55, 0.36, 0.18);
    vec3 col = mix(cream, tan, smoothstep(-0.6, 0.6, b));
    col = mix(col, brown, smoothstep(0.55, 0.95, b) * 0.55);
    col = mix(col, vec3(0.95, 0.84, 0.60), (1.0 - smoothstep(0.0, 0.13, abs(lat))) * 0.5);
    col = mix(col, vec3(0.56, 0.63, 0.67), smoothstep(0.80, 0.94, lat));
    col = mix(col, vec3(0.66, 0.57, 0.44), smoothstep(-0.82, -0.96, lat) * 0.6);

    // The north polar hexagon and its central vortex.
    if (lat > 0.9) {
      float th = atan(p.z, p.x);
      float a = mod(th, 1.0471976) - 0.5235988;
      float hexD = length(p.xz) * cos(a);
      float edge = 1.0 - smoothstep(0.0, 0.012, abs(hexD - 0.205));
      col = mix(col, vec3(0.44, 0.52, 0.58), edge * 0.8);
      col = mix(col, vec3(0.50, 0.58, 0.64), (1.0 - smoothstep(0.19, 0.205, hexD)) * 0.5);
      col = mix(col, vec3(0.28, 0.33, 0.38), 1.0 - smoothstep(0.0, 0.035, length(p.xz)));
    }

    vec3 N = normalize(vN);
    vec3 V = normalize(uCam - vWorld);
    float ndl = dot(N, uSun);
    float diff = smoothstep(-0.06, 0.32, ndl) * (0.35 + 0.65 * clamp(ndl, 0.0, 1.0));

    // Shadow of the rings: follow the ray to the sun until it meets the ring plane.
    float shade = 1.0;
    float dn = dot(uSun, uRingN);
    if (abs(dn) > 0.0001) {
      float t = -dot(vWorld, uRingN) / dn;
      if (t > 0.0) shade = 1.0 - 0.72 * ringDensity(length(vWorld + uSun * t), 0.0);
    }

    float mu = clamp(dot(N, V), 0.0, 1.0);
    vec3 lit = col * diff * shade * (0.58 + 0.42 * pow(mu, 0.4));
    lit += col * 0.018;                                                    // ringshine on the night side
    float rim = pow(1.0 - mu, 3.0) * smoothstep(-0.25, 0.4, ndl);
    lit += vec3(0.98, 0.80, 0.52) * rim * 0.22;
    gl_FragColor = vec4(lit, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export const ringVertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec2 vXY;
  void main() {
    vXY = position.xy;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`

export const ringFragment = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uRingN;
  uniform vec3 uCam;
  uniform vec2 uHl;
  uniform float uHlOn;
  uniform vec3 uAccent;
  varying vec3 vWorld;
  varying vec2 vXY;
  ${common}

  void main() {
    float r = length(vXY);  // per pixel: interpolating the radius across a triangle draws false patterns
    float fine = 1.0 - smoothstep(0.00012, 0.0006, fwidth(r));
    float d = ringDensity(r, fine);
    vec3 base = ringColor(r);
    vec3 V = normalize(uCam - vWorld);
    float sunSide = dot(uSun, uRingN);
    float viewSide = dot(V, uRingN);
    float lit = sunSide * viewSide > 0.0
      ? 0.16 + 0.95 * pow(abs(sunSide), 0.55)
      : 0.08 + 0.6 * (1.0 - d) * pow(abs(sunSide), 0.5);                 // light seen through the rings

    // Shadow of the planet (a sphere of mean radius) across the rings.
    float b = dot(vWorld, uSun);
    float disc = b * b - (dot(vWorld, vWorld) - 0.905);
    float shadow = b < 0.0 ? mix(1.0, 0.05, smoothstep(-0.01, 0.03, disc)) : 1.0;

    vec3 col = base * lit * shadow;
    float alpha = d;

    float inside = smoothstep(uHl.x - 0.003, uHl.x, r) * (1.0 - smoothstep(uHl.y, uHl.y + 0.003, r));
    if (uHlOn > 0.0) {
      vec3 glow = mix(col, uAccent * (0.35 + lit), 0.6);
      col = mix(col * mix(1.0, 0.42, uHlOn), glow, inside * uHlOn);
      alpha = mix(alpha, mix(alpha * 0.6, max(alpha, 0.45), inside), uHlOn);
    }
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
