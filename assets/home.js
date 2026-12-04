const root = document.documentElement;
root.classList.add('js');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const damp = (current, target, rate, dt) => current + (target - current) * (1 - Math.exp(-rate * dt));

/* Smooth wheel: eases mouse-wheel scrolling. Keyboard, touch, scrollbar and anchors stay native. */
(function smoothWheel() {
  if (reduced.matches || !finePointer.matches) return;
  let target = scrollY, current = scrollY, running = false, last = 0;
  const max = () => root.scrollHeight - innerHeight;
  function step(t) {
    const dt = last ? Math.min(64, t - last) / 1000 : 1 / 60;
    last = t;
    current = damp(current, target, 9, dt);
    if (Math.abs(target - current) < 0.4) { current = target; running = false; }
    scrollTo({ top: current, behavior: 'instant' });
    if (running) requestAnimationFrame(step); else last = 0;
  }
  function nestedScroller(el) {
    for (; el && el !== document.body; el = el.parentElement) {
      const s = getComputedStyle(el);
      if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) return true;
    }
    return false;
  }
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || nestedScroller(e.target)) return;
    e.preventDefault();
    if (!running) target = current = scrollY;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    target = clamp(target + e.deltaY * unit, 0, max());
    if (!running) { running = true; requestAnimationFrame(step); }
  }, { passive: false });
  addEventListener('scroll', () => { if (!running) target = current = scrollY; }, { passive: true });
})();

/* Reveal on entry */
const revealables = document.querySelectorAll('[data-reveal]');
if (reduced.matches) revealables.forEach((el) => el.classList.add('in'));
else {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px' });
  revealables.forEach((el) => io.observe(el));
}
const devices = document.querySelector('#devices');
requestAnimationFrame(() => devices.classList.add('in'));

/* Count up */
const counters = document.querySelectorAll('[data-count]');
if (!reduced.matches) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const el = e.target, to = Number(el.dataset.count), t0 = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / 1300);
        el.textContent = Math.round(to * (1 - Math.pow(1 - k, 4)));
        if (k < 1) requestAnimationFrame(tick);
      };
      el.textContent = '0';
      requestAnimationFrame(tick);
    }
  }, { threshold: .6 });
  counters.forEach((el) => io.observe(el));
}

/* Pinned direction rail */
const railSection = document.querySelector('.rail-section');
const rail = document.querySelector('#rail');
const pinQuery = matchMedia('(min-width: 721px) and (hover: hover) and (pointer: fine)');
let railTravel = 0;
function layoutRail() {
  const pin = pinQuery.matches && !reduced.matches;
  root.classList.toggle('no-pin', !pin);
  if (!pin) { railSection.style.height = ''; rail.style.setProperty('--x', '0px'); return; }
  railTravel = Math.max(0, rail.scrollWidth - innerWidth);
  railSection.style.height = (innerHeight + railTravel) + 'px';
}

/* Nav indicator and current section */
const nav = document.querySelector('#bar nav');
const indicator = nav.querySelector('.nav-ind');
const navLinks = [...nav.querySelectorAll('a[href^="#"]')].map((link) => ({ link, target: document.querySelector(link.hash) }));
let currentLink = null;
function moveIndicator(link) {
  if (!link) { indicator.style.opacity = '0'; return; }
  indicator.style.opacity = '1';
  indicator.style.width = link.offsetWidth + 'px';
  indicator.style.transform = `translateX(${link.offsetLeft}px)`;
}

/* One animation loop for scroll-linked motion, eased so it glides */
let p = 0, x = 0, lastT = 0;
function frame(t) {
  const dt = lastT ? Math.min(64, t - lastT) / 1000 : 1 / 60;
  lastT = t;

  const pTarget = reduced.matches ? 0 : clamp(scrollY / (innerHeight * 0.85), 0, 1);
  p = reduced.matches ? pTarget : damp(p, pTarget, 7, dt);
  devices.style.setProperty('--p', p.toFixed(4));

  if (!root.classList.contains('no-pin')) {
    const top = railSection.getBoundingClientRect().top;
    const xTarget = -clamp(-top, 0, railTravel);
    x = damp(x, xTarget, 8, dt);
    rail.style.setProperty('--x', x.toFixed(1) + 'px');
  }

  const line = 120;
  const active = navLinks.findLast((s) => s.target && s.target.getBoundingClientRect().top <= line);
  const link = active && active.target.getBoundingClientRect().bottom > line ? active.link : null;
  if (link !== currentLink) {
    currentLink?.removeAttribute('aria-current');
    link?.setAttribute('aria-current', 'location');
    currentLink = link;
    moveIndicator(link);
  }
  requestAnimationFrame(frame);
}
addEventListener('resize', () => { layoutRail(); moveIndicator(currentLink); });
addEventListener('load', layoutRail);
layoutRail();
requestAnimationFrame(frame);

/* Before and after slider */
const comparison = document.querySelector('#comparison');
const stage = comparison.querySelector('.mini-stage');
const range = document.querySelector('#comparison-range');
let introFrame, introCanceled = false;
function displaySplit(value) {
  range.value = Math.round(value);
  range.setAttribute('aria-valuetext', range.value + '% without skill');
  stage.style.setProperty('--split', range.value + '%');
}
function stopIntro() { introCanceled = true; cancelAnimationFrame(introFrame); }
range.hidden = false;
displaySplit(range.value);
range.addEventListener('focus', stopIntro);
range.addEventListener('pointerdown', stopIntro);
range.addEventListener('input', () => { stopIntro(); displaySplit(range.value); });
if (!reduced.matches) {
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    const start = performance.now();
    const step = (now) => {
      if (introCanceled) return;
      const k = Math.min(1, (now - start) / 1600);
      displaySplit(44 + Math.sin(k * Math.PI) * 26);
      if (k < 1) introFrame = requestAnimationFrame(step);
    };
    introFrame = requestAnimationFrame(step);
  }, { threshold: .5 });
  io.observe(comparison);
}

/* Prompt library */
const filters = document.querySelector('.prompt-filters');
const filterButtons = [...filters.querySelectorAll('[data-filter]')];
const prompts = [...document.querySelectorAll('.prompt')];
const count = document.querySelector('#prompt-count');
function filterPrompts(category) {
  let visible = 0;
  for (const prompt of prompts) {
    prompt.hidden = category !== 'all' && prompt.dataset.kind !== category;
    if (!prompt.hidden) visible += 1;
  }
  for (const button of filterButtons) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  count.textContent = visible + (visible === 1 ? ' prompt' : ' prompts');
}
filters.hidden = false;
count.hidden = false;
filterPrompts('all');
filterButtons.forEach((b) => b.addEventListener('click', () => filterPrompts(b.dataset.filter)));

function openLinkedPrompt(animate = false) {
  const prompt = prompts.find((item) => '#' + item.id === location.hash);
  if (!prompt) return;
  if (prompt.hidden) filterPrompts('all');
  prompt.open = true;
  prompt.querySelector('summary').focus({ preventScroll: true });
  prompt.scrollIntoView({ block: 'start', behavior: animate && !reduced.matches ? 'smooth' : 'instant' });
}
addEventListener('hashchange', () => openLinkedPrompt(true));
for (const link of document.querySelectorAll('a[href^="#prompt-"]')) {
  link.addEventListener('click', (event) => {
    if (link.hash !== location.hash || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openLinkedPrompt(true);
  });
}
if (location.hash.startsWith('#prompt-')) openLinkedPrompt();

/* Copy buttons */
const copyStatus = document.querySelector('#copy-status');
async function copyText(target) {
  try { await navigator.clipboard.writeText(target.textContent.trim()); return true; }
  catch {
    const selection = getSelection(), r = document.createRange();
    r.selectNodeContents(target); selection.removeAllRanges(); selection.addRange(r);
    return false;
  }
}
for (const button of document.querySelectorAll('[data-copy]')) {
  button.hidden = false;
  const label = button.textContent;
  let reset;
  button.addEventListener('click', async () => {
    const copied = await copyText(document.getElementById(button.dataset.copy));
    button.textContent = copied ? 'Copied' : 'Selected';
    copyStatus.textContent = copied ? 'Copied to clipboard.' : 'Text selected. Use your device’s copy command.';
    clearTimeout(reset);
    reset = setTimeout(() => { button.textContent = label; copyStatus.textContent = ''; }, 1800);
  });
}

/* Brief to decisions */
const briefButton = document.querySelector('#next-brief');
const briefText = document.querySelector('#typed');
const briefs = [...document.querySelectorAll('[data-brief]')];
let briefIndex = 0;
briefButton.hidden = false;
briefButton.addEventListener('click', () => {
  briefs[briefIndex].classList.remove('on');
  briefIndex = (briefIndex + 1) % briefs.length;
  briefs[briefIndex].classList.add('on');
  briefText.textContent = briefs[briefIndex].dataset.brief;
});
