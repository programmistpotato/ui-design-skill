const root = document.documentElement;
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const press = (button, active) => button.setAttribute('aria-pressed', String(active));

/* Native page scrolling. Only update the navigation on an actual change. */
const menu = one('#menu');
const toggle = one('#toggle');
root.classList.add('js');
toggle.hidden = false;
function showMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}
toggle.onclick = event => {
  const opening = !menu.classList.contains('open');
  showMenu(opening);
  if (opening && !event.detail) menu.querySelector('a').focus();
};
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false);
    toggle.focus();
  }
});
one('#bar').addEventListener('focusout', event => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) showMenu(false);
});
const nav = all('#menu a[href^="#"]');
const sections = nav.map(a => one(a.hash));
function highlight() {
  nav.forEach((a,i) => {
    const rect = sections[i].getBoundingClientRect();
    const active = rect.top <= 125 && rect.bottom > 125;
    if (active && !a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'location');
    if (!active && a.hasAttribute('aria-current')) a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', highlight, {passive:true});
addEventListener('resize', highlight);
highlight();

/* The fan and the full-size layouts share a selection. */
const fan = one('#fan');
const leaves = all('.leaf');
const guide = all('.selector button');
const pictures = all('.prints figure');
const sample = one('#sample');
const size = guide.length;
let current = 0;
function select(index) {
  current = (index % size + size) % size;
  leaves.forEach((leaf,i) => {
    const slot = (i - current + size + 4) % size - 4;
    leaf.style.setProperty('--slot',slot);
    leaf.style.zIndex = size - Math.abs(slot);
    leaf.tabIndex = slot ? -1 : 0;
    press(leaf, !slot);
    press(guide[i], !slot);
    pictures[i].hidden = Boolean(slot);
  });
  sample.querySelector('small').textContent = String(current+1).padStart(2,'0')+' / '+size;
  sample.querySelector('span').textContent = leaves[current].querySelector('strong').textContent;
}
function navigate(button, group, index) {
  button.onclick = () => select(index);
  button.onkeydown = event => {
    const keys = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-1, ArrowDown:1, Home:-current, End:size-1-current};
    if (!Object.hasOwn(keys,event.key)) return;
    event.preventDefault();
    select(current + keys[event.key]);
    group[current].focus({preventScroll: group === leaves});
  };
}
guide.forEach((item,i) => navigate(item, guide, i));
leaves.forEach((item,i) => navigate(item, leaves, i));
for (const button of all('.dial button')) {
  button.hidden = false;
  button.onclick = () => select(current + (button.classList.contains('prev') ? -1 : 1));
}
let gesture;
fan.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0) return;
  gesture = {x:e.clientX, start:current, id:e.pointerId};
});
fan.addEventListener('pointermove', e => {
  if (e.pointerId !== gesture?.id) return;
  const dx = gesture.x - e.clientX;
  if (!gesture.dragging && Math.abs(dx) < 9) return;
  if (!gesture.dragging) {
    gesture.dragging = true;
    fan.setPointerCapture(e.pointerId);
    fan.classList.add('dragging');
  }
  const step = Math.round(dx / (fan.clientWidth * .125));
  if (step !== gesture.step) {
    gesture.step = step;
    select(gesture.start + step);
  }
});
function finishGesture(e) {
  if (gesture?.id !== e.pointerId) return;
  gesture = null;
  fan.classList.remove('dragging');
}
fan.addEventListener('pointerup',finishGesture);
fan.addEventListener('pointercancel',finishGesture);
fan.addEventListener('pointerleave',finishGesture);

/* Filter real links in place so the same projects work in either layout. */
const gallery = one('#gallery');
const projects = all('.project');
const groups = all('#types button');
const views = all('.views button');
one('#types').hidden = one('.views').hidden = false;
groups.forEach(button => button.onclick = () => {
  const type = button.dataset.type;
  for (const card of projects) {
    card.hidden = type !== 'all' && !card.dataset.group.split(' ').includes(type);
  }
  groups.forEach(b => press(b, b === button));
  one('#total').textContent = projects.filter(card => !card.hidden).length;
});
views.forEach((button,index) => button.onclick = () => {
  views.forEach(b => press(b,b === button));
  gallery.classList.toggle('list',index === 1);
});

const range = one('#comparison-range');
range.hidden = false;
range.oninput = () => {
  one('.mini-stage').style.setProperty('--split', range.value+'%');
  range.setAttribute('aria-valuetext', range.value+'% without the skill');
};
range.oninput();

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

function openLinkedPrompt() {
  const prompt = prompts.find((item) => '#' + item.id === location.hash);
  if (!prompt) return;
  if (prompt.hidden) filterPrompts('all');
  prompt.open = true;
  prompt.querySelector('summary').focus({ preventScroll: true });
  prompt.scrollIntoView({ block: 'start', behavior: 'instant' });
}
addEventListener('hashchange', () => openLinkedPrompt());
for (const link of document.querySelectorAll('a[href^="#prompt-"]')) {
  link.addEventListener('click', (event) => {
    if (link.hash !== location.hash || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openLinkedPrompt();
  });
}
if (location.hash.startsWith('#prompt-')) openLinkedPrompt();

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

/* Select the source for manual copying when clipboard access is unavailable. */
const status = one('#copy-status');
let clearStatus;
for (const button of all('[data-copy]')) {
  button.hidden = false;
  const target = document.getElementById(button.dataset.copy);
  const original = [...button.childNodes];
  const label = button.getAttribute('aria-label');
  let reset;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(target.textContent.trim());
      status.classList.add('visually-hidden');
      status.textContent = 'Copied to clipboard';
      button.classList.add('done');
      if (label) button.setAttribute('aria-label', 'Copied');
      button.textContent = button.classList.contains('clip') ? '✓' : 'Copied';
    } catch {
      const area = document.createRange();
      area.selectNodeContents(target);
      getSelection().removeAllRanges();
      getSelection().addRange(area);
      status.classList.remove('visually-hidden');
      status.textContent = 'Text selected. Use your device’s copy command.';
    }
    clearTimeout(reset);
    clearTimeout(clearStatus);
    clearStatus = setTimeout(() => { status.textContent = ''; }, 2300);
    reset = setTimeout(() => {
      button.classList.remove('done');
      if (label) button.setAttribute('aria-label', label);
      button.replaceChildren(...original);
    },1800);
  };
}
