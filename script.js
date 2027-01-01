import Game from './src/game.js';

const game = new Game('medium');
const chatContainer = document.getElementById('chat-container');
const chatForm = document.getElementById('chat-form');
const guessInput = document.getElementById('guess-input');
const resetBtn = document.getElementById('reset-btn');
const difficultySelect = document.getElementById('difficulty-select');
const guessHistoryEl = document.getElementById('guess-history');

function renderChatMessage(message, sender = 'bot') {
  const chatMessage = document.createElement('div');
  chatMessage.className = `message ${sender}`;
  chatMessage.textContent = message;
  chatContainer.appendChild(chatMessage);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function updateHistory() {
  guessHistoryEl.textContent = game.guesses.length > 0 ? game.guesses.join(', ') : 'None yet';
}

function startGame() {
  chatContainer.innerHTML = '';
  game.reset(difficultySelect.value);
  guessInput.max = game.maxNumber;
  guessInput.placeholder = `Enter 1-${game.maxNumber}...`;
  guessInput.disabled = false;
  guessInput.value = '';
  updateHistory();
  renderChatMessage(game.play(), 'bot');
  guessInput.focus();
}

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (game.isOver) return;

  const guess = guessInput.value.trim();
  if (!guess) return;

  renderChatMessage(`You guessed: ${guess}`, 'user');
  const result = game.checkGuess(guess);
  renderChatMessage(result, 'bot');
  updateHistory();

  guessInput.value = '';
  if (game.isOver) {
    guessInput.disabled = true;
  }
});

difficultySelect.addEventListener('change', startGame);
resetBtn.addEventListener('click', startGame);

startGame();
