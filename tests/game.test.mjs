import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/js/game.js';

test('every level can always be won with halving', () => {
  for (const [level, { max, tries }] of Object.entries(g.LEVELS)) {
    for (let secret = 1; secret <= max; secret += 1) {
      let round = g.createRound(level, secret);
      while (round.status === 'playing') {
        round = g.applyGuess(round, Math.floor((round.low + round.high) / 2)).round;
      }
      assert.equal(round.status, 'won', `${level} ${secret}`);
      assert.ok(round.guesses.length <= tries);
    }
  }
});

test('bad and already-ruled-out guesses cost nothing', () => {
  let round = g.createRound('classic', 40);
  for (const bad of [0, 101, 2.5, NaN]) assert.ok(g.applyGuess(round, bad).error);
  round = g.applyGuess(round, 60).round;
  assert.ok(g.applyGuess(round, 80).error);
  assert.equal(round.guesses.length, 1);
});

test('running out of tries loses', () => {
  let round = g.createRound('classic', 100);
  for (let n = 1; n <= 7; n += 1) round = g.applyGuess(round, n).round;
  assert.equal(round.status, 'lost');
  assert.ok(g.applyGuess(round, 100).error);
});

test('random and daily numbers stay in range', () => {
  for (let i = 0; i < 5000; i += 1) {
    const n = g.randomNumber(50);
    assert.ok(n >= 1 && n <= 50);
  }
  assert.equal(g.dailyNumber('2026-12-07'), g.dailyNumber('2026-12-07'));
  const seen = new Set();
  for (let d = 1; d <= 28; d += 1) {
    const n = g.dailyNumber(`2027-02-${String(d).padStart(2, '0')}`);
    assert.ok(n >= 1 && n <= 100);
    seen.add(n);
  }
  assert.ok(seen.size > 15);
});

test('daily streak follows calendar days', () => {
  const won = { ...g.createRound('classic', 1), status: 'won', guesses: [1] };
  let stats = g.recordResult(g.emptyStats(), won, '2026-12-31');
  stats = g.recordResult(stats, won, '2027-01-01');
  assert.equal(stats.daily.streak, 2);
  assert.equal(g.liveDailyStreak(stats, '2027-01-02'), 2);
  assert.equal(g.liveDailyStreak(stats, '2027-01-03'), 0);
  assert.equal(g.recordResult(stats, won, '2027-01-05').daily.streak, 1);
});

test('shared result never contains the number', () => {
  let round = g.createRound('classic', 73);
  round = g.applyGuess(round, 50).round;
  round = g.applyGuess(round, 73).round;
  assert.equal(g.shareText(round), 'Closing In · Classic (1–100)\n2/7 ⬆️🎯');
});
