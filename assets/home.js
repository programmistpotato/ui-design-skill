const comparison = document.querySelector('#comparison');
const stage = comparison.querySelector('.mini-stage');
const range = document.querySelector('#comparison-range');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let comparisonFrame;
let introCanceled = false;

function displaySplit(value) {
  range.value = Math.round(value);
  range.setAttribute('aria-valuetext', range.value + '% without skill');
  stage.style.setProperty('--split', range.value + '%');
}

function stopIntro() {
  introCanceled = true;
  cancelAnimationFrame(comparisonFrame);
}

function playIntro() {
  if (introCanceled || motionPreference.matches || document.hidden) return;
  const bounds = comparison.getBoundingClientRect();
  if (bounds.top >= innerHeight || bounds.bottom <= 0) return;

  const start = performance.now();
  function frame(now) {
    const elapsed = now - start;
    if (elapsed < 220) {
      const progress = elapsed / 220;
      displaySplit(44 + 36 * (1 - (1 - progress) ** 2));
    } else {
      const progress = Math.min(1, (elapsed - 220) / 650);
      displaySplit(80 - 36 * (1 - (1 - progress) ** 3));
    }
    if (elapsed < 870) comparisonFrame = requestAnimationFrame(frame);
  }
  comparisonFrame = requestAnimationFrame(frame);
}

range.hidden = false;
displaySplit(range.value);
range.addEventListener('focus', stopIntro);
range.addEventListener('pointerdown', stopIntro);
range.addEventListener('input', () => {
  stopIntro();
  displaySplit(range.value);
});
motionPreference.addEventListener('change', event => {
  if (!event.matches || introCanceled) return;
  stopIntro();
  displaySplit(44);
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden || introCanceled) return;
  stopIntro();
  displaySplit(44);
});
const comparisonImages = [...comparison.querySelectorAll('img')];
Promise.all(comparisonImages.map(image => image.decode())).then(playIntro, () => {});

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
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  }
  count.textContent = visible + (visible === 1 ? ' prompt' : ' prompts');
}

filters.hidden = false;
count.hidden = false;
filterPrompts('all');
for (const button of filterButtons) {
  button.addEventListener('click', () => filterPrompts(button.dataset.filter));
}

function openLinkedPrompt() {
  const prompt = prompts.find(item => '#' + item.id === location.hash);
  if (!prompt) return;
  if (prompt.hidden) filterPrompts('all');
  prompt.open = true;
  prompt.querySelector('summary').focus({ preventScroll: true });
  prompt.scrollIntoView();
}
addEventListener('hashchange', openLinkedPrompt);
for (const link of document.querySelectorAll('a[href^="#prompt-"]')) {
  link.addEventListener('click', event => {
    if (link.hash !== location.hash || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openLinkedPrompt();
  });
}
if (location.hash.startsWith('#prompt-')) {
  addEventListener('load', openLinkedPrompt, { once: true });
}

const copyStatus = document.querySelector('#copy-status');

async function copyText(target) {
  try {
    await navigator.clipboard.writeText(target.textContent.trim());
    return true;
  } catch {
    const selection = getSelection();
    const textRange = document.createRange();
    textRange.selectNodeContents(target);
    selection.removeAllRanges();
    selection.addRange(textRange);
    return false;
  }
}

for (const button of document.querySelectorAll('[data-copy]')) {
  button.hidden = false;
  const label = button.textContent;
  let reset;
  button.addEventListener('click', async () => {
    const copied = await copyText(document.getElementById(button.dataset.copy));
    const message = copied ? 'Copied' : 'Text selected';
    button.textContent = message;
    copyStatus.textContent = copied ? 'Copied to clipboard.' : 'Text selected. Use your device’s copy command.';
    clearTimeout(reset);
    reset = setTimeout(() => {
      button.textContent = label;
      copyStatus.textContent = '';
    }, 1800);
  });
}

const briefButton = document.querySelector('#next-brief');
const briefText = document.querySelector('#typed');
const briefs = [...document.querySelectorAll('[data-brief]')];
let briefIndex = 0;

briefButton.hidden = false;
briefButton.addEventListener('click', () => {
  briefs[briefIndex].classList.remove('on');
  briefIndex = (briefIndex + 1) % briefs.length;
  const active = briefs[briefIndex];
  active.classList.add('on');
  briefText.textContent = active.dataset.brief;
});

const frame = document.querySelector('#frame');
addEventListener('message', event => {
  if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
  const height = event.data?.compareHeight;
  if (Number.isFinite(height) && height > 0) frame.style.height = height + 'px';
});
frame.hidden = false;

const header = document.querySelector('#bar');
const progress = document.querySelector('#prog');
let scrollFrame;

function updateScroll() {
  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  const scrollProgress = maxScroll > 0 ? Math.max(0, Math.min(1, scrollY / maxScroll)) : 0;
  progress.style.transform = 'scaleX(' + scrollProgress + ')';
  header.classList.toggle('scrolled', scrollY > 24);
  scrollFrame = undefined;
}

function scheduleScroll() {
  if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(updateScroll);
}

addEventListener('scroll', scheduleScroll, { passive: true });
addEventListener('resize', scheduleScroll);
new ResizeObserver(scheduleScroll).observe(document.querySelector('main'));
updateScroll();
