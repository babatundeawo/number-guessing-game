import {
  LEVELS, DAILY_LEVEL, randomNumber, dateKey, dailyNumber, createRound, warmth,
  applyGuess, emptyStats, recordResult, liveDailyStreak, shareText,
} from './game.js';
import { initPwa } from './pwa.js';
import { load, save } from './store.js';

const $ = (id) => document.getElementById(id);
const ui = {
  low: $('low'), high: $('high'), bounds: $('bounds'), band: $('band'), marks: $('marks'),
  scaleMax: $('scale-max'), stageLabel: $('stage-label'), pips: $('pips'), triesText: $('tries-text'),
  message: $('message'), form: $('form'), input: $('guess'), keys: $('keys'), giveUp: $('give-up'),
  result: $('result'), resultTitle: $('result-title'), secret: $('secret'), detail: $('result-detail'),
  again: $('again'), share: $('share'), history: $('history'), historyEmpty: $('history-empty'),
  levels: $('levels'), dailyNote: $('daily-note'), note: $('note'),
};

/* ---------- Saved state (kept only on this device) ---------- */
const isCount = (n) => Number.isInteger(n) && n >= 0;
const validRound = (r) =>
  r && LEVELS[r.level] && Array.isArray(r.guesses) && r.guesses.every(Number.isInteger) &&
  Number.isInteger(r.secret) && r.secret >= 1 && r.secret <= LEVELS[r.level].max &&
  Number.isInteger(r.low) && Number.isInteger(r.high) && ['playing', 'won', 'lost'].includes(r.status);

const settings = { mode: 'free', level: 'classic', sound: true, haptics: true, ...load('settings', {}) };
if (!LEVELS[settings.level]) settings.level = 'classic';

let stats = { ...emptyStats(), ...load('stats', {}) };
if (!isCount(stats.played) || !stats.daily || !stats.best) stats = emptyStats();

const rounds = load('rounds', {}) || {};
let daily = load('daily', null);
let giveUpArmed = 0;

// Home-screen shortcuts open ?mode=daily or ?mode=free.
const wanted = new URLSearchParams(location.search).get('mode');
if (wanted === 'daily' || wanted === 'free') settings.mode = wanted;

const isDaily = () => settings.mode === 'daily';

function current() {
  if (isDaily()) {
    const today = dateKey();
    if (!daily || daily.date !== today || !validRound(daily.round)) {
      daily = { date: today, round: createRound(DAILY_LEVEL, dailyNumber(today)) };
      save('daily', daily);
    }
    return daily.round;
  }
  const level = settings.level;
  if (!validRound(rounds[level])) {
    rounds[level] = createRound(level, randomNumber(LEVELS[level].max));
    save('rounds', rounds);
  }
  return rounds[level];
}

function store(round) {
  if (isDaily()) {
    daily.round = round;
    save('daily', daily);
  } else {
    rounds[round.level] = round;
    save('rounds', rounds);
  }
}

/* ---------- Sound and vibration ---------- */
let audio;
function feedback(kind) {
  if (settings.haptics && navigator.vibrate) {
    navigator.vibrate({ hit: [30, 40, 90], lost: [120], warn: [20, 40, 20] }[kind] ?? 15);
  }
  if (!settings.sound) return;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  audio ??= new Context();
  if (audio.state === 'suspended') audio.resume();
  const notes = { high: [520, 390], low: [390, 520], hit: [523, 659, 784, 1047], lost: [300, 220], warn: [200] }[kind];
  notes.forEach((frequency, index) => {
    const start = audio.currentTime + index * 0.09;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.12, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.15);
  });
}

/* ---------- Drawing ---------- */
const element = (tag, text = '') => {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
};

function describe(round, guess) {
  if (guess === round.secret) return { tone: 'hit', text: 'Correct', heat: '' };
  const tone = guess > round.secret ? 'high' : 'low';
  return {
    tone,
    text: tone === 'high' ? 'Too high ↓' : 'Too low ↑',
    heat: warmth(Math.abs(guess - round.secret), LEVELS[round.level].max),
  };
}

function say(text, tone = '') {
  ui.message.textContent = text;
  ui.message.dataset.tone = tone;
}

function setNumber(node, value) {
  const text = String(value);
  if (node.textContent === text) return;
  node.textContent = text;
  node.classList.remove('bump');
  void node.offsetWidth; // restart the animation
  node.classList.add('bump');
}

function render() {
  const round = current();
  const { max, tries } = LEVELS[round.level];
  const over = round.status !== 'playing';
  const left = tries - round.guesses.length;
  const solved = round.status === 'won' || (over && round.status === 'lost');

  setNumber(ui.low, solved ? round.secret : round.low);
  setNumber(ui.high, round.high);
  ui.bounds.classList.toggle('solved', solved);
  ui.stageLabel.textContent = solved ? 'The number was' : 'The number is between';
  ui.scaleMax.textContent = max;

  const size = solved ? 1 : round.high - round.low + 1;
  const start = solved ? round.secret : round.low;
  const width = Math.max(size / max, 0.012);
  const offset = Math.min((start - 1) / max, 1 - width);
  ui.band.style.transform = `translateX(${offset * 100}%) scaleX(${width})`;
  ui.bounds.style.setProperty('--squeeze', String(size / max));
  while (ui.marks.children.length > round.guesses.length) ui.marks.lastChild.remove();
  round.guesses.slice(ui.marks.children.length).forEach((guess) => {
    const mark = element('span');
    mark.style.left = `${((guess - 0.5) / max) * 100}%`;
    ui.marks.append(mark);
  });

  ui.pips.replaceChildren(...Array.from({ length: tries }, (_, i) => {
    const pip = element('li');
    if (i < round.guesses.length) pip.className = 'used';
    return pip;
  }));
  ui.triesText.textContent = over
    ? `${round.guesses.length} of ${tries} tries used`
    : `${left} ${left === 1 ? 'try' : 'tries'} left`;

  ui.history.replaceChildren(...round.guesses.map((guess) => {
    const info = describe(round, guess);
    const item = element('li');
    item.dataset.tone = info.tone;
    item.append(element('b', guess), element('span', info.text), element('em', info.heat));
    return item;
  }).reverse());
  ui.historyEmpty.hidden = round.guesses.length > 0;

  ui.form.hidden = over;
  ui.result.hidden = !over;
  ui.giveUp.hidden = over || round.guesses.length === 0;
  ui.input.setAttribute('aria-describedby', 'message');

  document.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === settings.mode)));
  document.querySelectorAll('[data-level]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.level === settings.level)));
  ui.levels.hidden = isDaily();
  ui.dailyNote.hidden = !isDaily();
  if (isDaily()) {
    const day = new Date(`${daily.date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    ui.dailyNote.textContent = `${day} · 1–100 · the same number for everyone`;
  }

  if (over) {
    const won = round.status === 'won';
    const count = round.guesses.length;
    ui.resultTitle.textContent = won ? (count === 1 ? 'First try!' : `Got it in ${count}`) : 'Not this time';
    ui.secret.textContent = round.secret;
    const seconds = Math.max(1, Math.round(round.ms / 1000));
    const time = round.ms ? ` Time: ${seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`}.` : '';
    const next = isDaily() ? ' A new daily number arrives at midnight.' : '';
    ui.detail.textContent = `${won ? 'Nicely closed in.' : 'Halving the range every time always gets there.'}${time}${next}`;
    ui.again.textContent = isDaily() ? 'Play free rounds' : 'Play again';
  }
}

function opening() {
  const round = current();
  if (round.status === 'won') say('You found it.', 'hit');
  else if (round.status === 'lost') say(`It was ${round.secret}.`, 'warn');
  else if (round.guesses.length) {
    const last = round.guesses.at(-1);
    const info = describe(round, last);
    say(`${last} was ${info.text.toLowerCase()} ${info.heat}.`, info.tone);
  } else say('Pick a number to begin.');
}

function refresh() {
  ui.input.value = '';
  ui.input.removeAttribute('aria-invalid');
  ui.marks.replaceChildren();
  disarm();
  render();
  opening();
}

/* ---------- Actions ---------- */
function finish(round) {
  stats = recordResult(stats, round, isDaily() ? daily.date : '');
  save('stats', stats);
  document.dispatchEvent(new CustomEvent('round-finished'));
}

function submit() {
  const raw = ui.input.value.trim();
  const outcome = applyGuess(current(), raw === '' ? NaN : Number(raw));
  disarm();

  if (outcome.error) {
    ui.input.removeAttribute('aria-invalid');
    void ui.input.offsetWidth;
    ui.input.setAttribute('aria-invalid', 'true');
    say(outcome.error, 'warn');
    ui.input.value = '';
    feedback('warn');
    return;
  }

  const { round, result } = outcome;
  const guess = round.guesses.at(-1);
  store(round);
  ui.input.value = '';
  ui.input.removeAttribute('aria-invalid');
  if (round.status !== 'playing') finish(round);
  render();

  if (round.status === 'won') {
    say(`Yes! It is ${round.secret}.`, 'hit');
    feedback('hit');
  } else if (round.status === 'lost') {
    say(`Out of tries. It was ${round.secret}.`, 'warn');
    feedback('lost');
  } else {
    const heat = warmth(Math.abs(guess - round.secret), LEVELS[round.level].max);
    say(`${guess} is too ${result}. ${heat}.`, result);
    feedback(result);
  }
  if (round.status !== 'playing') {
    ui.resultTitle.focus({ preventScroll: true });
    ui.result.scrollIntoView({ block: 'nearest' });
  }
}

function newRound() {
  if (isDaily()) {
    settings.mode = 'free';
    save('settings', settings);
  } else if (current().status !== 'playing') {
    delete rounds[settings.level];
  }
  refresh();
}

function press(key) {
  ui.input.removeAttribute('aria-invalid');
  if (key === 'back') ui.input.value = ui.input.value.slice(0, -1);
  else if (ui.input.value.length < String(LEVELS[current().level].max).length) {
    ui.input.value = String(Number(ui.input.value + key) || '');
  }
}

function disarm() {
  clearTimeout(giveUpArmed);
  giveUpArmed = 0;
  ui.giveUp.textContent = 'Give up this round';
}

ui.giveUp.addEventListener('click', () => {
  if (!giveUpArmed) {
    ui.giveUp.textContent = 'Tap again to reveal the number';
    giveUpArmed = setTimeout(disarm, 4000);
    return;
  }
  const round = { ...current(), status: 'lost', ms: 0 };
  store(round);
  finish(round);
  disarm();
  render();
  say(`It was ${round.secret}.`, 'warn');
  ui.resultTitle.focus();
});

ui.form.addEventListener('submit', (event) => {
  event.preventDefault();
  submit();
});
ui.keys.addEventListener('click', (event) => {
  const button = event.target.closest('[data-key]');
  if (button) press(button.dataset.key);
});
ui.input.addEventListener('input', () => {
  ui.input.value = ui.input.value.replace(/\D/g, '').slice(0, 4);
  ui.input.removeAttribute('aria-invalid');
});

// On touch screens the on-page keypad is used, so keep the phone keyboard closed.
const touch = matchMedia('(pointer: coarse)');
const setKeyboard = () => ui.input.setAttribute('inputmode', touch.matches ? 'none' : 'numeric');
touch.addEventListener('change', setKeyboard);
setKeyboard();

document.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
  const over = !ui.result.hidden;
  if (over && event.key.toLowerCase() === 'n') {
    event.preventDefault();
    newRound();
  } else if (!over && event.target !== ui.input) {
    if (/^\d$/.test(event.key)) press(event.key);
    else if (event.key === 'Backspace') press('back');
    else if (event.key === 'Enter' && !event.target.closest('button, a')) submit();
  }
});

document.querySelectorAll('[data-mode]').forEach((button) => button.addEventListener('click', () => {
  settings.mode = button.dataset.mode;
  save('settings', settings);
  refresh();
}));
document.querySelectorAll('[data-level]').forEach((button) => button.addEventListener('click', () => {
  settings.level = button.dataset.level;
  save('settings', settings);
  refresh();
}));
ui.again.addEventListener('click', newRound);

let noteTimer;
function note(text) {
  ui.note.textContent = text;
  ui.note.hidden = false;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => { ui.note.hidden = true; }, 3500);
}

ui.share.addEventListener('click', async () => {
  const text = shareText(current(), isDaily() ? daily.date : '');
  const url = new URL(isDaily() ? '?mode=daily' : './', location.href).href;
  try {
    if (navigator.share) await navigator.share({ text, url });
    else {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      note('Result copied. Paste it anywhere.');
    }
  } catch (error) {
    if (error.name !== 'AbortError') note('Sharing is not available in this browser.');
  }
});

/* ---------- Dialogs ---------- */
function showStats() {
  $('s-played').textContent = stats.played;
  $('s-rate').textContent = `${stats.played ? Math.round((stats.won / stats.played) * 100) : 0}%`;
  $('s-streak').textContent = stats.streak;
  $('s-best-streak').textContent = stats.bestStreak;
  $('s-daily').textContent = liveDailyStreak(stats, dateKey());
  $('records').replaceChildren(...Object.entries(LEVELS).flatMap(([key, level]) =>
    [element('dt', `${level.label} (1–${level.max})`), element('dd', stats.best[key] ?? '–')]));
}

document.querySelectorAll('[data-open]').forEach((button) => button.addEventListener('click', () => {
  if (button.dataset.open === 'stats') showStats();
  $(button.dataset.open).showModal();
}));
document.querySelectorAll('dialog').forEach((dialog) => dialog.addEventListener('click', (event) => {
  if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
}));

const reset = $('reset');
reset.addEventListener('click', () => {
  if (reset.dataset.armed) {
    stats = emptyStats();
    save('stats', stats);
    showStats();
    delete reset.dataset.armed;
    reset.textContent = 'Reset statistics';
  } else {
    reset.dataset.armed = 'yes';
    reset.textContent = 'Tap again to erase your statistics';
  }
});
$('stats').addEventListener('close', () => {
  delete reset.dataset.armed;
  reset.textContent = 'Reset statistics';
});

const theme = window.closingInTheme;
document.querySelectorAll('input[name="theme"]').forEach((radio) => {
  radio.checked = radio.value === theme.choice;
  radio.addEventListener('change', () => {
    theme.apply(radio.value);
    save('theme', radio.value, true);
  });
});
for (const key of ['sound', 'haptics']) {
  const box = $(key);
  box.checked = settings[key];
  box.addEventListener('change', () => {
    settings[key] = box.checked;
    save('settings', settings);
  });
}

// A new day may begin while the app is still open.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && isDaily() && daily?.date !== dateKey()) refresh();
});
window.addEventListener('offline', () => note('You are offline. The game still works.'));

refresh();
initPwa(note);
