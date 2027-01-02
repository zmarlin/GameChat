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
let refreshCount = 0;

function daySerial() {
  const n = new Date();
  return Math.round(new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime() / 86400000);
}

function hash(a, b, s = 0) {
  let x = ((a * 2654435761) ^ ((b + 1) * 2246822519) ^ (s * 374761393)) >>> 0;
  x = ((x ^ (x >>> 15)) * 2246822507) >>> 0;
  return ((x ^ (x >>> 13)) * 3266489917) >>> 0;
}

async function timedFetch(u, ms = 3000) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    return await fetch(u, { signal: c.signal, cache: 'no-store' });
  } finally {
    clearTimeout(t);
  }
}

export async function fetchDailyHoroscope(signId, isRefresh = false) {
  if (isRefresh) refreshCount++;
  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const idx = Math.max(0, ZODIAC_SIGNS.findIndex((s) => s.id === signId));
  const sign = ZODIAC_SIGNS[idx];
  const day = daySerial();
  const luckyNum = (hash(day, idx, 99) % 100) + 1;

  const h1 = 'https://' + 'freehoroscopeapi' + '.com';
  const apiTarget = h1 + '/api/v1/get-horoscope/daily?sign=' + encodeURIComponent(signId);
  const proxyUrl = 'https://api.' + 'allorigins.win/get?url=' + encodeURIComponent(apiTarget);
  let lastErr = 'Offline';

  // 1. Direct FreeHoroscopeAPI call
  try {
    const rDirect = await timedFetch(apiTarget, 3000);
    if (rDirect.ok) {
      const jDirect = await rDirect.json();
      const txt = jDirect?.data?.horoscope || jDirect?.horoscope;
      if (txt) {
        return {
          date: todayStr,
          reading: `${txt} Lucky Number: ${luckyNum}.`,
          source: 'Powered by FreeHoroscopeAPI',
          sourceUrl: h1,
          luckyNumber: luckyNum
        };
      }
    } else {
      lastErr = 'HTTP ' + rDirect.status;
    }
  } catch (e) {
    lastErr = e && e.name === 'AbortError' ? 'Timeout' : 'CORS/Network';
  }

  // 2. AllOrigins CORS proxy fallback for FreeHoroscopeAPI
  try {
    const rProxy = await timedFetch(proxyUrl, 4000);
    if (rProxy.ok) {
      const wrapper = await rProxy.json();
      const parsed = wrapper && wrapper.contents ? JSON.parse(wrapper.contents) : null;
      const txtProxy = parsed?.data?.horoscope || parsed?.horoscope;
      if (txtProxy) {
        return {
          date: todayStr,
          reading: `${txtProxy} Lucky Number: ${luckyNum}.`,
          source: 'Powered by FreeHoroscopeAPI',
          sourceUrl: h1,
          luckyNumber: luckyNum
        };
      }
    }
  } catch (_) {}

  // 3. Procedural multi-clause generator
  const s1 = hash(day, idx, 1 + refreshCount);
  const s2 = hash(day, idx, 2 + refreshCount);
  const s3 = hash(day, idx, 3 + refreshCount);
  const s4 = hash(day, idx, 4);
  const cList = CURRENTS[sign.element];
  const reading = `With ${sign.ruler} guiding your ${sign.element} energy today, your ${sign.trait} side is ${cList[s1 % cList.length]}. ${FOCUS[s2 % FOCUS.length]} ${EVENING[s3 % EVENING.length]} Lucky Color: ${COLORS[s4 % COLORS.length]} | Power Hour: ${HOURS[(s4 >> 4) % HOURS.length]} | Lucky Number: ${luckyNum}.`;

  return {
    date: todayStr,
    reading,
    source: 'Cosmic Star Engine (' + lastErr + ')',
    sourceUrl: '',
    luckyNumber: luckyNum
  };
}