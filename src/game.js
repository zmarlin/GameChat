const DIFFICULTIES = {
  easy: { maxNumber: 50, maxGuesses: 10, label: 'Easy (1-50, 10 guesses)' },
  medium: { maxNumber: 100, maxGuesses: 7, label: 'Medium (1-100, 7 guesses)' },
  hard: { maxNumber: 500, maxGuesses: 9, label: 'Hard (1-500, 9 guesses)' }
};

class Game {
  constructor(difficulty = 'medium') {
    this.reset(difficulty);
  }

  reset(difficulty = this.difficulty || 'medium') {
    this.difficulty = DIFFICULTIES[difficulty] ? difficulty : 'medium';
    const config = DIFFICULTIES[this.difficulty];
    this.maxNumber = config.maxNumber;
    this.maxGuesses = config.maxGuesses;
    this.number = Math.floor(Math.random() * this.maxNumber) + 1;
    this.guesses = [];
    this.isOver = false;
  }

  play() {
    return `Guess a number between 1 and ${this.maxNumber}. You have ${this.maxGuesses} attempts!`;
  }

  getRemainingGuesses() {
    return this.maxGuesses - this.guesses.length;
  }

  checkGuess(guess) {
    if (this.isOver) {
      return 'The game is over. Click "New Game" to play again!';
    }

    const num = Number(guess);
    if (!Number.isInteger(num) || num < 1 || num > this.maxNumber) {
      return `Please enter a valid whole number between 1 and ${this.maxNumber}.`;
    }

    if (this.guesses.includes(num)) {
      return `You already guessed ${num}! Try a different number.`;
    }

    this.guesses.push(num);
    const remaining = this.getRemainingGuesses();

    if (num === this.number) {
      this.isOver = true;
      return `Congratulations! You guessed ${this.number} in ${this.guesses.length} ${this.guesses.length === 1 ? 'try' : 'tries'}!`;
    }

    if (remaining <= 0) {
      this.isOver = true;
      return `Out of guesses! The secret number was ${this.number}.`;
    }

    const hint = num < this.number ? 'Too low!' : 'Too high!';
    return `${hint} (${remaining} ${remaining === 1 ? 'guess' : 'guesses'} left)`;
  }
}

export { DIFFICULTIES };
export default Game;
