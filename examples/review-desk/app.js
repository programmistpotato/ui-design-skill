const $ = selector => document.querySelector(selector);
const params = new URLSearchParams(location.search);
if (params.get('embed') === '1') document.querySelector('.logo').removeAttribute('href');

const people = {
  'Mina Torres': { initials: 'MT', role: 'Editor', cls: 'av-m' },
  'Jamie Chen': { initials: 'JC', role: 'Director', cls: 'av-j' },
  You: { initials: 'You', role: '', cls: 'av-y' },
};

const cuts = [
  {
    version: 'V03', label: 'Latest cut', file: 'cut-03', duration: 18, decision: 'pending', meta: 'Today, 09:40',
    notes: [
      { id: 1, t: 5, who: 'Mina Torres', text: 'Hold this wide a beat longer. The walker only reads on the second pass.', resolved: false },
      { id: 2, t: 11, who: 'Jamie Chen', text: 'The cut into the surf feels abrupt. Try entering as the wave breaks.', resolved: false },
      { id: 3, t: 15, who: 'Mina Torres', text: 'Headland grade is locked.', resolved: true },
    ],
  },
  {
    version: 'V02', label: 'Previous cut', file: 'cut-02', duration: 14, decision: 'changes', meta: 'Yesterday, 17:15',
    notes: [
      { id: 4, t: 7, who: 'Jamie Chen', text: 'Bring the trail shot in earlier so we know where we are headed.', resolved: false },
      { id: 5, t: 12, who: 'Mina Torres', text: 'Opening exposure looks right.', resolved: true },
    ],
  },
  {
    version: 'V01', label: 'Assembly', file: 'cut-01', duration: 12, decision: 'changes', meta: 'Mon, 11:05',
    notes: [
      { id: 6, t: 3, who: 'Jamie Chen', text: 'Too flat overall. Grade it warmer before the next pass.', resolved: true },
    ],
  },
];

const statusText = { pending: 'In review', changes: 'Changes requested', approved: 'Approved' };

const video = $('#video');
const picture = document.querySelector('.picture');
const seek = $('#seek');
const timeline = $('#timeline');
const noteList = $('#note-list');
const message = $('#message');
const live = $('#live');
const mediaNote = $('#media-note');
const approve = $('#approve');
const request = $('#request');
const hint = $('#approve-hint');

let cut = cuts[0];
let filter = 'open';
let nextId = 10;
const drafts = new Map();

const fmt = s => {
  const whole = Math.max(0, Math.floor(s));
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
};
const openNotes = c => c.notes.filter(n => !n.resolved);
const announce = text => { live.textContent = ''; requestAnimationFrame(() => { live.textContent = text; }); };

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function setTime(seconds, fromVideo) {
  const t = Math.max(0, Math.min(cut.duration, seconds));
  timeline.style.setProperty('--p', (t / cut.duration * 100).toFixed(2) + '%');
  seek.value = t;
  seek.setAttribute('aria-valuetext', fmt(t) + ' of ' + fmt(cut.duration));
  $('#now').value = fmt(t);
  $('#stamp').lastChild.textContent = 'at ' + fmt(t);
  if (!fromVideo && video.readyState >= 1) video.currentTime = t;
  markActive();
}

function markActive() {
  const t = Number(seek.value);
  let activeId = null;
  let best = 1.6;
  for (const n of cut.notes) {
    if (n.resolved && filter === 'open') continue;
    const d = Math.abs(n.t - t);
    if (d < best) { best = d; activeId = n.id; }
  }
  for (const node of noteList.querySelectorAll('.note')) {
    node.dataset.active = String(Number(node.dataset.id) === activeId);
  }
  for (const pin of document.querySelectorAll('.pin')) {
    pin.dataset.active = String(Number(pin.dataset.id) === activeId);
  }
}

function renderPins() {
  const pins = $('#pins');
  pins.replaceChildren(...cut.notes.map(n => {
    const p = el('button', 'pin', people[n.who].initials === 'You' ? 'Y' : people[n.who].initials);
    p.type = 'button';
    p.dataset.id = n.id;
    p.dataset.who = n.who;
    p.dataset.resolved = String(n.resolved);
    p.style.left = (n.t / cut.duration * 100) + '%';
    p.setAttribute('aria-label', n.who + ' at ' + fmt(n.t) + ': ' + n.text);
    p.addEventListener('click', () => { setTime(n.t); focusNote(n.id); });
    return p;
  }));
}

function focusNote(id) {
  if (filter === 'open' && cut.notes.find(n => n.id === id)?.resolved) { filter = 'all'; renderNotes(); }
  const node = noteList.querySelector('[data-id="' + id + '"]');
  node?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

function renderNotes(freshId) {
  const open = openNotes(cut).length;
  $('#count-open').textContent = open;
  $('#count-all').textContent = cut.notes.length;
  for (const b of document.querySelectorAll('[data-filter]')) b.setAttribute('aria-pressed', String(b.dataset.filter === filter));

  if (cut.decision === 'approved') hint.textContent = 'Approved. Reopen a note to revisit it.';
  else if (open) hint.textContent = 'Resolve ' + open + ' open ' + (open === 1 ? 'note' : 'notes') + ' to approve.';
  else hint.textContent = 'All notes resolved. Ready to approve.';

  const status = $('#status');
  status.dataset.state = cut.decision;
  $('#status-text').textContent = statusText[cut.decision];
  approve.setAttribute('aria-disabled', String(open > 0 || cut.decision === 'approved'));
  approve.textContent = cut.decision === 'approved' ? 'Approved' : 'Approve cut';
  request.setAttribute('aria-disabled', String(cut.decision === 'changes'));

  const visible = cut.notes.filter(n => filter === 'all' || !n.resolved).sort((a, b) => a.t - b.t);
  if (!visible.length) {
    const box = el('li', 'empty');
    box.append(el('strong', '', filter === 'open' ? 'All caught up' : 'No notes yet'), filter === 'open' ? 'Every note on this cut is resolved.' : 'Pause on a frame and add the first one.');
    noteList.replaceChildren(box);
  } else {
    noteList.replaceChildren(...visible.map(n => noteItem(n, n.id === freshId)));
  }
  renderPins();
  markActive();
}

function noteItem(n, fresh) {
  const who = people[n.who];
  const li = el('li', 'note' + (fresh ? ' fresh' : ''));
  li.dataset.id = n.id;
  li.dataset.resolved = String(n.resolved);
  const av = el('span', 'av ' + who.cls, who.initials);
  const meta = el('div', 'note-meta');
  meta.append(el('strong', '', n.who));
  if (who.role) meta.append(el('span', 'note-role', who.role));
  const tc = el('button', 'tc', fmt(n.t));
  tc.type = 'button';
  tc.setAttribute('aria-label', 'Jump to ' + fmt(n.t));
  tc.addEventListener('click', () => setTime(n.t));
  meta.append(tc);
  const text = el('p', 'note-text', n.text);
  const actions = el('div', 'note-actions');
  const resolve = el('button', 'resolve');
  resolve.type = 'button';
  resolve.setAttribute('aria-pressed', String(n.resolved));
  resolve.innerHTML = '<span class="box"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>';
  resolve.append(n.resolved ? 'Resolved' : 'Resolve');
  resolve.setAttribute('aria-label', (n.resolved ? 'Reopen' : 'Resolve') + ' note at ' + fmt(n.t));
  resolve.addEventListener('click', () => {
    n.resolved = !n.resolved;
    if (!n.resolved && cut.decision === 'approved') cut.decision = 'pending';
    renderNotes();
    announce('Note at ' + fmt(n.t) + (n.resolved ? ' resolved.' : ' reopened.') + ' ' + hint.textContent);
    (noteList.querySelector('[data-id="' + n.id + '"] .resolve') || noteList.querySelector('.resolve') || approve).focus();
  });
  actions.append(resolve);
  li.append(av, meta, text, actions);
  return li;
}

function renderCuts() {
  const row = $('#cut-row');
  row.replaceChildren(...cuts.map(c => {
    const b = el('button', 'cut');
    b.type = 'button';
    b.dataset.v = c.version;
    b.setAttribute('aria-pressed', String(c === cut));
    const thumb = el('span', 'cut-thumb');
    const img = el('img');
    img.src = 'review-desk/' + c.file + '.webp';
    img.alt = '';
    img.width = 160; img.height = 90;
    thumb.append(img);
    const open = openNotes(c).length;
    const copy = el('span', 'cut-copy');
    copy.append(el('strong', '', c.version + ' · ' + c.label), el('span', '', (open ? open + ' open' : 'All resolved') + ' · ' + c.meta));
    b.append(thumb, copy);
    b.addEventListener('click', () => selectCut(c));
    return b;
  }));
}

function selectCut(next) {
  if (next === cut && video.getAttribute('src')) return;
  drafts.set(cut.version, message.value);
  cut = next;
  video.pause();
  picture.classList.remove('playing');
  mediaNote.hidden = true;
  video.poster = 'review-desk/' + cut.file + '.webp';
  video.src = 'review-desk/' + cut.file + '.mp4';
  video.load();
  seek.max = cut.duration;
  $('#total').textContent = fmt(cut.duration);
  $('#cut-chip').textContent = cut.version + ' · ' + cut.label;
  const strip = 'url(review-desk/strip-' + cut.file.slice(-2) + '.webp)';
  document.querySelector('.strip-base').style.backgroundImage = strip;
  document.querySelector('.strip-fill').style.backgroundImage = strip;
  message.value = drafts.get(cut.version) ?? '';
  setTime(0, true);
  syncPlay();
  renderCuts();
  renderNotes();
}

function syncPlay() {
  const playing = !video.paused && !video.ended;
  $('#play').dataset.state = playing ? 'playing' : 'paused';
  $('#play').setAttribute('aria-label', playing ? 'Pause' : 'Play');
  picture.classList.toggle('playing', playing);
}

function toggle() {
  if (video.paused) {
    if (video.ended || Number(seek.value) >= cut.duration - 0.05) setTime(0);
    video.play().catch(err => { if (err.name !== 'AbortError') failed(); });
  } else video.pause();
}

function failed() {
  mediaNote.textContent = 'This sample could not play here. Scrubbing and notes still work.';
  mediaNote.hidden = false;
  syncPlay();
}

function jump(dir) {
  const t = Number(seek.value);
  const times = cut.notes.map(n => n.t).sort((a, b) => a - b);
  const target = dir > 0 ? times.find(x => x > t + 0.2) : [...times].reverse().find(x => x < t - 0.2);
  if (target === undefined) return;
  setTime(target);
  const note = cut.notes.find(n => n.t === target);
  if (note) focusNote(note.id);
}

video.addEventListener('timeupdate', () => setTime(video.currentTime, true));
video.addEventListener('play', syncPlay);
video.addEventListener('pause', syncPlay);
video.addEventListener('ended', syncPlay);
video.addEventListener('error', () => { if (video.getAttribute('src')) failed(); });
seek.addEventListener('input', () => setTime(Number(seek.value)));
$('#play').addEventListener('click', toggle);
$('#bigplay').addEventListener('click', toggle);
video.addEventListener('click', toggle);
$('#prev').addEventListener('click', () => jump(-1));
$('#next').addEventListener('click', () => jump(1));
$('#add-note').addEventListener('click', () => { video.pause(); message.focus(); });

timeline.addEventListener('pointermove', e => {
  const rect = document.querySelector('.strip').getBoundingClientRect();
  const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
  timeline.style.setProperty('--hx', x + 'px');
  $('#hover-t').textContent = fmt(x / rect.width * cut.duration);
});

for (const b of document.querySelectorAll('[data-filter]')) {
  b.addEventListener('click', () => { filter = b.dataset.filter; renderNotes(); });
}

function decide(state, button) {
  if (button.getAttribute('aria-disabled') === 'true') return;
  cut.decision = state;
  renderNotes();
  renderCuts();
  announce(cut.version + ': ' + statusText[state] + '.');
}
approve.addEventListener('click', () => decide('approved', approve));
request.addEventListener('click', () => decide('changes', request));

$('#compose').addEventListener('submit', e => {
  e.preventDefault();
  const text = message.value.trim();
  if (!text) { message.focus(); return; }
  const note = { id: nextId++, t: Math.round(Number(seek.value) * 10) / 10, who: 'You', text, resolved: false };
  cut.notes.push(note);
  if (cut.decision === 'approved') cut.decision = 'pending';
  message.value = '';
  renderNotes(note.id);
  renderCuts();
  focusNote(note.id);
  announce('Note added at ' + fmt(note.t) + '.');
});
message.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); $('#compose').requestSubmit(); }
});

document.addEventListener('keydown', e => {
  const tag = e.target.tagName;
  if (tag === 'TEXTAREA' || tag === 'INPUT' && e.target.type !== 'range') return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ' && tag !== 'BUTTON') { e.preventDefault(); toggle(); }
  else if (e.key.toLowerCase() === 'c' && tag !== 'BUTTON') { e.preventDefault(); video.pause(); message.focus(); }
  else if (e.key === 'ArrowRight' && tag !== 'INPUT') setTime(Number(seek.value) + 1);
  else if (e.key === 'ArrowLeft' && tag !== 'INPUT') setTime(Number(seek.value) - 1);
});

selectCut(cuts[0]);
