const lessonInput = document.querySelector('#lesson');
const dayInput = document.querySelector('#day');
const slotList = document.querySelector('#slots');
const notes = document.querySelector('#lesson-notes');
const empty = document.querySelector('#empty');
const price = document.querySelector('#price');
const reserve = document.querySelector('#reserve');
const form = document.querySelector('#booking');
const confirmation = document.querySelector('#confirmation');
const summary = document.querySelector('#booking-summary');
const alternate = document.querySelector('#alternate');
const chart = document.querySelector('#tide-chart');
const tidesTitle = document.querySelector('#tides-title');
const tideSummary = document.querySelector('#tide-summary');

const lessons = {
  first: {
    title: 'First wave', duration: '2 hours', audience: 'First-time surfers', price: 48,
    schedule: {
      friday: [['09:00', 3], ['11:30', 1]],
      saturday: [['08:30', 2], ['10:30', 0], ['14:00', 4]],
      sunday: [['09:00', 0], ['11:30', 0]],
    },
  },
  progression: {
    title: 'Progression', duration: '2 hours', audience: 'Returning surfers', price: 58,
    schedule: {
      friday: [['10:00', 2], ['14:30', 3]],
      saturday: [['09:30', 1], ['12:00', 3]],
      sunday: [['10:00', 2], ['13:30', 1]],
    },
  },
  private: {
    title: 'Private session', duration: '90 minutes', audience: 'One-to-one coaching', price: 89,
    schedule: {
      friday: [['08:00', 1], ['12:30', 0]],
      saturday: [['11:00', 1], ['15:30', 1]],
      sunday: [],
    },
  },
};

// Sample tides for the cove. Low water moves about 45 minutes later each day.
const tides = {
  friday: { low: '10:18', lowH: 0.8, highH: 3.2, sea: 'Swell 1.4 m every 10 seconds from the north-west, light onshore wind, water 17 °C.' },
  saturday: { low: '11:02', lowH: 0.7, highH: 3.3, sea: 'Swell 1.2 m every 9 seconds from the west, light offshore wind, water 17 °C.' },
  sunday: { low: '11:47', lowH: 0.6, highH: 3.4, sea: 'Swell 0.9 m every 8 seconds from the west, calm, water 16 °C.' },
};
const HALF_CYCLE = 6.21; // hours from low to high water

if (document.documentElement.dataset.layout === 'baseline') {
  alternate.href = 'surf-school.html';
  alternate.textContent = 'Open with skill';
}

const toHours = time => { const [h, m] = time.split(':').map(Number); return h + m / 60; };
const toClock = hours => {
  const total = Math.round(hours * 60);
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
};
function heightAt(day, hours) {
  const t = tides[day], low = toHours(t.low);
  const mid = (t.lowH + t.highH) / 2, amp = (t.highH - t.lowH) / 2;
  return mid - amp * Math.cos(Math.PI * (hours - low) / HALF_CYCLE);
}
function tideNote(day, time) {
  const diff = toHours(time) - toHours(tides[day].low);
  const span = Math.abs(diff), h = Math.floor(span), m = Math.round((span - h) * 60);
  const length = (h ? h + ' h ' : '') + (m ? m + ' min' : '');
  if (span < 0.34) return 'At low tide';
  return diff < 0 ? 'Low tide in ' + length.trim() : length.trim() + ' after low tide';
}

// ---- Tide chart, drawn from the same numbers as the timetable ----
const W = 1200, H = 260, TOP = 44, BOTTOM = 214, START = 7, END = 19, MAX_H = 3.6;
const x = hours => ((hours - START) / (END - START)) * W;
const y = metres => BOTTOM - (metres / MAX_H) * (BOTTOM - TOP);
const svg = (tag, attrs, text) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  if (text !== undefined) el.textContent = text;
  return el;
};

function drawTide() {
  if (!chart) return;
  const day = dayInput.value, t = tides[day], low = toHours(t.low);
  const lesson = lessons[lessonInput.value];
  const picked = form.querySelector('input[name="time"]:checked');
  const nodes = [];

  // Hour grid and labels.
  for (let hr = START; hr <= END; hr += 1) {
    nodes.push(svg('line', { class: hr % 2 ? 'grid minor' : 'grid', x1: x(hr), x2: x(hr), y1: TOP - 8, y2: BOTTOM }));
    if (hr % 2 === 1 && hr > START && hr < END) nodes.push(svg('text', { class: 'axis', x: x(hr), y: BOTTOM + 26, 'text-anchor': 'middle' }, toClock(hr)));
  }

  // First-lesson window: two hours before to three hours after low water.
  const half = hours => Math.round(hours * 2) / 2;
  const w0 = Math.max(START, half(low - 2)), w1 = Math.min(END, half(low + 3));
  nodes.push(svg('rect', { class: 'window', x: x(w0), y: TOP - 8, width: x(w1) - x(w0), height: BOTTOM - TOP + 8 }));
  nodes.push(svg('text', { class: 'window-label', x: x(w0) + 10, y: TOP + 10 }, 'Best for first lessons ' + toClock(w0) + '–' + toClock(w1)));

  // Curve and the water under it.
  let line = '';
  for (let hr = START; hr <= END + 0.001; hr += 0.1) line += (line ? ' L ' : 'M ') + x(hr).toFixed(1) + ' ' + y(heightAt(day, hr)).toFixed(1);
  nodes.push(svg('path', { class: 'water-area', d: line + ' L ' + W + ' ' + BOTTOM + ' L 0 ' + BOTTOM + ' Z' }));
  nodes.push(svg('path', { class: 'curve', d: line }));
  nodes.push(svg('line', { class: 'baseline-rule', x1: 0, x2: W, y1: BOTTOM, y2: BOTTOM }));

  // Low and high water labels.
  const high = low + HALF_CYCLE;
  [[low, t.lowH, 'Low ' + t.low + ' · ' + t.lowH.toFixed(1) + ' m', 18], [high, t.highH, 'High ' + toClock(high) + ' · ' + t.highH.toFixed(1) + ' m', -12]].forEach(([hr, metres, label, dy]) => {
    if (hr < START || hr > END) return;
    nodes.push(svg('circle', { class: 'extreme', cx: x(hr), cy: y(metres), r: 3.5 }));
    const anchor = hr > END - 1.6 ? 'end' : 'middle';
    nodes.push(svg('text', { class: 'extreme-label', x: x(hr), y: y(metres) + dy, 'text-anchor': anchor }, label));
  });

  // Lesson start times on the curve.
  lesson.schedule[day].forEach(([time, seats]) => {
    const hr = toHours(time), cy = y(heightAt(day, hr));
    const selected = picked && picked.value === time;
    const g = svg('g', { class: 'mark' + (seats === 0 ? ' full' : '') + (selected ? ' selected' : ''), 'data-time': time });
    if (selected) g.append(svg('line', { class: 'drop', x1: x(hr), x2: x(hr), y1: cy, y2: BOTTOM }));
    g.append(svg('circle', { cx: x(hr), cy, r: selected ? 7 : 5.5 }));
    g.append(svg('text', { class: 'mark-label', x: x(hr), y: cy - 14, 'text-anchor': 'middle' }, time + (seats === 0 ? ' full' : '')));
    nodes.push(g);
  });

  chart.replaceChildren(...nodes);
  const dayName = dayInput.selectedOptions[0].textContent;
  tidesTitle.textContent = dayName + '’s water';
  tideSummary.textContent = t.sea;
}

// Clicking a dot on the chart picks that start time in the form.
chart && chart.addEventListener('click', event => {
  const mark = event.target.closest('.mark');
  if (!mark || mark.classList.contains('full')) return;
  const input = form.querySelector('input[name="time"][value="' + mark.dataset.time + '"]');
  if (input && !input.disabled) { input.checked = true; input.dispatchEvent(new Event('change', { bubbles: true })); }
});

function renderSchedule() {
  const lesson = lessons[lessonInput.value];
  const day = dayInput.value;
  const slots = lesson.schedule[day];
  const available = slots.some(([, seats]) => seats > 0);

  notes.textContent = lesson.duration + ' · ' + lesson.audience;
  price.textContent = '€' + lesson.price;
  reserve.disabled = true;
  confirmation.hidden = true;
  empty.hidden = available;
  empty.textContent = available ? '' : 'No places left for this lesson on ' + dayInput.selectedOptions[0].textContent + '. Choose another day or lesson.';

  slotList.replaceChildren(...slots.map(([time, seats]) => {
    const label = document.createElement('label');
    label.className = 'slot';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'time';
    input.value = time;
    input.disabled = seats === 0;
    const timeLabel = document.createElement('strong');
    const capacity = document.createElement('small');
    const tide = document.createElement('span');
    timeLabel.textContent = time;
    capacity.textContent = seats === 0 ? 'Full' : seats + (seats === 1 ? ' place left' : ' places left');
    tide.className = 'slot-tide';
    tide.textContent = tideNote(day, time);
    label.append(input, timeLabel, capacity, tide);
    return label;
  }));
  drawTide();
}

form.addEventListener('change', event => {
  if (event.target.name === 'time') {
    reserve.disabled = false;
    confirmation.hidden = true;
    drawTide();
    return;
  }
  renderSchedule();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const values = new FormData(form);
  const lesson = lessons[values.get('lesson')];
  const time = values.get('time');
  if (!lesson.schedule[values.get('day')].some(([start, seats]) => time === start && seats > 0)) return;

  const day = dayInput.selectedOptions[0].textContent;
  summary.textContent = lesson.title + ' · ' + day + ' at ' + time + ' · ' + tideNote(values.get('day'), time).toLowerCase() + ' · €' + lesson.price;
  confirmation.hidden = false;
  confirmation.focus();
});

renderSchedule();

// ---- Lesson cards: "See times" picks the lesson and goes to the timetable ----
document.querySelectorAll('[data-pick]').forEach(button => {
  button.addEventListener('click', () => {
    lessonInput.value = button.dataset.pick;
    renderSchedule();
    document.querySelector('#sessions').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    setTimeout(() => lessonInput.focus({ preventScroll: true }), 500);
  });
});

if (document.documentElement.dataset.layout !== 'baseline') {
  // Header: transparent over the sea, solid navy after it.
  const header = document.querySelector('#header');
  const hero = document.querySelector('.hero');
  new IntersectionObserver(([entry]) => header.classList.toggle('is-solid', !entry.isIntersecting), { rootMargin: '-72px 0px 0px 0px' }).observe(hero);

  // Stacked lesson cards: each card settles back a little as the next slides over it.
  const cards = [...document.querySelectorAll('.lesson-card')];
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && cards.length) {
    let ticking = false;
    const update = () => {
      ticking = false;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const top = card.getBoundingClientRect().top;
        const nextTop = next.getBoundingClientRect().top;
        const progress = Math.min(1, Math.max(0, 1 - (nextTop - top) / card.offsetHeight));
        card.style.setProperty('--behind', progress.toFixed(3));
      });
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }
}
