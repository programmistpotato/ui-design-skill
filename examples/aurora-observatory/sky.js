(() => {
  const host = document.querySelector('#auroraHost');
  const hero = document.querySelector('#sky-stage');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const slider = document.querySelector('#kpSlider');
  const numeric = document.querySelector('#kpNumeric');
  const presetBtns = [...document.querySelectorAll('.preset-btn')];
  const cloudReadout = document.querySelector('#cloudReadout');
  const camera = document.querySelector('#cameraReadout');
  let kp = 5.6, target = 5.6, pan = 0, targetPan = 0, clouds = .14;
  let terrain;

  const fragment = `#version 300 es
    precision highp float;
    in vec2 vUv;
    out vec4 fragColor;
    uniform sampler2D hills;
    uniform vec2 size;
    uniform float t, activity, yaw, cloud;

    float hash(vec2 p) {
      vec3 a = fract(p.xyx * vec3(.1031,.1030,.0973));
      a += dot(a, a.yzx + 33.33);
      return fract((a.x + a.y) * a.z);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y);
    }
    float sq(float v) { return v*v; }
    float stars(vec2 p, float scale) {
      vec2 uv = p * scale;
      vec2 id = floor(uv);
      float intensity = hash(id);
      vec2 pos = fract(uv) - .18 - .64 * vec2(hash(id+9.),hash(id-5.));
      return smoothstep(.81,1.,intensity) * exp(-dot(pos,pos)*420.)
             * (.53 + .22 * sin(t*1.1 + 61. * intensity));
    }
    vec3 aurora(vec2 p) {
      // Accumulate emissivity through folded, vertically striated curtains.
      // Depth offsets compress at the horizon. Thin lower edges fade up into oxygen red.
      vec3 sum = vec3(0);
      float k = activity;
      float breeze = .024 * sin(t * .17 + p.x * 5.);
      float ray = (p.x - .66) / (1. + p.y * .52) + .66;
      for (int i = 0; i < 14; i++) {
        float z = float(i) / 13.;
        float x = ray + z * .13 + breeze + .035*sin(6.5*z+2.*p.x+t*.14);
        float fold = sin(11.*x + 2.5*sin(6.*x + t*.14) + 4.*z);
        float arc = .18 + .068 * sin(x * 8.6 - .94) + .052 * fold;
        arc += .25 * smoothstep(.60, .95, x) + .018 * sin(36.*x + t*.2 + z*6.);
        arc += .078 * z + .019 * sin(z*8.+2.*x+t*.1);
        arc += .044 * sin(13.*ray + .58*sin(22.*ray) + t*.18);
        arc += .037 * sin(25.*ray + 2. * z + t*.12) * sin(7.*ray);
        float bottom = arc * (.33 + 1.14*k);
        float h = (p.y - bottom) / (.47 + k);
        float veil = smoothstep(-.009,.008,h) * exp(-max(h,0.) * 12.);
        float r = x + sin(x*16.+t*.14 + z)*.019;
        float beam = .44 + .65*noise(vec2(r*36., z*2.+t*.11))
                         + .34*noise(vec2(r*148., z+t*.17))
                         + .36*noise(vec2(r*611., z*.7+t*.18));
        float folds = .5 + .5*cos(ray*21. + z*7. + t*.24);
        float strength = (.12 + 1.33*k) * beam * beam * (.46 + .74*folds)
                       * (.18 + 1.22*exp(-sq((z-.36)*4.5)) + .66*exp(-sq((z-.9)*6.)));
        vec3 green = mix(vec3(.037,.82,.59),vec3(.23,1.,.43),smoothstep(.2,.8,k));
        vec3 top = mix(vec3(.30,.17,.81),vec3(1.,.09,.32),smoothstep(.35,.91,k));
        vec3 c = mix(green, top, smoothstep(.0,.17,h));
        sum += strength * (veil*c + vec3(.06,.17,.16)*exp(-sq(h*6.))
                         + .45*top*exp(-sq((h-.175)*6.)) * (.34+.73*smoothstep(.35,.82,k))
                         + vec3(.11,.54,.29) * exp(-sq(h*65.)));
      }
      return 1. - exp(-sum * .224);
    }
    vec3 landscape(vec2 p) {
      float haze = exp(-p.y*6.8);
      vec3 col = mix(vec3(.013,.031,.087),vec3(.11,.35,.47),haze);
      float marine = noise(p*vec2(7.,23.)+vec2(t*.012,0.))*.65 + noise(p*vec2(16.,71.))*.35;
      col += vec3(.42,.26,.23) * exp(-sq((p.x-.45)*4.) - sq(p.y*10.));
      col += vec3(.91,.97,1.) * (stars(p*vec2(1.6,1.),62.) + stars(p*vec2(1.6,1.),128.)*.78);
      col += aurora(p) * (.92 - .5 * cloud);
      col = mix(col, vec3(.22,.34,.44), .85*cloud*smoothstep(.33,.76, marine)*haze);
      vec4 mountain = texture(hills,vec2(.25+.5*p.x,p.y/.40));
      col = mix(col,mountain.rgb,mountain.a * (1.-step(.4,p.y)));
      // A village along the waterline. The same lights break up in the reflection.
      float x = p.x*286.;
      float district = smoothstep(.43,.64,noise(vec2(x*.045,8.)));
      float v = hash(vec2(floor(x),44.));
      float dist = sq((fract(x)-.5)*7.) + sq((p.y-.003-.009*v*v)*1000.);
      col += vec3(1.,.68,.29)*district*smoothstep(.32,.68,v)*(exp(-dist)+.35*exp(-dist*.09));
      return col;
    }
    void main() {
      float aspect = size.x / size.y;
      float wide = clamp(aspect / 1.6, .48, 1.18);
      float horizon = mix(.395,.355,smoothstep(.5,1.25,aspect));
      vec2 p = vec2((vUv.x-.5)*wide + .5 + yaw + .16 * (1.-wide), vUv.y-horizon);
      vec3 c;
      if (p.y < 0.) {
        float depth = -p.y;
        float w = .045/(.034+depth);
        float a = noise(vec2(p.x*33.+t*.22,w*156.+t*.48))-.5;
        float b = noise(vec2(p.x*145.-t*.27,w*285.-t*.42))-.5;
        float ripples = (a*.92+b*.58)*smoothstep(.0,.09,depth);
        vec2 q = vec2(p.x + ripples*.036, abs(depth + ripples*(.039+depth*.39)));
        c = landscape(q) * vec3(.53,.58,.67) + vec3(.011,.045,.066) + ripples*.042;
      } else {
        c = landscape(p);
      }
      c += (hash(gl_FragCoord.xy)-.5)*.019;
      fragColor = vec4(c,1.);
    }`;

  const stage = createShaderStage(host, {
    fragment,
    still: () => 'aurora-observatory/' + (target < 4 ? 'quiet' : target < 6.4 ? 'active' : target < 8 ? 'corona' : 'storm') + '.webp',
    paint(ctx, photo, w, h) {
      const scale = Math.max(w / photo.width, h / photo.height) * 1.18;
      ctx.drawImage(photo, (w - photo.width * scale) * (.5 + targetPan * 1.7), (h - photo.height * scale) / 2, photo.width * scale, photo.height * scale);
    },
    setup(gl, program, u) {
      terrain ??= fjordTexture();
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, terrain.width, terrain.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, terrain.pixels);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return ({ time, dt, w, h, staticFrame }) => {
        kp += (target - kp) * (staticFrame ? 1 : 1 - Math.exp(-dt * 4));
        pan += (targetPan - pan) * (staticFrame ? 1 : 1 - Math.exp(-dt * 11));
        gl.uniform2f(u.size, w, h);
        gl.uniform1f(u.t, time);
        gl.uniform1f(u.activity, (kp - 2) / 7);
        gl.uniform1f(u.yaw, pan);
        gl.uniform1f(u.cloud, clouds);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    }
  });

  function setKp(value) {
    target = Number(value);
    slider.value = numeric.value = target.toFixed(1);
    presetBtns.forEach(btn => btn.setAttribute('aria-pressed', String(Number(btn.dataset.kp) === target)));
    stage.invalidate();
  }
  slider.oninput = () => setKp(slider.value);
  for (const btn of presetBtns) btn.onclick = () => setKp(btn.dataset.kp);

  let drag;
  function setPan(value) {
    targetPan = Math.max(-.26, Math.min(.26, value));
    const az = (Math.round(12 + targetPan * 112) + 360) % 360;
    camera.textContent = String(az).padStart(3, '0') + '° ' + (az > 22 && az < 68 ? 'NE' : 'N');
    stage.invalidate();
  }
  host.onpointerdown = e => {
    if (host.dataset.renderer === 'css') return;
    host.setPointerCapture(e.pointerId);
    drag = { start: e.clientX, base: targetPan };
  };
  host.onpointermove = e => {
    if (drag) setPan(drag.base - (e.clientX - drag.start) / host.clientWidth * .65);
  };
  host.onlostpointercapture = () => drag = null;
  document.querySelector('#panLeft').onclick = () => setPan(targetPan - .065);
  document.querySelector('#panRight').onclick = () => setPan(targetPan + .065);
  document.querySelector('#pauseSky').onclick = function () {
    const paused = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', String(paused));
    this.setAttribute('aria-label', paused ? 'Resume sky' : 'Pause sky');
    stage.pause(paused);
  };

  const SLOT_INFO = {
    '21:00': { seats: 6, range: '21:00 – 22:30', kp: 3.4, clouds: '32% · Broken Cloud', shuttle: '20:25 · Prostneset Pier 4', soldout: false },
    '22:30': { seats: 4, range: '22:30 – 00:00', kp: 5.6, clouds: '14% · Clear Fjord', shuttle: '21:55 · Prostneset Pier 4', soldout: false },
    '00:00': { seats: 0, range: '00:00 – 01:30', kp: 7.4, clouds: '11% · Crystal Clear', shuttle: '23:25 · Prostneset Pier 4', soldout: true },
    '01:30': { seats: 9, range: '01:30 – 03:00', kp: 8.4, clouds: '18% · Clear Ridge', shuttle: '00:55 · Prostneset Pier 4', soldout: false },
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
    return n.toLocaleString('en-US') + '\u00a0NOK';
  }

  function renderBooking() {
    const info = SLOT_INFO[booking.slot];
    const max = Math.min(6, info.seats);
    guestDec.disabled = info.soldout || booking.guests <= 1;
    guestInc.disabled = info.soldout || booking.guests >= max;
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
    cloudReadout.textContent = parseInt(info.clouds, 10) + '% cloud';
    document.querySelector('#skyDate').textContent = booking.date.split(' · ')[0];
    document.querySelector('#skyTime').textContent = booking.slot;
    clouds = parseInt(info.clouds, 10) * .01;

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
      if (passCode) passCode.textContent = 'Draft · 69.65°N';
    }
  }

  function selectSlot(slot, scrollToSky = false) {
    if (!SLOT_INFO[slot]) return;
    booking.slot = slot;
    if (SLOT_INFO[slot].seats) booking.guests = Math.min(booking.guests, SLOT_INFO[slot].seats);
    booking.confirmed = false;
    setKp(SLOT_INFO[slot].kp);
    renderBooking();
    if (scrollToSky) hero.scrollIntoView({ behavior: motion.matches ? 'auto' : 'smooth' });
  }

  for (const btn of document.querySelectorAll('[data-select-slot]')) {
    btn.addEventListener('click', () => selectSlot(btn.dataset.selectSlot, true));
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
  if (guestInc) guestInc.addEventListener('click', () => { booking.guests = Math.min(6, SLOT_INFO[booking.slot].seats, booking.guests + 1); booking.confirmed = false; renderBooking(); });
  if (thermalKit) thermalKit.addEventListener('change', () => { booking.kit = thermalKit.checked; booking.confirmed = false; renderBooking(); });

  guestEmail.addEventListener('input', () => {
    booking.confirmed = false;
    renderBooking();
  });
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const info = SLOT_INFO[booking.slot];
      if (info.soldout) return;
      const email = (guestEmail?.value || '').trim();
      if (!guestEmail.reportValidity()) {
        guestEmail?.focus();
        return;
      }
      booking.confirmed = true;
      const code = `SLV-${booking.slot.replace(':', '')}-K${Math.round(info.kp)}`;
      if (passCode) passCode.textContent = `Held · ${code}`;
      if (confirmEmail) confirmEmail.textContent = email;
      if (confirmMeta) confirmMeta.textContent = `${booking.date}, ${info.range} · Shuttle ${info.shuttle} (${code}).`;
      confirmBanner.hidden = false;
      confirmBanner.scrollIntoView({ block: 'nearest' });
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
      hero.scrollIntoView({ behavior: motion.matches ? 'auto' : 'smooth' });
    });
  }

  renderBooking();

})();
