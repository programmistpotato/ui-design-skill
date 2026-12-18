(() => {
  const projects = [
    { id: 'veldt', title: 'Veldt', caption: 'Energy systems / 2026',
      description: 'A control room for 140 battery stations across Europe.',
      story: 'A dispatcher used to leave the network view to change a reserve limit. We put the rule, the affected stations and the original value on one line. An operator can try a new threshold before handing it to the next shift.',
      color: [26,59,234], count: 40 },
    { id: 'helio', title: 'Helio', caption: 'Clinical tools / 2025',
      description: 'A shared watchlist for the next hospital shift.',
      story: 'The ward list stays on the left. Selecting a name updates a time series and a running note side by side. When the nurse signs a handover, the next chart opens in place.',
      color: [237,70,42], count: 54 },
    { id: 'orbis', title: 'Orbis', caption: 'Spatial audio / 2025',
      description: 'A mastering desk for placing sound in three dimensions.',
      story: 'One encoder moves a sound around the room. Press it to change elevation, then release to return to the same horizontal position. A ring of lights keeps the angle visible during playback.',
      color: [23,21,28], count: 72 }
  ];
  const host = document.querySelector('#stageHost');
  const cover = document.querySelector('#hero');
  const deck = document.querySelector('#deck');
  const motion = document.querySelector('#motion');
  const buttons = [...document.querySelectorAll('[data-project]')];
  let selected = 0, target = 0, rotation = 0, lift = 0;

  // Sweep a closed, bevelled section around a rounded rectangle. The vertex
  // shader instances this one mesh along a twisted stack, a fan or a circle.
  function frameMesh() {
    const corners = 12, rings = 12, points = [], indices = [];
    const section = [
      [0, -.006, 1, 0], [0, .006, 1, 0], [.002, .010, .72, .72],
      [.006, .012, 0, 1], [.149, .012, 0, 1], [.153, .010, -.72, .72],
      [.155, .006, -1, 0], [.155, -.006, -1, 0], [.153, -.010, -.72, -.72],
      [.149, -.012, 0, -1], [.006, -.012, 0, -1], [.002, -.010, .72, -.72]
    ];
    for (let i = 0; i < 4 * corners; i++) {
      const quadrant = Math.floor(i / corners);
      const a = (quadrant + (i % corners) / (corners - 1)) * Math.PI / 2;
      const x = Math.cos(a), y = Math.sin(a);
      for (let j = 0; j < rings; j++) {
        const [inset, depth, radial, normal] = section[j];
        const radius = .201 - inset;
        points.push((quadrant === 0 || quadrant === 3 ? 1 : -1) * .429 + radius * x,
          (quadrant < 2 ? 1 : -1) * .213 + radius * y, depth, radial * x, radial * y, normal);
        const here = i * rings, next = (i + 1) % (4 * corners) * rings;
        const k = (j + 1) % rings;
        indices.push(here+j, next+j, next+k, next+k, here+k, here+j);
      }
    }
    return { points: new Float32Array(points), indices: new Uint16Array(indices) };
  }

  const vertex = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 normal;
    uniform float t, angle, count, lift;
    uniform highp int work;
    out vec3 pos, norm;
    out float layer, edge;
    mat2 rot(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
    void main() {
      float id = float(gl_InstanceID);
      float s = id / (count-1.) - .5;
      float phase = id / count * 6.2831853;
      vec3 p = position, n = normal;
      edge = abs(normal.z);
      layer = s;
      float turn = angle + .26 * sin(t*.34);
      if (work == 0) {
        float a = s * (3.45 + .62 * sin(t*.44)) + .66 + turn;
        p.xy = rot(a) * p.xy;
        n.xy = rot(a) * n.xy;
        p.z += s * (1.29 + .15 * lift);
        p.x += .065 * sin(s*6.28 + t*.48);
        mat2 side = rot(1.11 + .16 * cos(t*.33) + .09*sin(turn));
        p.xz = side * p.xz;
        n.xz = side * n.xz;
        p.xy = rot(.63) * p.xy;
        n.xy = rot(.63) * n.xy;
        p *= .975;
      } else if (work == 1) {
        float a = phase + t*.11 + angle;
        p.xy *= vec2(.64,.82);
        n.xy /= vec2(.64,.82);
        float tilt = .72 * sin(a * 3. + .43*t) + .26;
        p.xy = rot(tilt) * p.xy;
        n.xy = rot(tilt) * n.xy;
        p.x += .49 + .045 * lift;
        p.xz = rot(a) * p.xz;
        n.xz = rot(a) * n.xz;
        p.yz = rot(-.71+turn*.35) * p.yz;
        n.yz = rot(-.71+turn*.35) * n.yz;
        p.xy = rot(-.56) * p.xy;
        n.xy = rot(-.56) * n.xy;
      } else {
        float a = phase + angle;
        p.xy *= vec2(.41,.90);
        n.xy /= vec2(.41,.90);
        p.xy = rot(a*.5 + .55 + t*.32) * p.xy;
        n.xy = rot(a*.5 + .55 + t*.32) * n.xy;
        p.x += .536 + .032 * lift;
        p.xz = rot(a) * p.xz;
        n.xz = rot(a) * n.xz;
        p.yz = rot(1.12 + .25*sin(turn)) * p.yz;
        n.yz = rot(1.12 + .25*sin(turn)) * n.yz;
        p.xy = rot(.98) * p.xy;
        n.xy = rot(.98) * n.xy;
      }
      pos = p;
      norm = n;
      gl_Position = vec4(p.xy,-p.z*.5,1. - p.z*.105);
    }`;
  const fragment = `#version 300 es
    precision highp float;
    in vec3 pos, norm;
    in float layer, edge;
    uniform highp int work;
    out vec4 fragColor;
    float band(float a,float b,float w) { return exp(-pow(abs(a-b)*w,2.)); }
    void main() {
      vec3 N = normalize(norm);
      vec3 eye = normalize(vec3(-pos.xy*.38,1.));
      vec3 R = reflect(-eye,N);
      float slope = 1.-abs(dot(N,eye));
      float u = R.y + R.x*.61 + pos.x*.34;
      float v = R.x - .73*R.z - pos.y*.41;
      float brushed = fract(sin(dot(gl_FragCoord.xy,vec2(.073,89.71)))*327.49);
      float light = .12 + .7*smoothstep(-.86,.75,u)
                  + .45*band(v,-.1,3.) - .54*band(u,.22,6.);
      float stripe = band(u,.79,11.)+.36*band(v,-.55,15.)+.38*band(u,-.76,8.);
      float rim = pow(slope,3.);
      float face = smoothstep(.7,.99,edge);
      float underside = .52 + .42*cos(pos.x*3.1-pos.y*1.6+layer*.8-1.);
      float ambient = mix(1.,.09+.62*underside,face);
      if (work==0 && abs(layer)>.499) ambient = .95;
      vec3 metal = vec3(.82,.89,1.) * max(.04,light) + vec3(.055,.078,.152);
      if (work==1) metal *= vec3(1.,.81,.65);
      if (work==2) metal *= .7 + .28*cos(layer*5.2 + pos.y*2.7 + vec3(.0,1.8,3.8));
      vec3 c = metal * ambient + vec3(.93,.99,1.) * (stripe * ambient + .38 * rim);
      c += (brushed-.5)*.043;
      fragColor = vec4(c,1.);
    }`;

  const stage = createShaderStage(host, {
    vertex, fragment,
    still: () => 'editorial-webgl/' + projects[selected].id + '.webp',
    setup(gl, program, u) {
      const { points, indices } = frameMesh();
      gl.enable(gl.DEPTH_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
      for (let i = 0; i < 2; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
      return ({ time, dt, staticFrame }) => {
        rotation += (target - rotation) * (staticFrame ? 1 : 1 - Math.exp(-dt * 10));
        lift = staticFrame ? 0 : lift * Math.exp(-dt * 4);
        const { color, count } = projects[selected];
        gl.clearColor(color[0] / 255, color[1] / 255, color[2] / 255, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform1i(u.work, selected);
        gl.uniform1f(u.t, time);
        gl.uniform1f(u.angle, rotation);
        gl.uniform1f(u.count, count);
        gl.uniform1f(u.lift, lift);
        gl.drawElementsInstanced(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0, count);
      };
    }
  });

  function select(index) {
    selected = (index + projects.length) % projects.length;
    const project = projects[selected];
    cover.dataset.work = project.id;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === selected)));
    document.querySelector('#project').textContent = project.title;
    document.querySelector('#edition').textContent = project.caption;
    document.querySelector('#description').textContent = project.description;
    document.querySelector('#viewProject').dataset.openDeck = selected + 1;
    target = rotation = 0;
    lift = 1;
    stage.invalidate();
  }
  buttons.forEach((button, i) => button.onclick = () => select(i));
  motion.onclick = () => {
    const pause = motion.getAttribute('aria-pressed') !== 'true';
    motion.setAttribute('aria-pressed', String(pause));
    motion.setAttribute('aria-label', pause ? 'Resume motion' : 'Pause motion');
    motion.querySelector('path').setAttribute('d', pause ? 'M3 2l13 7-13 7Z' : 'M3 2h4v14H3zm8 0h4v14h-4z');
    stage.pause(pause);
  };
  document.querySelector('#rotate').onclick = () => { target += Math.PI / 6; stage.invalidate(); };

  let drag;
  host.onpointerdown = e => {
    host.setPointerCapture(e.pointerId);
    drag = { start: e.clientX, angle: target };
  };
  host.onlostpointercapture = () => drag = null;
  host.onpointermove = e => {
    if (!drag) return;
    target = drag.angle + 6 * (e.clientX - drag.start) / host.clientWidth;
    stage.invalidate();
  };
  document.addEventListener('keydown', e => {
    if (deck.open || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select') ||
        cover.getBoundingClientRect().bottom < innerHeight * .5) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      select(selected + (e.key === 'ArrowLeft' ? -1 : 1));
      if (buttons.includes(e.target)) buttons[selected].focus();
    }
    if (e.code === 'Space' && !e.repeat && !e.target.closest('button,a') && motion.offsetWidth) {
      e.preventDefault();
      motion.click();
    }
  });
  document.querySelector('#archiveBtn').onclick = function () {
    const open = this.getAttribute('aria-expanded') !== 'true';
    document.querySelectorAll('[data-extra]').forEach(row => row.hidden = !open);
    this.setAttribute('aria-expanded', String(open));
    this.textContent = open ? 'Show fewer ↑' : 'Full archive (10) ↓';
  };
  document.querySelector('#themeSwitch').onclick = function () {
    const dark = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'paper';
    this.setAttribute('aria-pressed', String(dark));
    this.textContent = dark ? 'Light paper' : 'Dark paper';
  };
  const study = 'Each study repeats one bevelled frame. The vertex shader stacks it for Veldt, fans it out for Helio and twists it into a loop for Orbis.';
  document.querySelector('#askForm').onsubmit = e => {
    e.preventDefault();
    const q = document.querySelector('#askInput').value.toLowerCase();
    const match = projects.find(p => q.includes(p.id));
    document.querySelector('#response').textContent = match?.story
      ?? (/shader|motion|webgl|sculpture/.test(q) ? study : 'Try a project name or ask how the sculptures are made.');
  };
  bindPresentation(deck, stage, [
    ['Studio', 'Kestrel Systems', 'An independent design and engineering practice in Zürich. Our clients run power networks, hospital wards and recording studios.'],
    ...projects.map(p => [p.caption, p.title, p.story]),
    ['Process', 'One frame, three forms', study],
    ['Contact', 'Zürich, Switzerland', 'hello@kestrel-studio.example · Fictional portfolio']
  ]);
})();
