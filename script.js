import Game from './src/game.js';
import { ZODIAC_SIGNS, fetchDailyHoroscope } from './src/astrology.js';

const game = new Game('medium');
const chatContainer = document.getElementById('chat-container');
const chatForm = document.getElementById('chat-form');
const guessInput = document.getElementById('guess-input');
const resetBtn = document.getElementById('reset-btn');
const difficultySelect = document.getElementById('difficulty-select');
const guessHistoryEl = document.getElementById('guess-history');

const signSelect = document.getElementById('sign-select');
const astroDateEl = document.getElementById('astro-date');
const astroMetaEl = document.getElementById('astro-meta');
const astroReadingEl = document.getElementById('astro-reading');
const astroSourceEl = document.getElementById('astro-source');
const refreshAstroBtn = document.getElementById('refresh-astro-btn');
const luckyBtn = document.getElementById('lucky-guess-btn');
const readAstroBtn = document.getElementById('read-astro-btn');
const themeToggle = document.getElementById('theme-toggle');
const installBtn = document.getElementById('install-btn');

let activeLuckyNum = null;
let loadedDateKey = new Date().toDateString();
let deferredInstallPrompt = null;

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

function stopReadingAstrology() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  if (readAstroBtn) {
    readAstroBtn.textContent = 'Read to Me';
  }
}

async function loadHoroscope(isRefresh = false) {
  stopReadingAstrology();
  const signId = signSelect.value;
  loadedDateKey = new Date().toDateString();
  localStorage.setItem('gamechat_zodiac_sign', signId);

  const signInfo = ZODIAC_SIGNS.find((s) => s.id === signId);
  astroMetaEl.textContent = signInfo ? `${signInfo.name} | Element: ${signInfo.element}` : '';
  astroReadingEl.textContent = 'Reading the stars for today...';
  astroSourceEl.textContent = '';

  try {
    const data = await fetchDailyHoroscope(signId, isRefresh);
    activeLuckyNum = data.luckyNumber || null;
    astroDateEl.textContent = data.date;
    astroReadingEl.textContent = data.reading;

    astroSourceEl.innerHTML = '';
    if (data.sourceUrl) {
      const link = document.createElement('a');
      link.href = data.sourceUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = data.source;
      link.style.color = 'inherit';
      astroSourceEl.appendChild(link);
    } else {
      astroSourceEl.textContent = `Source: ${data.source}`;
    }
  } catch (err) {
    astroReadingEl.textContent = `Unable to load reading: ${err.message || err}`;
  }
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
signSelect.addEventListener('change', () => loadHoroscope(false));
refreshAstroBtn.addEventListener('click', () => loadHoroscope(true));

if (luckyBtn) {
  luckyBtn.addEventListener('click', () => {
    if (!activeLuckyNum) return;
    if (game.isOver) startGame();
    if (activeLuckyNum > game.maxNumber) {
      difficultySelect.value = 'medium';
      startGame();
    }
    guessInput.value = activeLuckyNum;
    chatForm.dispatchEvent(new Event('submit'));
  });
}

if (readAstroBtn) {
  readAstroBtn.addEventListener('click', () => {
    if (!('speechSynthesis' in window)) {
      alert('Sorry, your browser does not support text-to-speech.');
      return;
    }
    if (window.speechSynthesis.speaking) {
      stopReadingAstrology();
      return;
    }
    const readingText = astroReadingEl.textContent.trim();
    if (!readingText) return;
    const signLabel = signSelect.options[signSelect.selectedIndex]?.text.split(' (')[0] || '';
    const utterance = new SpeechSynthesisUtterance(`${signLabel} horoscope for ${astroDateEl.textContent}. ${readingText}`);
    utterance.onend = () => { readAstroBtn.textContent = 'Read to Me'; };
    utterance.onerror = () => { readAstroBtn.textContent = 'Read to Me'; };
    readAstroBtn.textContent = 'Stop';
    window.speechSynthesis.speak(utterance);
  });
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.body.classList.toggle('dark-mode', isDark);
  if (themeToggle) themeToggle.textContent = isDark ? 'Light' : 'Dark';
}

const savedTheme = localStorage.getItem('gamechat_theme') ||
  (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
applyTheme(savedTheme);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const nextTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
    localStorage.setItem('gamechat_theme', nextTheme);
    applyTheme(nextTheme);
  });
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

if (installBtn) {
  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      alert('To install: click the Install icon on the right side of your browser address bar (or Menu -> Apps -> Install GameChat).');
      return;
    }
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
  });
}

setInterval(() => {
  if (new Date().toDateString() !== loadedDateKey) loadHoroscope(false);
}, 60000);

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && new Date().toDateString() !== loadedDateKey) loadHoroscope(false);
});

const savedSign = localStorage.getItem('gamechat_zodiac_sign');
if (savedSign && ZODIAC_SIGNS.some((s) => s.id === savedSign)) {
  signSelect.value = savedSign;
}

startGame();
loadHoroscope(false);