import test from 'node:test';
import assert from 'node:assert/strict';
import Game, { DIFFICULTIES } from '../src/game.js';

test('difficulty settings define expected ranges and attempts', () => {
  assert.deepEqual(DIFFICULTIES.easy, { maxNumber: 50, maxGuesses: 10, label: 'Easy (1-50, 10 guesses)' });
  assert.equal(DIFFICULTIES.medium.maxNumber, 100);
  assert.equal(DIFFICULTIES.hard.maxGuesses, 9);
});

test('game starts with a valid secret number', () => {
  const game = new Game('hard');
  assert.ok(game.number >= 1 && game.number <= 500);
  assert.equal(game.getRemainingGuesses(), 9);
});

test('invalid and duplicate guesses do not consume attempts', () => {
  const game = new Game('easy');
  assert.match(game.checkGuess(0), /valid whole number/);
  assert.match(game.checkGuess(1.5), /valid whole number/);
  const wrongGuess = game.number === 1 ? 2 : 1;
  game.checkGuess(wrongGuess);
  const remaining = game.getRemainingGuesses();
  assert.match(game.checkGuess(wrongGuess), /already guessed/);
  assert.equal(game.getRemainingGuesses(), remaining);
});

test('correct guess wins and ends game', () => {
  const game = new Game('medium');
  const response = game.checkGuess(game.number);
  assert.match(response, /Congratulations/);
  assert.equal(game.isOver, true);
  assert.match(game.checkGuess(1), /game is over/i);
});

test('using all allowed guesses ends game', () => {
  const game = new Game('easy');
  const wrongGuesses = Array.from({ length: game.maxNumber }, (_, i) => i + 1)
    .filter((guess) => guess !== game.number)
    .slice(0, game.maxGuesses);
  for (const guess of wrongGuesses) game.checkGuess(guess);
  assert.equal(game.isOver, true);
  assert.equal(game.getRemainingGuesses(), 0);
});

test('reset applies difficulty and clears previous guesses', () => {
  const game = new Game('easy');
  game.checkGuess(game.number === 1 ? 2 : 1);
  game.reset('hard');
  assert.equal(game.difficulty, 'hard');
  assert.equal(game.maxNumber, 500);
  assert.deepEqual(game.guesses, []);
  assert.equal(game.isOver, false);
});

test('unknown difficulty safely defaults to medium', () => {
  const game = new Game('impossible');
  assert.equal(game.difficulty, 'medium');
});
