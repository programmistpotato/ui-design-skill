const examples = [
  { prompt: '“Build a personal finance dashboard: total balance with quick actions, safe-to-spend until payday, monthly spending, spending by category, recent transactions and savings goals.”',
    before: 'without-skill/finance-dashboard.html', after: 'finance-dashboard.html', sb: 0, sa: 100, w: 1280, h: 1060,
    lock: ['Direction: Quiet Future', 'Type: system grotesque 500 at −0.045em × tabular figures + mono labels', 'Palette: #F3F5F9 / #FFFFFF / #E3E7EE / #0E1014 / #2B50FF', 'Rhythm: accent balance card + quiet side card → chart beside categories → activity and goals', 'Signature: balance counts up once; one hand-drawn spark'] },
  { prompt: '“Design a plant care mobile app with three screens: today’s tasks, this month’s stats and a care schedule.”',
    before: 'without-skill/plant-care-mobile.html', after: 'plant-care-mobile.html', sb: 36, sa: 100, w: 1280, h: 880,
    lock: ['Direction: Quiet Future with tonal cards', 'Type: display 500 at −0.045em, one coloured word per headline + mono labels', 'Palette: #F3F5F9 / #0E1014 / #2B50FF + tints #DDF3EA #E9EEFF #EEE9FF', 'Rhythm: headline + chips → tonal cards → floating dock; each screen a different density', 'Signature: dock expands its active tab; one hand-drawn sprout'] },
  { prompt: '“Build an interview transcript player: readable transcript synced to the audio, highlights, and playback controls.”',
    before: 'without-skill/interview-transcript.html', after: 'interview-transcript.html', sb: 0, sa: 100, w: 1280, h: 740,
    lock: ['Direction: Quiet Future, reading mode', 'Type: 28px reading size, 500, −0.03em × mono timestamps', 'Palette: #F3F5F9 / #FFFFFF / #E3E7EE / #0E1014 / #2B50FF', 'Rhythm: wide reading column + narrow highlights rail, player docked in the sheet', 'Signature: current sentence sharpens to full ink; hand-drawn underline in the title'] },
  { prompt: '“Design a coffee ordering app: a menu with a featured drink, and a screen to customise a drink and order it for pickup.”',
    before: 'without-skill/coffee-order-mobile.html', after: 'coffee-order-mobile.html', sb: 28, sa: 100, w: 1280, h: 880,
    lock: ['Direction: Quiet Future, playful retail', 'Type: display 500 at −0.05em, leading 0.95 × mono labels × tabular prices', 'Palette: #F3F5F9 / #FFFFFF / #0E1014 / #2B50FF / #E9EEFF', 'Rhythm: greeting → one big accent card → quiet list; one decision per row when customising', 'Signature: price updates as you choose; one hand-drawn steam curl'] },
  { prompt: '“Make a landing page for Northbeam, scheduling software for small clinics: hero, product preview, three features, pricing.”',
    before: 'without-skill/landing-page.html', after: 'landing-page.html', sb: 8, sa: 100, w: 1280, h: 2240,
    lock: ['Direction: Quiet Future', 'Type: display 500 at −0.055em, leading 0.94 × body 18px × mono labels', 'Palette: #F3F5F9 / #FFFFFF / #E3E7EE / #0E1014 / #2B50FF', 'Rhythm: 7/5 hero with a live product card → 7/5 feature bento → two-tier pricing', 'Signature: a cancelled slot fills from the waitlist once; one hand-drawn underline'] },
  { prompt: '“Build a film review workspace with playable cuts, time-coded notes, and a way to resolve feedback and approve the current cut.”',
    before: 'without-skill/review-desk.html', after: 'review-desk.html?embed=1',
    openBefore: 'without-skill/review-desk.html', openAfter: 'review-desk.html', sb: 0, sa: 100, w: 1280, h: 850,
    lock: ['Direction: Screening-room dark (#0A0B0E canvas, #111318 panels) + one amber playhead/note accent', 'Type: Onest UI × JetBrains Mono tabular timecodes', 'Composition: 1fr footage + filmstrip timeline + 3 cut versions beside a 400px notes rail; decision pinned in header', 'Behavior: frame-strip scrubbing, avatar pins on the timeline, per-cut drafts & decisions, approve unlocked only when notes are resolved', 'Try it: click a timeline pin, resolve both open notes on V03, and approve — or switch to V02 / V01'] },
  { prompt: '“Design a surf school landing page with ocean photography, a clear way to find a lesson, and a working booking preview with price, times, and sold-out states.”',
    before: 'surf-school.html?style=baseline&embed=1', after: 'surf-school.html?embed=1',
    openBefore: 'surf-school.html?style=baseline', openAfter: 'surf-school.html', w: 1280, h: 800, mobileHeight: 740,
    lock: ['Task: find a class, compare available times, then preview a booking', 'Hierarchy: lead with a full-width ocean photo and one clear way to reach the booking form', 'Composition: frame the page with Atlantic teal and warm paper, then pair lesson context with the form', 'Behavior: both versions share photos, lesson prices, availability and confirmation', 'Try it: pick First wave on Sunday, switch to Saturday at 08:30, and preview the booking'] },
  { prompt: '“Build a website for Calder Bay Hospital. Visitors must see straight away how to get emergency care and the current waiting time, find a department, book an outpatient appointment and check visiting hours. Include a high-quality interactive 3D element. Make it professional, beautiful and smooth, and check keyboard use, narrow screens and reduced motion.”',
    before: 'without-skill/hospital.html', after: 'hospital/index.html?embed=1',
    openBefore: 'without-skill/hospital.html', openAfter: 'hospital/index.html', w: 1280, h: 800, mobileHeight: 740,
    lock: ['Direction: Soft Bento with cool grey surfaces, a cobalt accent, dark pills and red for emergencies', 'Type: Onest with mixed-weight headings and tabular wait times', 'Composition: emergency wait and trend visible alongside an interactive campus, with departments and appointments immediately below', 'Behavior: choose a place to frame its building, see the route from the gate, and read the entrance instructions. All places also work as keyboard-accessible buttons', 'Try it: choose Maternity, then preview a Cardiology appointment for Tue 8 Dec at 09:10'] },
  { prompt: '“Design a product launch monograph for Maren Audio Field-01, a desktop physical-modeling resonance synthesizer built in Berlin. Include an interactive WebGL2 acoustic resonator with four harmonic plates, technical specs, and a keyboard-driven spec deck.”',
    before: 'without-skill/maren-audio.html', after: 'maren-audio.html',
    sb: 0, sa: 100, w: 1280, h: 800, mobileHeight: 740,
    lock: ['Direction: Dark Editorial Monograph + WebGL2 (#0A0B0F obsidian canvas, single copper accent #E06D3B, plus warm paper theme)', 'Type: Geist display/body × Azeret Mono / Geist Mono 250-weight acoustic notes + tabular telemetry', 'Composition: fixed 272px instrument rail beside a 100svh WebGL2 Chladni ferrofluid stage, asymmetric 16:9 + 7/5 hardware showcase, and expandable 10-row specs ledger', 'WebGL2 craft: zero-dependency GLSL ES 3.00 raymarched resonator with thin-film optics, 3-step fallback (?gl=2d, ?gl=off), reduced-motion static frame, and optional Web Audio synth', 'Try it: open the page, switch between 02 · Glass and 03 · Brass, press Space to excite the resonator, expand Full specs (10), and launch the Spec deck'] }
];

const stage = document.querySelector('#stage');
const range = document.querySelector('#handle');
const before = document.querySelector('#lBefore');
const after = document.querySelector('#lAfter');
const tabButtons = [...document.querySelectorAll('[data-i]')];
const viewButtons = [...document.querySelectorAll('[data-to]')];
const prompt = document.querySelector('#prompt');
const explanation = document.querySelector('#lock');
const withoutLink = document.querySelector('#openB');
const withLink = document.querySelector('#openA');
const withoutScore = document.querySelector('#sB');
const withScore = document.querySelector('#sA');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const embedded = parent !== window;
const defaultExample = 8;
let activeExample = defaultExample;
let viewFrame;
let request = 0;

stage.hidden = false;
if (embedded) {
  document.documentElement.dataset.embedded = '';
  document.documentElement.style.overflow = 'hidden';
  const page = document.querySelector('.wrap');
  new ResizeObserver(() => {
    parent.postMessage({ compareHeight: Math.ceil(page.getBoundingClientRect().height) }, location.origin);
  }).observe(page);
}

function showSplit(value) {
  range.value = Math.round(value);
  const position = Number(range.value);
  stage.style.setProperty('--split', position + '%');
  range.setAttribute('aria-valuetext', position + '% without skill');
  before.inert = position !== 100;
  after.inert = position !== 0;
  for (const button of viewButtons) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.to) === position));
  }
}

function cancelView() {
  cancelAnimationFrame(viewFrame);
}

function moveSplit(target) {
  cancelView();
  if (motion.matches) {
    showSplit(target);
    return;
  }
  const initial = Number(range.value);
  const start = performance.now();

  function step(now) {
    const progress = Math.min(1, (now - start) / 300);
    showSplit(initial + (target - initial) * (1 - (1 - progress) ** 3));
    if (progress < 1) viewFrame = requestAnimationFrame(step);
  }

  viewFrame = requestAnimationFrame(step);
}

range.addEventListener('pointerdown', cancelView);
range.addEventListener('keydown', cancelView);
range.addEventListener('input', () => {
  cancelView();
  showSplit(Number(range.value));
});
motion.addEventListener('change', () => {
  if (motion.matches) cancelView();
});
viewButtons.forEach(button => button.addEventListener('click', () => moveSplit(Number(button.dataset.to))));

function fit() {
  const example = examples[activeExample];
  const available = stage.clientWidth;
  if (!available) return;
  const mobile = example.mobileHeight && available < 590;
  const width = mobile ? available : example.w;
  const height = mobile ? example.mobileHeight : example.h;
  const scale = available / width;
  for (const layer of [before, after]) {
    layer.style.width = width + 'px';
    layer.style.height = height + 'px';
    layer.style.transform = 'scale(' + scale + ')';
  }
  stage.style.height = Math.round(height * scale) + 'px';
}
new ResizeObserver(fit).observe(stage);

function makeFrame(layer, id, label, url) {
  return new Promise(resolve => {
    const frame = document.createElement('iframe');
    frame.id = id;
    frame.title = label;
    frame.tabIndex = -1;
    frame.addEventListener('load', () => resolve(frame), { once: true });
    frame.src = url;
    layer.replaceChildren(frame);
  });
}

function syncScroll(left, right) {
  left.contentWindow.addEventListener('scroll', () => {
    const y = left.contentWindow.scrollY;
    if (right.contentWindow.scrollY !== y) right.contentWindow.scrollTo(0, y);
  });
}

function renderExplanation(lines) {
  const rows = lines.map(line => {
    const split = line.indexOf(': ');
    const row = document.createElement('div');
    const label = document.createElement('dt');
    const detail = document.createElement('dd');
    label.textContent = line.slice(0, split);
    detail.textContent = line.slice(split + 2);
    row.append(label, detail);
    return row;
  });
  explanation.replaceChildren(...rows);
}

async function loadExample(index) {
  const generation = ++request;
  activeExample = index;
  const example = examples[index];
  cancelView();
  stage.setAttribute('aria-busy', 'true');
  showSplit(50);
  fit();
  prompt.textContent = example.prompt;
  if (!motion.matches) prompt.animate([{ opacity: .6, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
  withoutLink.href = example.openBefore ?? example.before;
  withLink.href = example.openAfter ?? example.after;
  withoutScore.hidden = example.sb === undefined;
  withScore.hidden = example.sa === undefined;
  withoutScore.textContent = withoutScore.hidden ? '' : 'audit ' + example.sb + '/100';
  withScore.textContent = withScore.hidden ? '' : 'audit ' + example.sa + '/100';
  renderExplanation(example.lock);
  for (const button of tabButtons) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.i) === index));
  }

  const [left, right] = await Promise.all([
    makeFrame(before, 'iBefore', 'Without the skill', example.before),
    makeFrame(after, 'iAfter', 'With the skill', example.after),
  ]);
  if (generation !== request) return;
  syncScroll(left, right);
  syncScroll(right, left);
  stage.setAttribute('aria-busy', 'false');
}

for (const button of tabButtons) {
  button.addEventListener('click', () => {
    const index = Number(button.dataset.i);
    if (index === activeExample) return;
    if (!embedded) {
      const url = new URL(location.href);
      url.searchParams.set('ex', index);
      history.replaceState(null, '', url);
    }
    loadExample(index);
  });
}

const requested = Number(new URLSearchParams(location.search).get('ex') ?? defaultExample);
loadExample(Number.isInteger(requested) && requested >= 0 && requested < examples.length ? requested : defaultExample);
