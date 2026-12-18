// Orthographic landscape baked once per WebGL context. Each ridge occludes
// the previous one, with snow on shallower slopes and blue haze in the distance.
window.fjordTexture = function fjordTexture() {
  const width = 3584, height = 448;
  const pixels = new Uint8Array(width * height * 4);
  const rows = [new Float32Array(width), new Float32Array(width)];
  const envelope = new Float32Array(width);
  let seed = 552;
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const field = Float32Array.from({ length: 256 * 256 }, () => random() - .5);
  const peak = (x, center, span) => Math.max(0, 1 - Math.abs(x - center) / span);
  for (let x = 0; x < width; x++) {
    const p = 2 * x / width - .5;
    envelope[x] = .044 + Math.min(.09, .24 * Math.abs(p - .45))
      + .104 * peak(p, .117, .176) + .065 * peak(p, .272, .08)
      + .046 * peak(p, .657, .088) + .15 * peak(p, .821, .137)
      + .063 * peak(p, .92, .081);
  }
  for (let z = 0; z < 320; z++) {
    const row = rows[z % 2], back = rows[1 - z % 2];
    const distance = z / 320;
    const profile = .3 + .7 * Math.max(0, 1 - Math.abs(distance - .34) * 2.5);
    row.fill(0);
    for (let octave = 0; octave < 8; octave++) {
      const step = 200 / (1 << octave);
      const depth = z / step * 2.75, v = depth % 1;
      const j = ((Math.floor(depth) + octave * 29) & 255) * 256, k = (j + 256) & 65535;
      const amplitude = .112 * Math.pow(.585, octave);
      for (let x = 0; x < width; x++) {
        const a = x / step, l = Math.floor(a) & 255, r = (l + 1) & 255, u = a % 1;
        const above = field[j + l] * (1 - u) + field[j + r] * u;
        const below = field[k + l] * (1 - u) + field[k + r] * u;
        row[x] += (.148 - Math.abs(above * (1 - v) + below * v)) * amplitude;
      }
    }
    for (let x = 0; x < width; x++) {
      const hill = envelope[x] * profile + row[x] * Math.min(1, envelope[x] * 11);
      row[x] = Math.max(0, hill - Math.max(0, distance - .58) * .58) * height / .40;
    }
    for (let x = 0; x < width; x++) {
      const high = Math.min(height - 1, Math.ceil(back[x])), low = Math.floor(row[x]);
      if (low >= high) continue;
      const dx = (row[Math.min(x + 1, width - 1)] - row[Math.max(0, x - 1)]) * .5;
      const dz = (back[x] - row[x]) * .38;
      const norm = 1 / Math.sqrt(1 + dx * dx + dz * dz);
      const light = Math.max(.03, (.74 * dx + .71 - .12 * dz) * norm);
      const snow = Math.min(1, Math.max(0, (norm + low * .0017 - .78 + .075 * random()) * 4));
      const haze = Math.pow(1 - distance, 4);
      const lum = (.17 + light) * (snow * .61 + .125) * Math.max(0, 1.15 - distance);
      for (let y = low; y < high; y++) {
        const i = (y * width + x) * 4;
        const sun = lum * (.8 + .35 * random());
        pixels[i] = 4 + haze * 58 + sun * 105;
        pixels[i + 1] = 11 + haze * 86 + sun * 137;
        pixels[i + 2] = 24 + haze * 98 + sun * 155;
        pixels[i + 3] = 255;
      }
    }
  }
  return { width, height, pixels };
};
