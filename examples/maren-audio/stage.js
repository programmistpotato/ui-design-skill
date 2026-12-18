(() => {
  const plates = [
    { id: 'sub', name: 'Iron', hz: 48, nodes: [3, 2], partials: [[1, 1], [2, .54], [3, .32], [4, .14]] },
    { id: 'glass', name: 'Glass', hz: 216, nodes: [5, 3], partials: [[1, 1], [2.01, .22], [3.51, .38], [5.1, .14]] },
    { id: 'brass', name: 'Brass', hz: 144, nodes: [4, 2], partials: [[1, 1], [1.5, .47], [3, .35], [6.8, .2], [9, .18]] },
    { id: 'tape', name: 'Tape', hz: 72.4, nodes: [2, 1], partials: [[1, 1], [1.012, .65], [2.03, .4], [3.06, .18]] }
  ];
  const surface = document.querySelector('#stageHost');
  const sound = document.querySelector('#soundBtn');
  const readout = document.querySelector('#voice');
  const deck = document.querySelector('#deck');
  let plate = plates[0], previous = plate, blend = 1, impulse = 0, playing = false;
  const point = [0, 0];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const knobs = [...document.querySelectorAll('.dials input')];
  const values = {};
  const frequency = () => plate.hz * 2 ** (.64 - values.mass);

  // Interfere two circular modes. Blend heights, never fractional angular orders
  // (a non-integer multiplier would open a seam at atan's branch cut).
  const fragment = `#version 300 es
    precision highp float;
    in vec2 vUv;
    out vec4 fragColor;
    uniform vec4 modes;
    uniform vec2 point;
    uniform vec4 controls;
    uniform float t, blend, energy, strike, size;

    float wave(vec2 p, vec2 mn) {
      float r = length(p);
      float a = atan(p.y, p.x + 0.00001);
      float petals = cos(a * mn.x + .26 * sin(t * .7)) * smoothstep(.0,.44,r);
      float theta = (r - .115 * petals) * (mn.y * 6.283 + 2. + (controls.x - .64)*6.);
      float nodes = cos(theta + .34 * cos(t)) * (.67 + .33 * petals);
      float sweep = cos(2. * mn.x * a) * sin(11. * r + .55 * sin(t)) * smoothstep(.05,.4,r);
      return nodes + (.1 + .3*controls.y)*sweep;
    }

    float heightAt(vec2 p) {
      float r = length(p);
      float d = length(p - point);
      float h = wave(p, modes.zw);
      if (blend < 1.) h = mix(wave(p, modes.xy), h, blend);
      h += strike * .34 * sin(27. * d + strike * 17.) / (1. + d * 2.);
      h *= (1. - smoothstep(.68,1.,r)) * (.06 + .08 * controls.z + .025 * energy);
      return h;
    }

    void main() {
      vec2 p = vUv * 2. - 1.;
      float r = length(p);
      float h = heightAt(p);
      vec2 e = vec2(1. / size, 0.);
      vec2 slope = .5 * size * vec2(heightAt(p+e.xy) - heightAt(p-e.xy),
                                     heightAt(p+e.yx) - heightAt(p-e.yx));
      vec3 n = normalize(vec3(-slope, 1.));
      vec3 ray = reflect(normalize(vec3(-.2,.31,-1.)), n);
      float line = ray.y + .32 * ray.x;
      float soft = smoothstep(.13, .86, line) * .52;
      float key = smoothstep(.28,.35,line) * (1.-smoothstep(.38,.6,line));
      float rim = smoothstep(.33,.75,ray.x) * (1. - smoothstep(.75,.82,ray.x));
      float ring = abs(ray.y + .48 + ray.z * .12);
      float copper = (.16 + 1.6 * smoothstep(.02,.9,-ray.x)) * exp(-ring*ring*85.);
      vec3 c = vec3(.064,.061,.059) + vec3(.96,.97,1.) * (key + soft + .24 * rim);
      c += vec3(1.,.32,.058) * copper;
      c += .5 * pow(max(0.,dot(ray, normalize(vec3(.74,.12,.8)))),32.);
      c += vec3(1.,.23,.035) * (.12 + controls.w * .5 + energy * .4) * exp(-abs(h)*230.) * (1.-smoothstep(.76,.87,r));
      c *= 1. - .76 * smoothstep(.75,1.,r);
      c += vec3(.65,.24,.055) * (1. - smoothstep(.0,.013,abs(r-.941)));
      fragColor = vec4(c,1.);
    }`;

  const stage = createShaderStage(surface, {
    fragment,
    onLeave() { if (playing) setPlaying(false); },
    still: () => 'maren-audio/' + plate.id + '.webp',
    setup(gl, program, u) {
      let phase = 0;
      return ({ time, dt, w, staticFrame }) => {
        blend = staticFrame ? 1 : Math.min(1, blend + dt * 2.8);
        impulse = staticFrame ? 0 : impulse * Math.exp(-dt * (1 + values.damping * 4));
        gl.uniform4f(u.modes, ...previous.nodes, ...plate.nodes);
        gl.uniform2fv(u.point, point);
        gl.uniform4f(u.controls, values.mass, values.fold, values.drive, values.mix);
        phase += dt * (playing ? 1.9 : .65);
        gl.uniform1f(u.t, phase);
        gl.uniform1f(u.size, w);
        gl.uniform1f(u.energy, playing ? .75 + .25 * Math.sin(time * 6) : 0);
        gl.uniform1f(u.blend, blend * blend * (3 - 2 * blend));
        gl.uniform1f(u.strike, impulse);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    }
  });

  // One short release per voice, including when switching plates. No audio until requested.
  let context, voice, settle;
  // Once an unplayed plate has settled, a held frame is enough.
  function wake() {
    clearTimeout(settle);
    stage.pause(false);
    if (!playing) settle = setTimeout(() => stage.pause(true), 3400);
  }

  function release() {
    if (!voice) return;
    const t = context.currentTime;
    const amplitude = voice.gain.gain.value;
    voice.gain.gain.cancelScheduledValues(t);
    voice.gain.gain.setValueAtTime(amplitude, t);
    voice.gain.gain.setTargetAtTime(0, t, .025);
    for (const oscillator of voice.oscillators) oscillator.stop(t + .18);
    voice = null;
  }

  function tune() {
    readout.textContent = plate.name + ' · ' + Number(frequency().toFixed(1)) + ' Hz';
    stage.invalidate();
    if (!voice) return;
    const t = context.currentTime;
    voice.oscillators.forEach((oscillator, i) => {
      oscillator.frequency.setTargetAtTime(frequency() * plate.partials[i][0], t, .025);
    });
    const curve = new Float32Array(513);
    const drive = .8 + values.drive * 3;
    for (let i = 0; i < curve.length; i++) {
      const v = (i / 256 - 1) * drive;
      curve[i] = Math.sin(v * (.55 + values.fold)) / (1 + values.fold);
    }
    voice.shaper.curve = curve;
    voice.filter.frequency.setTargetAtTime(240 + (1 - values.damping) ** 2 * 5200, t, .025);
    voice.dry.gain.setTargetAtTime(1 - values.mix, t, .02);
    voice.wet.gain.setTargetAtTime(values.mix, t, .02);
    voice.volume.gain.setTargetAtTime(values.output * .12, t, .02);
  }

  function audition() {
    release();
    if (!playing) return;
    try {
      context ??= new AudioContext();
      if (context.state === 'suspended') context.resume().catch(audioError);
      const t = context.currentTime;
      const gain = context.createGain(), volume = context.createGain();
      const dry = context.createGain(), wet = context.createGain();
      const filter = context.createBiquadFilter(), shaper = context.createWaveShaper();
      gain.gain.value = volume.gain.value = 0;
      gain.gain.linearRampToValueAtTime(1, t + .025);
      gain.gain.setTargetAtTime(.62, t + .04, .85 - .78 * values.damping);
      shaper.connect(filter).connect(wet).connect(gain);
      dry.connect(gain).connect(volume).connect(context.destination);
      voice = { gain, volume, dry, wet, filter, shaper, oscillators: [] };
      for (const [ratio, weight] of plate.partials) {
        const oscillator = context.createOscillator(), level = context.createGain();
        oscillator.frequency.value = frequency() * ratio;
        level.gain.value = weight;
        level.gain.setTargetAtTime(weight / Math.sqrt(ratio), t, .75 / ratio);
        oscillator.connect(level).connect(dry);
        level.connect(shaper);
        oscillator.start(t);
        voice.oscillators.push(oscillator);
      }
      tune();
    } catch { audioError(); }
  }

  const dialValue = document.querySelector('#dialValue');
  for (const input of knobs) {
    const display = () => { dialValue.textContent = input.getAttribute('aria-label') + ' ' + input.value + '%'; };
    const update = () => {
      values[input.name] = input.valueAsNumber / 100;
      input.parentElement.style.setProperty('--angle', (input.valueAsNumber - 50) * 2.7 + 'deg');
      display();
    };
    update();
    input.onfocus = input.onpointerenter = display;
    input.oninput = () => { update(); tune(); };
    input.ondblclick = () => { input.value = input.defaultValue; input.oninput(); };
  }

  function audioError() {
    setPlaying(false);
    readout.textContent = 'Sound unavailable';
  }
  function setPlaying(value) {
    playing = value;
    sound.setAttribute('aria-pressed', String(playing));
    sound.querySelector('span').textContent = playing ? 'Stop sound' : 'Play sound';
    sound.querySelector('path').setAttribute('d', playing ? 'M3 3h16v16H3z' : 'M5 2l15 9L5 20Z');
    impulse = playing ? 1 : 0;
    wake();
    audition();
  }
  // The keyboard, the printed keys and the transport share one plate.
  function select(index) {
    previous = plate;
    plate = plates[index];
    blend = 0;
    impulse = 1;
    wake();
    document.querySelectorAll('[data-patch]').forEach(key => {
      key.setAttribute('aria-pressed', String(key.dataset.patch === plate.id));
    });
    audition();
    if (!playing) tune();
  }

  for (const button of document.querySelectorAll('[data-patch]')) {
    const index = plates.findIndex(p => p.id === button.dataset.patch);
    button.onclick = () => select(index);
    const svg = button.querySelector('svg');
    if (!svg) continue;
    // Plot the same oscillator mix the player hears.
    const { partials, hz } = plates[index];
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.setAttribute('viewBox', '0 0 128 44');
    svg.setAttribute('preserveAspectRatio', 'none');
    const data = [];
    for (let k = 0; k <= 384; k++) {
      const t = k / 384, a = t * Math.PI * 2 * Math.sqrt(hz / 4);
      const y = partials.reduce((sum, [r, w]) => sum + w * Math.sin(a * r), 0);
      data.push((k ? 'L' : 'M') + (t * 128).toFixed(2) + ',' + (22 - 9 * y).toFixed(2));
    }
    path.setAttribute('d', data.join(''));
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.4');
    svg.append(path);
  }

  surface.addEventListener('pointermove', e => {
    if (motion.matches || surface.dataset.renderer !== 'webgl2') return;
    if (!playing) wake();
    point[0] = 2 * e.offsetX / surface.clientWidth - 1;
    point[1] = 1 - 2 * e.offsetY / surface.clientHeight;
    impulse = .45;
  });
  surface.onclick = () => {
    if (!playing) setPlaying(true);
    else audition();
    impulse = 1.8;
    stage.invalidate();
  };
  sound.onclick = () => setPlaying(!playing);
  select(0);
  impulse = 0;
  document.addEventListener('keydown', e => {
    if (deck.open || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select')) return;
    if (/^[1-4]$/.test(e.key)) select(Number(e.key) - 1);
    if (e.code === 'Space' && !e.target.closest('button,a') && window.scrollY < window.innerHeight * .6) {
      e.preventDefault();
      setPlaying(!playing);
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) setPlaying(false); });
  window.addEventListener('pagehide', () => setPlaying(false));

  document.querySelector('#specBtn').onclick = function () {
    const open = this.getAttribute('aria-expanded') !== 'true';
    document.querySelectorAll('[data-extra]').forEach(row => row.hidden = !open);
    this.setAttribute('aria-expanded', String(open));
    this.textContent = open ? 'Show fewer ↑' : 'Full specs (10) ↓';
  };
  document.querySelector('#themeSwitch').onclick = function () {
    const dark = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'paper';
    this.setAttribute('aria-pressed', String(dark));
  };
  let reserved = false;
  document.querySelector('#reserve').onclick = function () {
    reserved = !reserved;
    this.textContent = reserved ? 'Cancel reservation' : 'Reserve a Field–01 ↗';
    document.querySelector('#reservation').textContent = reserved
      ? 'Demo reservation held in this tab for one Field–01 at €1,480.'
      : 'Demo only. No payment or order will be sent.';
  };
  document.querySelectorAll('[data-open-deck]').forEach(button => {
    button.addEventListener('click', () => setPlaying(false));
  });
  bindPresentation(deck, stage, [
    ['Field–01', 'Maren Audio', 'A desktop resonance synthesizer made in Berlin.'],
    ['Sound', 'Four plates', 'Start with the low ring of iron, the long decay of glass, the bright partials of brass or the slight pitch drift of tape.'],
    ['Signal', '1.2 ms round trip', 'Run a pair of line inputs through the resonator. Connect your modular system to four independent CV inputs.'],
    ['Controls', 'Six encoders', 'Change the mass and damping of the plate. Turn up the drive, fold the waveform and blend it back into the dry signal.'],
    ['Batch 02', '€1,480', '250 numbered instruments with a three-year warranty. Each unit is assembled and checked in Berlin.']
  ]);
})();
