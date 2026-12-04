import * as THREE from 'three'

// Procedural textures for Orb One, drawn once at load. No image downloads.

const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
function vnoise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

function finish(tex: THREE.DataTexture, srgb = false) {
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.anisotropy = 16
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/** Stockinette knit: columns of V stitches, each leg a slanted loop of twisted yarn. */
export function knitTextures(size = 256, stitches = 8) {
  const H = new Float32Array(size * size)
  const leg = (cu: number, cv: number, cx: number, tilt: number) => {
    const dx = cu - cx, dy = cv - 0.5
    const c = Math.cos(tilt), s = Math.sin(tilt)
    const rx = dx * c + dy * s, ry = -dx * s + dy * c
    const d = (rx / 0.215) ** 2 + (ry / 0.56) ** 2
    if (d >= 1) return 0
    const twist = 0.08 * Math.sin((ry * 22) + rx * 9)            // the ply of the yarn
    return Math.sqrt(1 - d) * (0.92 + twist)
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x / size) * stitches, v = (y / size) * stitches
    const cu = u - Math.floor(u), cv = v - Math.floor(v)
    // neighbouring rows overlap slightly, so test the row above and below too
    let h = 0
    for (const off of [-1, 0, 1]) {
      const cvv = cv - off
      h = Math.max(h, leg(cu, cvv, 0.27, 0.5), leg(cu, cvv, 0.73, -0.5))
    }
    h += 0.06 * vnoise(x * 0.7, y * 0.18)                          // stray fibres
    H[y * size + x] = h
  }
  const at = (x: number, y: number) => H[((y + size) % size) * size + ((x + size) % size)]
  const normal = new Uint8Array(size * size * 4)
  const color = new Uint8Array(size * size * 4)
  const v3 = new THREE.Vector3()
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = at(x + 1, y) - at(x - 1, y), dy = at(x, y + 1) - at(x, y - 1)
    v3.set(-dx * 3.2, -dy * 3.2, 1).normalize()
    const i = (y * size + x) * 4
    normal[i] = (v3.x * 0.5 + 0.5) * 255; normal[i + 1] = (v3.y * 0.5 + 0.5) * 255; normal[i + 2] = (v3.z * 0.5 + 0.5) * 255; normal[i + 3] = 255
    const h = at(x, y)
    const heather = (vnoise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) - 0.5) * 0.05
    const g = Math.min(1, Math.max(0, 0.74 + 0.26 * Math.min(1, h * 1.15) + heather))
    color[i] = color[i + 1] = color[i + 2] = g * 255; color[i + 3] = 255
  }
  return {
    normal: finish(new THREE.DataTexture(normal, size, size)),
    map: finish(new THREE.DataTexture(color, size, size), true),
  }
}

/** Machined top: fine concentric grooves (normal) and circular brushing (anisotropy direction). */
export function machinedTextures(size = 512, grooves = 150) {
  const normal = new Uint8Array(size * size * 4)
  const aniso = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const px = x / size - 0.5, py = y / size - 0.5
    const r = Math.hypot(px, py) + 1e-6
    const slope = Math.cos(r * Math.PI * 2 * grooves) * 0.22
    const nx = (px / r) * slope, ny = (py / r) * slope
    const len = Math.hypot(nx, ny, 1)
    const i = (y * size + x) * 4
    normal[i] = (nx / len * 0.5 + 0.5) * 255; normal[i + 1] = (ny / len * 0.5 + 0.5) * 255; normal[i + 2] = (1 / len * 0.5 + 0.5) * 255; normal[i + 3] = 255
    aniso[i] = (-py / r * 0.5 + 0.5) * 255; aniso[i + 1] = (px / r * 0.5 + 0.5) * 255; aniso[i + 2] = 255; aniso[i + 3] = 255
  }
  const n = finish(new THREE.DataTexture(normal, size, size))
  const a = finish(new THREE.DataTexture(aniso, size, size))
  n.wrapS = n.wrapT = a.wrapS = a.wrapT = THREE.ClampToEdgeWrapping
  return { normal: n, anisotropy: a }
}

/** Fine pebble for the silicone foot and the inner frame. */
export function grainNormal(size = 128) {
  const data = new Uint8Array(size * size * 4)
  const h = (x: number, y: number) => vnoise(x * 0.35, y * 0.35) * 0.7 + vnoise(x * 1.3, y * 1.3) * 0.3
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1)
    const len = Math.hypot(dx, dy, 0.5)
    const i = (y * size + x) * 4
    data[i] = (-dx / len * 0.5 + 0.5) * 255; data[i + 1] = (-dy / len * 0.5 + 0.5) * 255; data[i + 2] = (0.5 / len * 0.5 + 0.5) * 255; data[i + 3] = 255
  }
  return finish(new THREE.DataTexture(data, size, size))
}
