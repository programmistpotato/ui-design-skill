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

if (document.documentElement.dataset.layout === 'baseline') {
  alternate.href = 'surf-school.html';
  alternate.textContent = 'Open with skill';
}

function renderSchedule() {
  const lesson = lessons[lessonInput.value];
  const slots = lesson.schedule[dayInput.value];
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
    const caption = document.createElement('span');
    const timeLabel = document.createElement('strong');
    const capacity = document.createElement('small');
    timeLabel.textContent = time;
    capacity.textContent = seats === 0 ? 'Full' : seats + (seats === 1 ? ' place' : ' places');
    caption.append(timeLabel, capacity);
    label.append(input, caption);
    return label;
  }));
}

form.addEventListener('change', event => {
  if (event.target.name === 'time') {
    reserve.disabled = false;
    confirmation.hidden = true;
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
  summary.textContent = lesson.title + ' · ' + day + ' at ' + time + ' · €' + lesson.price;
  confirmation.hidden = false;
  confirmation.focus();
});

renderSchedule();
