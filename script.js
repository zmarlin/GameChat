import Game from './src/game.js';
import { ZODIAC_SIGNS, fetchDailyHoroscope } from './src/astrology.js';

const $ = (id) => document.getElementById(id);
const game = new Game('medium');
const chatContainer = $('chat-container');
const chatForm = $('chat-form');
const guessInput = $('guess-input');
const difficultySelect = $('difficulty-select');
const guessHistoryEl = $('guess-history');
const signSelect = $('sign-select');
const astroDateEl = $('astro-date');
const astroMetaEl = $('astro-meta');
const astroReadingEl = $('astro-reading');
const astroSourceEl = $('astro-source');
const refreshAstroBtn = $('refresh-astro-btn');
const luckyBtn = $('lucky-guess-btn');
const readAstroBtn = $('read-astro-btn');
const themeToggle = $('theme-toggle');
const installBtn = $('install-btn');

const safeStorage = {
  get(key, fallback = null) {
    try { return window.localStorage.getItem(key) ?? fallback; }
    catch (_) { return fallback; }
  },
  set(key, value) {
    try { window.localStorage.setItem(key, String(value)); return true; }
    catch (_) { return false; }
  }
};

let activeLuckyNum = null;
let loadedDateKey = new Date().toDateString();
let deferredInstallPrompt = null;
let horoscopeRequestId = 0;

function renderChatMessage(message, sender = 'bot') {
  const el = document.createElement('div');
  el.className = `message ${sender}`;
  el.textContent = String(message);
  chatContainer.appendChild(el);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function updateHistory() {
  guessHistoryEl.textContent = game.guesses.length ? game.guesses.join(', ') : 'None yet';
}

function startGame() {
  chatContainer.replaceChildren();
  game.reset(difficultySelect.value);
  guessInput.max = game.maxNumber;
  guessInput.placeholder = `Enter 1-${game.maxNumber}...`;
  guessInput.disabled = false;
  guessInput.value = '';
  updateHistory();
  renderChatMessage(game.play());
  guessInput.focus();
}

function stopReadingAstrology() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (readAstroBtn) readAstroBtn.textContent = 'Read to Me';
}

async function loadHoroscope(isRefresh = false) {
  const requestId = ++horoscopeRequestId;
  const signId = signSelect.value;
  stopReadingAstrology();
  loadedDateKey = new Date().toDateString();
  safeStorage.set('gamechat_zodiac_sign', signId);

  const signInfo = ZODIAC_SIGNS.find((s) => s.id === signId);
  astroMetaEl.textContent = signInfo ? `${signInfo.name} | Element: ${signInfo.element}` : '';
  astroReadingEl.textContent = 'Reading the stars for today...';
  astroSourceEl.textContent = '';

  try {
    const data = await fetchDailyHoroscope(signId, isRefresh);
    // Ignore stale responses when the user changes signs or refreshes quickly.
    if (requestId !== horoscopeRequestId) return;
    activeLuckyNum = data.luckyNumber || null;
    astroDateEl.textContent = data.date;
    astroReadingEl.textContent = data.reading;
    astroSourceEl.replaceChildren();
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
    if (requestId !== horoscopeRequestId) return;
    astroReadingEl.textContent = 'A reading is temporarily unavailable. Please try again.';
    astroSourceEl.textContent = 'Offline fallback unavailable';
  }
}

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (game.isOver) return;
  const guess = guessInput.value.trim();
  if (!guess) return;
  renderChatMessage(`You guessed: ${guess}`, 'user');
  renderChatMessage(game.checkGuess(guess));
  updateHistory();
  guessInput.value = '';
  if (game.isOver) guessInput.disabled = true;
});

difficultySelect.addEventListener('change', startGame);
$('reset-btn').addEventListener('click', startGame);
signSelect.addEventListener('change', () => loadHoroscope(false));
refreshAstroBtn.addEventListener('click', () => loadHoroscope(true));

luckyBtn?.addEventListener('click', () => {
  if (!activeLuckyNum) return;
  if (game.isOver) startGame();
  if (activeLuckyNum > game.maxNumber) {
    difficultySelect.value = 'medium';
    startGame();
  }
  guessInput.value = String(activeLuckyNum);
  chatForm.requestSubmit();
});

readAstroBtn?.addEventListener('click', () => {
  if (!('speechSynthesis' in window)) {
    astroSourceEl.textContent = 'Text-to-speech is not supported by this browser.';
    return;
  }
  if (window.speechSynthesis.speaking) {
    stopReadingAstrology();
    return;
  }
  const reading = astroReadingEl.textContent.trim();
  if (!reading) return;
  const signLabel = signSelect.options[signSelect.selectedIndex]?.text.split(' (')[0] || '';
  const utterance = new SpeechSynthesisUtterance(`${signLabel} horoscope for ${astroDateEl.textContent}. ${reading}`);
  utterance.onend = stopReadingAstrology;
  utterance.onerror = stopReadingAstrology;
  readAstroBtn.textContent = 'Stop';
  window.speechSynthesis.speak(utterance);
});

function applyTheme(theme) {
  const dark = theme === 'dark';
  document.body.classList.toggle('dark-mode', dark);
  if (themeToggle) themeToggle.textContent = dark ? 'Light' : 'Dark';
}
const preferredTheme = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
applyTheme(safeStorage.get('gamechat_theme', preferredTheme));

themeToggle?.addEventListener('click', () => {
  const next = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
  safeStorage.set('gamechat_theme', next);
  applyTheme(next);
});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((error) => {
      console.warn('Offline support could not be enabled:', error);
    });
  });
}

function isRunningAsInstalledApp() {
  return window.matchMedia?.('(display-mode: standalone)').matches === true ||
    window.navigator.standalone === true ||
    safeStorage.get('gamechat_app_installed') === 'true';
}

function showInstalledState() {
  if (!installBtn) return;
  installBtn.textContent = 'Already installed';
  installBtn.disabled = true;
  installBtn.setAttribute('aria-label', 'GameChat is already installed');
  installBtn.title = 'GameChat is already installed';
}

if (isRunningAsInstalledApp()) showInstalledState();

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  if (!isRunningAsInstalledApp()) deferredInstallPrompt = event;
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  safeStorage.set('gamechat_app_installed', 'true');
  showInstalledState();
});
installBtn?.addEventListener('click', async () => {
  if (isRunningAsInstalledApp()) {
    showInstalledState();
    return;
  }
  if (!deferredInstallPrompt) {
    astroSourceEl.textContent = 'To install GameChat, use your browser menu or the install icon in the address bar.';
    return;
  }
  deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  if (choice?.outcome === 'accepted') {
    safeStorage.set('gamechat_app_installed', 'true');
    showInstalledState();
  }
});

function refreshIfNewDay() {
  if (new Date().toDateString() !== loadedDateKey) loadHoroscope(false);
}
window.setInterval(refreshIfNewDay, 60000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshIfNewDay();
});

const savedSign = safeStorage.get('gamechat_zodiac_sign');
if (savedSign && ZODIAC_SIGNS.some((sign) => sign.id === savedSign)) signSelect.value = savedSign;

startGame();
loadHoroscope(false);
