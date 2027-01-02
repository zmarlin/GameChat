export const ZODIAC_SIGNS = [
  { id: 'aries', name: 'Aries', dates: 'Mar 21 - Apr 19', element: 'Fire', ruler: 'Mars', trait: 'bold and energetic' },
  { id: 'taurus', name: 'Taurus', dates: 'Apr 20 - May 20', element: 'Earth', ruler: 'Venus', trait: 'grounded and patient' },
  { id: 'gemini', name: 'Gemini', dates: 'May 21 - Jun 20', element: 'Air', ruler: 'Mercury', trait: 'curious and quick' },
  { id: 'cancer', name: 'Cancer', dates: 'Jun 21 - Jul 22', element: 'Water', ruler: 'the Moon', trait: 'intuitive and protective' },
  { id: 'leo', name: 'Leo', dates: 'Jul 23 - Aug 22', element: 'Fire', ruler: 'the Sun', trait: 'confident and expressive' },
  { id: 'virgo', name: 'Virgo', dates: 'Aug 23 - Sep 22', element: 'Earth', ruler: 'Mercury', trait: 'analytical and practical' },
  { id: 'libra', name: 'Libra', dates: 'Sep 23 - Oct 22', element: 'Air', ruler: 'Venus', trait: 'balanced and diplomatic' },
  { id: 'scorpio', name: 'Scorpio', dates: 'Oct 23 - Nov 21', element: 'Water', ruler: 'Pluto', trait: 'focused and perceptive' },
  { id: 'sagittarius', name: 'Sagittarius', dates: 'Nov 22 - Dec 21', element: 'Fire', ruler: 'Jupiter', trait: 'adventurous and optimistic' },
  { id: 'capricorn', name: 'Capricorn', dates: 'Dec 22 - Jan 19', element: 'Earth', ruler: 'Saturn', trait: 'disciplined and strategic' },
  { id: 'aquarius', name: 'Aquarius', dates: 'Jan 20 - Feb 18', element: 'Air', ruler: 'Uranus', trait: 'inventive and independent' },
  { id: 'pisces', name: 'Pisces', dates: 'Feb 19 - Mar 20', element: 'Water', ruler: 'Neptune', trait: 'imaginative and empathetic' }
];

const CURRENTS = {
  Fire: ['sparking fresh momentum in your projects', 'pushing you to act on a bold idea', 'amplifying your enthusiasm around others', 'clearing hesitation so you can lead'],
  Earth: ['anchoring your focus on steady progress', 'bringing practical clarity to your routine', 'rewarding patience and follow-through', 'helping turn a plan into solid reality'],
  Air: ['sharpening your communication and problem-solving', 'bringing a timely message your way', 'making brainstorming effortless today', 'helping you connect overlooked dots'],
  Water: ['heightening intuition in conversations', 'encouraging a calm, reflective pace', 'deepening creative inspiration today', 'guiding you toward meaningful connections']
};
const FOCUS = [
  'A small schedule tweak frees up space for something rewarding.',
  'An unexpected question opens up a smarter approach.',
  'Finishing one lingering detail sets off a smooth chain reaction.',
  'Trusting your first instinct keeps a simple choice uncomplicated.',
  'A brief pause before replying helps steer a talk in the best direction.',
  'Staying adaptable turns a minor detour into an advantage.'
];
const EVENING = [
  'Later on, carve out quiet time to recharge for tomorrow.',
  'By evening, a casual chat could spark an exciting plan.',
  'Watch for subtle clues -- an answer you want is close.',
  'Letting go of perfectionism wraps up the day on a high note.'
];
const COLORS = ['Cobalt Blue', 'Emerald Green', 'Amber Gold', 'Crimson', 'Silver', 'Teal', 'Violet', 'Coral', 'Indigo', 'Copper', 'Ivory', 'Turquoise'];
const HOURS = ['9:00 AM', '11:15 AM', '1:30 PM', '3:45 PM', '6:00 PM', '8:20 PM'];
const CACHE_PREFIX = 'gamechat_horoscope_v2_';
let refreshCount = 0;
const memoryCache = new Map();

function safeGet(key) {
  try { return localStorage.getItem(key); } catch (_) { return null; }
}
function safeSet(key, value) {
  try { localStorage.setItem(key, value); } catch (_) { /* Private browsing/storage disabled: memory cache still works. */ }
}
function daySerial(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}
function dateLabel() {
  return new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}
function hash(a, b, s = 0) {
  let x = ((a * 2654435761) ^ ((b + 1) * 2246822519) ^ (s * 374761393)) >>> 0;
  x = ((x ^ (x >>> 15)) * 2246822519) >>> 0;
  return ((x ^ (x >>> 13)) * 3266489917) >>> 0;
}
function makeFallback(sign, index, day, variation = 0, reason = 'Offline') {
  const seed1 = hash(day, index, 1 + variation);
  const seed2 = hash(day, index, 2 + variation);
  const seed3 = hash(day, index, 3 + variation);
  const seed4 = hash(day, index, 4);
  const luckyNumber = (hash(day, index, 99) % 100) + 1;
  const options = CURRENTS[sign.element];
  return {
    date: dateLabel(),
    reading: `With ${sign.ruler} guiding your ${sign.element} energy today, your ${sign.trait} side is ${options[seed1 % options.length]}. ${FOCUS[seed2 % FOCUS.length]} ${EVENING[seed3 % EVENING.length]} Lucky Color: ${COLORS[seed4 % COLORS.length]} | Power Hour: ${HOURS[(seed4 >>> 4) % HOURS.length]} | Lucky Number: ${luckyNumber}.`,
    source: `Cosmic Star Engine (${reason})`,
    sourceUrl: '',
    luckyNumber
  };
}
async function fetchWithTimeout(url, timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal, cache: 'no-store' });
  } finally {
    clearTimeout(timer);
  }
}
function extractReading(payload) {
  const candidates = [payload?.data?.horoscope, payload?.horoscope, payload?.data?.prediction, payload?.prediction];
  return candidates.find((value) => typeof value === 'string' && value.trim().length > 15)?.trim() || null;
}
function cacheResult(key, result) {
  memoryCache.set(key, result);
  safeSet(key, JSON.stringify(result));
}
function readCache(key) {
  if (memoryCache.has(key)) return memoryCache.get(key);
  const raw = safeGet(key);
  if (!raw) return null;
  try {
    const result = JSON.parse(raw);
    if (result && typeof result.reading === 'string' && typeof result.date === 'string') {
      memoryCache.set(key, result);
      return result;
    }
  } catch (_) { /* Ignore corrupt or outdated cache entries. */ }
  return null;
}

export async function fetchDailyHoroscope(signId, isRefresh = false) {
  const index = ZODIAC_SIGNS.findIndex((sign) => sign.id === signId);
  if (index < 0) throw new Error('Unknown zodiac sign');
  const sign = ZODIAC_SIGNS[index];
  const day = daySerial();
  const luckyNumber = (hash(day, index, 99) % 100) + 1;
  const key = `${CACHE_PREFIX}${day}_${signId}`;
  const cached = readCache(key);
  if (cached && !isRefresh) return cached;
  if (isRefresh) refreshCount++;

  const apiBase = 'https://freehoroscopeapi.com';
  const apiUrl = `${apiBase}/api/v1/get-horoscope/daily?sign=${encodeURIComponent(signId)}`;
  let failureReason = 'Offline';

  // Try the API directly first. A CORS/network failure is expected in some browsers.
  try {
    const response = await fetchWithTimeout(apiUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const reading = extractReading(await response.json());
    if (!reading) throw new Error('Unexpected API response');
    const result = {
      date: dateLabel(),
      reading: `${reading} Lucky Number: ${luckyNumber}.`,
      source: 'Powered by FreeHoroscopeAPI',
      sourceUrl: apiBase,
      luckyNumber
    };
    cacheResult(key, result);
    return result;
  } catch (error) {
    failureReason = error?.name === 'AbortError' ? 'API timeout' : (error?.message || 'API unavailable');
  }

  // Try the CORS proxy only after direct access fails; validate both wrapper and payload.
  try {
    const proxy = `https://api.allorigins.win/get?url=${encodeURIComponent(apiUrl)}`;
    const response = await fetchWithTimeout(proxy, 4500);
    if (!response.ok) throw new Error(`Proxy HTTP ${response.status}`);
    const wrapper = await response.json();
    if (typeof wrapper?.contents !== 'string') throw new Error('Invalid proxy response');
    const payload = JSON.parse(wrapper.contents);
    const reading = extractReading(payload);
    if (!reading) throw new Error('Unexpected horoscope payload');
    const result = {
      date: dateLabel(),
      reading: `${reading} Lucky Number: ${luckyNumber}.`,
      source: 'Powered by FreeHoroscopeAPI',
      sourceUrl: apiBase,
      luckyNumber
    };
    cacheResult(key, result);
    return result;
  } catch (_) { /* Local fallback is always available. */ }

  // If this is a refresh and a successful reading was cached earlier, retain it.
  if (cached) return { ...cached, source: `${cached.source} (saved copy; refresh unavailable)` };

  const fallback = makeFallback(sign, index, day, isRefresh ? refreshCount : 0, failureReason);
  cacheResult(key, fallback);
  return fallback;
}
