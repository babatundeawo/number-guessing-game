// Pure game rules. No DOM access here, so tests/game.test.mjs can run it in Node.

export const LEVELS = {
  easy: { label: 'Easy', max: 50, tries: 8 },
  classic: { label: 'Classic', max: 100, tries: 7 },
  hard: { label: 'Hard', max: 500, tries: 9 },
  expert: { label: 'Expert', max: 1000, tries: 10 },
};

export const DAILY_LEVEL = 'classic';

/** Unbiased random whole number from 1 to max. */
export function randomNumber(max, source = globalThis.crypto) {
  const limit = Math.floor(0x100000000 / max) * max;
  const buffer = new Uint32Array(1);
  do source.getRandomValues(buffer);
  while (buffer[0] >= limit);
  return (buffer[0] % max) + 1;
}

/** Calendar day in the player's own time zone, as YYYY-MM-DD. */
export function dateKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The same date always gives the same number, on every device. */
export function dailyNumber(key, max = LEVELS[DAILY_LEVEL].max) {
  let hash = 0x811c9dc5;
  for (const char of `closing-in:${key}`) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
  }
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return (((hash ^ (hash >>> 16)) >>> 0) % max) + 1;
}

export function createRound(level, secret) {
  const { max } = LEVELS[level];
  return { level, secret, guesses: [], low: 1, high: max, status: 'playing', startedAt: 0, ms: 0 };
}

export function warmth(distance, max) {
  const ratio = distance / max;
  if (distance <= 2 || ratio <= 0.02) return 'Burning';
  if (ratio <= 0.07) return 'Hot';
  if (ratio <= 0.15) return 'Warm';
  if (ratio <= 0.3) return 'Cool';
  return 'Cold';
}

/**
 * Returns { error } when the guess cannot be used (it costs no try),
 * otherwise { round, result } where result is 'high', 'low' or 'hit'.
 */
export function applyGuess(round, value, now = Date.now()) {
  if (round.status !== 'playing') return { error: 'This round is over.' };
  const { max, tries } = LEVELS[round.level];
  if (!Number.isInteger(value) || value < 1 || value > max) {
    return { error: `Enter a whole number from 1 to ${max}.` };
  }
  if (value < round.low || value > round.high) {
    return { error: `You already know it is between ${round.low} and ${round.high}.` };
  }

  const result = value === round.secret ? 'hit' : value > round.secret ? 'high' : 'low';
  const next = { ...round, guesses: [...round.guesses, value] };
  next.startedAt = round.startedAt || now;

  if (result === 'high') next.high = value - 1;
  if (result === 'low') next.low = value + 1;
  if (result === 'hit') {
    next.low = next.high = value;
    next.status = 'won';
  } else if (next.guesses.length >= tries) {
    next.status = 'lost';
  }
  if (next.status !== 'playing') next.ms = now - next.startedAt;

  return { round: next, result };
}

export function emptyStats() {
  return {
    played: 0,
    won: 0,
    streak: 0,
    bestStreak: 0,
    best: {},
    daily: { streak: 0, lastWin: '' },
  };
}

function previousDay(key) {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d - 1));
}

/** Adds one finished round to the totals. `day` is set for daily rounds only. */
export function recordResult(stats, round, day = '') {
  const next = { ...stats, best: { ...stats.best }, daily: { ...stats.daily } };
  next.played += 1;
  if (round.status === 'won') {
    next.won += 1;
    next.streak += 1;
    next.bestStreak = Math.max(next.bestStreak, next.streak);
    const count = round.guesses.length;
    next.best[round.level] = Math.min(next.best[round.level] ?? count, count);
    if (day) {
      next.daily.streak = next.daily.lastWin === previousDay(day) ? next.daily.streak + 1 : 1;
      next.daily.lastWin = day;
    }
  } else {
    next.streak = 0;
    if (day) next.daily.streak = 0;
  }
  return next;
}

/** A daily streak only counts while the last win was today or yesterday. */
export function liveDailyStreak(stats, today) {
  const { lastWin, streak } = stats.daily;
  return lastWin === today || lastWin === previousDay(today) ? streak : 0;
}

/** Spoiler-free summary: arrows only, never the number. */
export function shareText(round, day = '') {
  const { max, tries, label } = LEVELS[round.level];
  const marks = round.guesses
    .map((g) => (g === round.secret ? '🎯' : g > round.secret ? '⬇️' : '⬆️'))
    .join('');
  const score = round.status === 'won' ? `${round.guesses.length}/${tries}` : `X/${tries}`;
  const title = day ? `Closing In · Daily ${day}` : `Closing In · ${label} (1–${max})`;
  return `${title}\n${score} ${marks}`.trim();
}
