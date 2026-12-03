const params = new URLSearchParams(location.search);
const baseline = params.get('style') === 'baseline';
const embedded = params.get('embed') === '1';

const cuts = [
  {
    version: 'V03', duration: 18, file: 'cut-03', label: 'Latest cut', decision: 'pending',
    notes: [
      { id: 1, seconds: 5, author: 'Mina Torres', text: 'Hold this wide shot a little longer so we have time to find the walker.', resolved: false },
      { id: 2, seconds: 11, author: 'Jamie Chen', text: 'The cut into the surf feels abrupt. Try entering as the wave breaks.', resolved: false },
      { id: 3, seconds: 15, author: 'Mina Torres', text: 'The colour on the last headland shot is ready.', resolved: true },
    ],
  },
  {
    version: 'V02', duration: 14, file: 'cut-02', label: 'Previous cut', decision: 'changes',
    notes: [
      { id: 4, seconds: 7, author: 'Jamie Chen', text: 'Bring the trail shot in earlier to establish where we are headed.', resolved: false },
      { id: 5, seconds: 12, author: 'Mina Torres', text: 'The opening exposure looks good.', resolved: true },
    ],
  },
];

const decisionLabels = { pending: 'In review', changes: 'Changes requested', approved: 'Approved' };
const video = document.querySelector('#video');
const play = document.querySelector('#play');
const seekInput = document.querySelector('#seek');
const currentTime = document.querySelector('#current-time');
const noteTime = document.querySelector('#note-time');
const duration = document.querySelector('#duration');
const version = document.querySelector('#active-version');
const cutOptions = document.querySelector('#cut-options');
const filters = [...document.querySelectorAll('[data-filter]')];
const noteCount = document.querySelector('#note-count');
const noteList = document.querySelector('#note-list');
const compose = document.querySelector('#compose');
const message = document.querySelector('#message');
const decisionState = document.querySelector('#decision-state');
const decisionHint = document.querySelector('#decision-hint');
const approve = document.querySelector('#approve');
const request = document.querySelector('#request');
const feedback = document.querySelector('#feedback');
const mediaMessage = document.querySelector('#media-message');

let cut = cuts[0];
let filter = 'open';
let pendingSeek;
let mediaRequest = 0;
let mediaLoading = false;
let nextNoteId = 6;
const drafts = new Map();
const media = new Map();

if (baseline) {
  document.body.classList.add('baseline');
  document.querySelector('#workspace').after(document.querySelector('#decision'));
  const otherLayout = document.querySelector('#other-layout');
  otherLayout.href = 'review-desk.html';
  otherLayout.textContent = 'Open with skill';
}
if (embedded) document.querySelector('.demo-nav').hidden = true;

function timeLabel(seconds) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}

function showTime(seconds) {
  const label = timeLabel(seconds);
  currentTime.value = label;
  noteTime.textContent = label;
  seekInput.value = seconds;
  seekInput.setAttribute('aria-valuetext', label + ' of ' + timeLabel(cut.duration));
}

function seekTo(seconds) {
  const bounded = Math.max(0, Math.min(cut.duration, seconds));
  if (video.readyState >= 1) video.currentTime = bounded;
  else pendingSeek = bounded;
  showTime(bounded);
}

function mediaUrl(file) {
  if (media.has(file)) return media.get(file);

  // The short samples stay seekable on static servers that do not send byte ranges.
  const source = fetch('review-desk/' + file + '.mp4')
    .then(response => {
      if (!response.ok) throw new Error('Sample video request failed.');
      return response.blob();
    })
    .then(blob => URL.createObjectURL(blob))
    .catch(error => {
      media.delete(file);
      throw error;
    });
  media.set(file, source);
  return source;
}

function selectCut(next) {
  if (next === cut && (mediaLoading || (video.hasAttribute('src') && mediaMessage.hidden && !video.error))) return;
  const requestId = ++mediaRequest;
  drafts.set(cut.version, message.value);
  cut = next;
  pendingSeek = undefined;
  mediaLoading = true;
  mediaMessage.hidden = true;
  play.disabled = true;
  video.pause();
  video.removeAttribute('src');
  video.poster = 'review-desk/' + cut.file + '.webp';
  video.load();
  version.textContent = cut.version;
  duration.textContent = timeLabel(cut.duration);
  seekInput.max = cut.duration;
  showTime(0);
  message.value = drafts.get(cut.version) ?? '';
  for (const button of cutOptions.children) {
    button.setAttribute('aria-pressed', String(button.dataset.version === cut.version));
  }
  renderReview();

  mediaUrl(cut.file).then(source => {
    if (requestId !== mediaRequest) return;
    video.src = source;
  }, () => {
    if (requestId !== mediaRequest) return;
    showPlaybackError();
  });
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

for (const option of cuts) {
  const button = element('button', 'cut-option');
  button.type = 'button';
  button.dataset.version = option.version;
  const thumbnail = element('img', 'cut-thumb');
  thumbnail.src = 'review-desk/' + option.file + '.webp';
  thumbnail.alt = '';
  thumbnail.width = 96;
  thumbnail.height = 54;
  const title = element('strong', 'cut-version', option.version);
  const meta = element('span', 'cut-meta', option.label + ' · ' + timeLabel(option.duration));
  const copy = element('span', 'cut-copy');
  copy.append(title, meta);
  button.append(thumbnail, copy);
  button.addEventListener('click', () => selectCut(option));
  cutOptions.append(button);
}

function renderReview() {
  const openCount = cut.notes.filter(note => !note.resolved).length;
  noteCount.textContent = openCount + ' open';
  decisionState.textContent = decisionLabels[cut.decision];
  decisionState.dataset.state = cut.decision;
  approve.setAttribute('aria-disabled', String(openCount > 0 || cut.decision === 'approved'));
  request.setAttribute('aria-disabled', String(cut.decision === 'changes'));

  if (openCount) {
    const noun = openCount === 1 ? 'note' : 'notes';
    decisionHint.textContent = 'Resolve ' + openCount + ' open ' + noun + ' before approving.';
  } else {
    decisionHint.textContent = cut.decision === 'approved' ? 'This cut is approved.' : 'All notes are resolved.';
  }

  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));

  const visible = cut.notes.filter(note => filter === 'all' || !note.resolved);
  if (!visible.length) {
    noteList.replaceChildren(element('li', 'empty', filter === 'open' ? 'All caught up. There are no open notes.' : 'There are no notes on this cut yet.'));
    return;
  }
  noteList.replaceChildren(...visible.map(note => {
    const item = element('li', 'note');
    const header = element('div', 'note-header');
    const time = element('button', 'note-position', timeLabel(note.seconds));
    time.type = 'button';
    time.setAttribute('aria-label', 'Seek to ' + timeLabel(note.seconds));
    time.addEventListener('click', () => seekTo(note.seconds));
    header.append(time, element('strong', 'note-author', note.author));
    const text = element('p', 'note-text', note.text);
    const resolve = element('button', 'note-action', note.resolved ? 'Reopen' : 'Resolve');
    resolve.type = 'button';
    resolve.dataset.note = note.id;
    resolve.setAttribute('aria-label', (note.resolved ? 'Reopen' : 'Resolve') + ' note at ' + timeLabel(note.seconds));
    resolve.addEventListener('click', () => {
      note.resolved = !note.resolved;
      if (!note.resolved && cut.decision === 'approved') cut.decision = 'pending';
      renderReview();
      feedback.textContent = 'Note at ' + timeLabel(note.seconds) + (note.resolved ? ' resolved.' : ' reopened.');
      const next = noteList.querySelector('[data-note="' + note.id + '"]') ?? noteList.querySelector('.note-action');
      if (next) next.focus();
      else approve.focus();
    });
    item.append(header, text, resolve);
    return item;
  }));
}

for (const button of filters) {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    renderReview();
  });
}

message.addEventListener('input', () => message.setCustomValidity(''));
compose.addEventListener('submit', event => {
  event.preventDefault();
  const text = message.value.trim();
  if (!text) {
    message.setCustomValidity('Enter a review note.');
    message.reportValidity();
    return;
  }
  cut.notes.push({ id: nextNoteId++, seconds: Number(seekInput.value), author: 'You', text, resolved: false });
  if (cut.decision === 'approved') cut.decision = 'pending';
  message.value = '';
  renderReview();
  feedback.textContent = 'Note added.';
  message.focus();
});

function decide(action, button) {
  if (button.getAttribute('aria-disabled') === 'true') return;
  cut.decision = action;
  renderReview();
  feedback.textContent = decisionLabels[action] + ' for ' + cut.version + '.';
}

approve.addEventListener('click', () => decide('approved', approve));
request.addEventListener('click', () => decide('changes', request));

seekInput.addEventListener('input', () => seekTo(Number(seekInput.value)));
video.addEventListener('loadedmetadata', () => {
  mediaLoading = false;
  play.disabled = false;
  if (pendingSeek !== undefined) {
    seekTo(pendingSeek);
    pendingSeek = undefined;
  }
});
video.addEventListener('timeupdate', () => {
  if (pendingSeek === undefined && video.readyState >= 1) showTime(video.currentTime);
});
video.addEventListener('play', () => {
  play.textContent = 'Pause';
  mediaMessage.hidden = true;
});
video.addEventListener('pause', () => { play.textContent = 'Play'; });
video.addEventListener('ended', () => { play.textContent = 'Play'; });
function showPlaybackError() {
  mediaLoading = false;
  play.disabled = true;
  mediaMessage.textContent = 'Could not play this sample. Try reloading this cut.';
  mediaMessage.hidden = false;
}

video.addEventListener('error', showPlaybackError);

play.addEventListener('click', () => {
  if (video.paused) video.play().catch(error => { if (error.name !== 'AbortError') showPlaybackError(); });
  else video.pause();
});

selectCut(cuts[0]);
