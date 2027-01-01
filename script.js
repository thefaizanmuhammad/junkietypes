import { defaults, presets, preferences, Session } from './js/engine.js';
import { wordSource, passageSource } from './js/content.js';
import { input, render, update, plot } from './js/view.js';

const $ = (id) => document.getElementById(id);
const root = document.documentElement;

function read(key) {
  try {
    return JSON.parse(localStorage.getItem('jt2-' + key));
  } catch {
    return null;
  }
}
function save(key, value) {
  try {
    localStorage.setItem('jt2-' + key, JSON.stringify(value));
  } catch {
    /* Browsers with storage disabled keep the current session in memory. */
  }
}
const settings = preferences(read('settings') ?? defaults);
const stored = read('history');
let records = Array.isArray(stored)
  ? stored.filter((r) => r && Number.isFinite(r.wpm) && Number.isFinite(r.date)).slice(0, 100)
  : [];
const nextPassage = passageSource();
let session;
let moreWords;
let samples;
let ticker;
let noticeTimer;
let capsLock = false;
let sounded = 0;
let pool = [];
let lastFocus;
const now = () => performance.now();

function applySettings() {
  for (const key of ['animation', 'size', 'caret', 'smooth']) root.dataset[key] = settings[key];

  $('sound').setAttribute('aria-pressed', settings.sound);
  $('sound')
    .querySelector('use')
    .setAttribute('href', settings.sound ? '#i-sound' : '#i-mute');
  $('sound').title = settings.sound ? 'Mute typing sound' : 'Enable typing sound';
  if (!settings.sound) pool.forEach((sound) => sound.pause());
  save('settings', settings);
}

function play() {
  if (!settings.sound) return;
  if (!pool.length) pool = Array.from({ length: 4 }, () => new Audio('audios/split-2.mp3'));
  const sound = pool[sounded++ % pool.length];
  sound.volume = 0.3;
  sound.currentTime = 0;
  sound.play().catch(() => {});
}

function describe() {
  const option = settings[settings.mode];
  const label =
    settings.mode === 'time'
      ? option + 's'
      : settings.mode === 'words'
        ? option + ' words'
        : option + ' passage';
  return [
    label,
    settings.difficulty,
    settings.strict && 'strict',
    settings.mode !== 'passage' && settings.punctuation && 'punctuation',
    settings.mode !== 'passage' && settings.numbers && 'numbers',
  ]
    .filter(Boolean)
    .join(' \u00b7 ');
}

function syncToolbar() {
  document
    .querySelectorAll('[data-mode]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === settings.mode));
  $('lengths').replaceChildren(
    ...presets[settings.mode].map((value) => {
      const button = document.createElement('button');
      button.textContent = value + (settings.mode === 'time' ? 's' : '');
      button.setAttribute('aria-pressed', value === settings[settings.mode]);
      button.onclick = () => {
        settings[settings.mode] = value;
        reset();
      };
      return button;
    }),
  );
  $('length-label').textContent = { time: 'Duration', words: 'Word count', passage: 'Length' }[
    settings.mode
  ];
  document
    .querySelectorAll('[data-level]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.level === settings.difficulty));
}

function setState(state) {
  root.dataset.state = state;
  const done = state === 'finished';
  $('test').hidden = done;
  $('result').hidden = !done;
  $('refocus').hidden = true;
  document.querySelectorAll('.toolbar button').forEach((b) => (b.disabled = state === 'running'));
}

function focusTest(force = false) {
  if (session.state === 'finished' || $('panel').open) return;
  if (force || !matchMedia('(pointer: coarse)').matches) input.focus({ preventScroll: true });
}

function reset(reuse = false) {
  clearInterval(ticker);
  clearTimeout(noticeTimer);
  $('notice').textContent = '';
  applySettings();
  syncToolbar();
  moreWords = wordSource(settings);
  const targets = reuse
    ? session.targets
    : settings.mode === 'passage'
      ? nextPassage(settings)
      : moreWords(settings.mode === 'time' ? 90 : settings.words);
  session = new Session(settings, targets);
  samples = [{ time: 0, speed: 0 }];
  input.value = '';
  setState('ready');
  render(session);
  refresh(now());
  focusTest();
}

function refresh(time) {
  if (session.expire(time)) return finish(time);
  const timed = settings.mode === 'time';
  $('count').textContent = timed
    ? Math.ceil((session.duration - session.elapsed(time)) / 1000)
    : session.index;
  $('unit').textContent = timed ? 's' : '/' + session.targets.length;
  if (session.state !== 'running') {
    $('counter-label').textContent = timed ? 'Time left' : 'Words';
    $('speed').textContent = '0';
    $('accuracy').textContent = '100%';
    return;
  }
  const stats = session.stats(time);
  $('speed').textContent = stats.elapsed < 600 ? '-' : stats.wpm;
  $('accuracy').textContent = Math.round(stats.accuracy) + '%';
  if (stats.elapsed - samples.at(-1).time >= 1000)
    samples.push({ time: stats.elapsed, speed: stats.wpm });
}

function finish(time) {
  if (root.dataset.state === 'finished') return;
  clearInterval(ticker);
  const stats = session.stats(time);
  const label = describe();
  const best = Math.max(
    0,
    ...records.filter((r) => r.label === label && r.accuracy >= 80).map((r) => r.wpm),
  );
  $('best').textContent = stats.wpm > best && stats.accuracy >= 80 ? 'personal best' : '';
  if (stats.characters) {
    records.unshift({ date: Date.now(), label, wpm: stats.wpm, accuracy: stats.accuracy });
    records = records.slice(0, 100);
    save('history', records);
  }
  $('summary').textContent = label;
  $('final-wpm').textContent = stats.wpm;
  $('final-accuracy').textContent = stats.accuracy === null ? '–' : stats.accuracy + '%';
  $('elapsed').textContent = +(stats.elapsed / 1000).toFixed(2) + 's';
  $('raw').textContent = stats.raw;
  $('mistakes').textContent = stats.mistakes;
  $('chars').textContent = stats.correct + ' / ' + stats.characters;
  samples.push({ time: stats.elapsed, speed: stats.wpm });
  plot(samples);
  setState('finished');
  input.blur();

}

function notify(message) {
  clearTimeout(noticeTimer);
  $('notice').textContent = message;
  noticeTimer = setTimeout(() => ($('notice').textContent = capsLock ? 'Caps Lock' : ''), 1500);
}

function type(key) {
  if ($('panel').open || session.state === 'finished') return;
  const time = now();
  const previous = session.index;
  const changed = key === 'Backspace' ? session.backspace(time) : session.input(key, time);
  if (session.expire(time)) return finish(time);
  if (session.state === 'running' && root.dataset.state !== 'running') {
    setState('running');
    ticker = setInterval(() => refresh(now()), 100);
  }
  if (changed) {
    if (settings.mode === 'time' && session.targets.length - session.index < 35)
      session.targets.push(...moreWords(60));
    update(previous);
    play();
  } else if (settings.strict && key !== 'Backspace' && session.state === 'running') {
    notify('Strict typing \u00b7 match the highlighted text');
  }
  refresh(time);
}

// Keep the native field available to software keyboards, including after a space.
function clearInput() {
  input.value = session.index || session.word ? ' ' : '';
  input.setSelectionRange(input.value.length, input.value.length);
}
input.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
  if (capsLock !== event.getModifierState('CapsLock')) {
    capsLock = event.getModifierState('CapsLock');
    $('notice').textContent = capsLock ? 'Caps Lock' : '';
  }
  if (event.key === 'Backspace') {
    event.preventDefault();
    type('Backspace');
    clearInput();
  } else if (event.key === 'Enter') event.preventDefault();
});
input.addEventListener('beforeinput', (event) => {
  if (event.inputType === 'deleteContentBackward' && event.cancelable) {
    event.preventDefault();
    type('Backspace');
    clearInput();
  } else if (/Paste|Drop|Replacement|history/i.test(event.inputType)) event.preventDefault();
});
input.addEventListener('input', (event) => {
  if (event.isComposing) return;
  if (event.inputType === 'deleteContentBackward') type('Backspace');
  else if (event.inputType === 'insertText' && event.data?.length === 1) type(event.data);
  clearInput();
});
input.addEventListener('compositionend', (event) => {
  if (event.data?.length === 1) type(event.data);
  clearInput();
});
for (const action of ['paste', 'drop'])
  input.addEventListener(action, (event) => event.preventDefault());
$('track').addEventListener('click', () => focusTest(true));
input.onfocus = () => {
  $('refocus').hidden = true;
  clearInput();
};
input.onblur = () => {
  $('refocus').hidden = session.state !== 'running' || $('panel').open;
};
document.addEventListener('visibilitychange', () => refresh(now()));

document.addEventListener('keydown', (event) => {
  if ($('panel').open || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    openPanel('settings');
  } else if (
    event.target === document.body &&
    /^[!-~]$/.test(event.key) &&
    session.state !== 'finished'
  ) {
    event.preventDefault();
    focusTest(true);
    type(event.key);
    clearInput();
  }
});
$('modes').onclick = (event) => {
  const mode = event.target.closest('button')?.dataset.mode;
  if (mode) {
    settings.mode = mode;
    reset();
  }
};
$('levels').onclick = (event) => {
  if (event.target.dataset.level) {
    settings.difficulty = event.target.dataset.level;
    reset();
  }
};
for (const id of ['home', 'restart', 'next']) $(id).onclick = () => reset();
$('retry').onclick = () => reset(true);
$('sound').onclick = () => {
  settings.sound = !settings.sound;
  applySettings();
  if (settings.sound) play();
  focusTest();
};

function historyRows() {
  const rows = $('history-rows');
  rows.replaceChildren();
  if (!records.length) {
    rows.textContent = 'Complete a test to see your results here.';
    return;
  }
  for (const record of records) {
    const row = document.createElement('div');
    row.className = 'record';
    const details = document.createElement('div');
    details.textContent = record.label;
    const date = document.createElement('small');
    date.textContent = new Date(record.date).toLocaleString();
    details.append(date);
    const speed = document.createElement('strong');
    speed.textContent = record.wpm + ' wpm \u00b7 ' + record.accuracy + '%';
    row.append(details, speed);
    rows.append(row);
  }
}

const controls = {
  size: 'size',
  caret: 'caret-style',
  smooth: 'smooth',
  animation: 'animation',
  sound: 'audio',
  strict: 'strict',
  punctuation: 'punctuation',
  numbers: 'numbers',
};
const titles = { settings: 'Settings', history: 'Test history', about: 'About JunkieTypes' };
let newText = false;

function openPanel(name) {
  lastFocus = document.activeElement;

  for (const key of Object.keys(titles)) $(key + '-panel').hidden = key !== name;
  $('panel-title').textContent = titles[name];
  if (name === 'history') historyRows();
  if (name === 'settings') {
    for (const [key, id] of Object.entries(controls)) {
      const el = $(id);
      if (el.type === 'checkbox') el.checked = settings[key];
      else el.value = settings[key];
      el.disabled =
        (session.state === 'running' && ['strict', 'numbers', 'punctuation'].includes(key)) ||
        (settings.mode === 'passage' && ['numbers', 'punctuation'].includes(key));
    }
    $('settings-note').textContent =
      session.state === 'running'
        ? 'Your timer continues while settings are open.'
        : settings.mode === 'passage'
          ? 'Passages use their original punctuation and numbers.'
          : 'Strict typing blocks incorrect keys and counts them as mistakes.';
  }
  $('panel').showModal();
}
for (const key of Object.keys(titles)) $(key).onclick = () => openPanel(key);
for (const [key, id] of Object.entries(controls)) {
  $(id).onchange = (event) => {
    const el = event.target;
    settings[key] = el.type === 'checkbox' ? el.checked : el.value;
    if (['numbers', 'punctuation', 'strict'].includes(key)) newText = true;
    applySettings();
  };
}
$('close').onclick = () => $('panel').close();
$('panel').onclick = (event) => {
  const { left, right, top, bottom } = $('panel').getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)
    $('panel').close();
};
$('panel').onclose = () => {
  if (newText) {
    reset();
    newText = false;
  } else if (session.state === 'finished') $('next').focus({ preventScroll: true });
  else focusTest(lastFocus === input);
};
reset();
