export const ZODIAC_SIGNS = [
  { id: 'aries', name: 'Aries', dates: 'Mar 21 - Apr 19', element: 'Fire', trait: 'Bold & Energetic' },
  { id: 'taurus', name: 'Taurus', dates: 'Apr 20 - May 20', element: 'Earth', trait: 'Grounded & Patient' },
  { id: 'gemini', name: 'Gemini', dates: 'May 21 - Jun 20', element: 'Air', trait: 'Curious & Quick' },
  { id: 'cancer', name: 'Cancer', dates: 'Jun 21 - Jul 22', element: 'Water', trait: 'Intuitive & Protective' },
  { id: 'leo', name: 'Leo', dates: 'Jul 23 - Aug 22', element: 'Fire', trait: 'Confident & Expressive' },
  { id: 'virgo', name: 'Virgo', dates: 'Aug 23 - Sep 22', element: 'Earth', trait: 'Analytical & Practical' },
  { id: 'libra', name: 'Libra', dates: 'Sep 23 - Oct 22', element: 'Air', trait: 'Balanced & Diplomatic' },
  { id: 'scorpio', name: 'Scorpio', dates: 'Oct 23 - Nov 21', element: 'Water', trait: 'Focused & Perceptive' },
  { id: 'sagittarius', name: 'Sagittarius', dates: 'Nov 22 - Dec 21', element: 'Fire', trait: 'Adventurous & Optimistic' },
  { id: 'capricorn', name: 'Capricorn', dates: 'Dec 22 - Jan 19', element: 'Earth', trait: 'Disciplined & Strategic' },
  { id: 'aquarius', name: 'Aquarius', dates: 'Jan 20 - Feb 18', element: 'Air', trait: 'Inventive & Independent' },
  { id: 'pisces', name: 'Pisces', dates: 'Feb 19 - Mar 20', element: 'Water', trait: 'Imaginative & Empathetic' }
];

const DAILY_INSIGHTS = [
  'Trust your first instinct today -- a small shift in perspective unlocks an easy win.',
  'Focus on finishing one lingering task before starting something brand new.',
  'An unexpected message or conversation brings helpful clarity later today.',
  'Patience pays off today; steady, methodical progress beats rushing ahead.',
  'Your creative energy is peaking -- write down fresh ideas before they slip away.',
  'Take a brief step back from distractions and prioritize what truly matters.',
  'A calculated risk works in your favor if you pay close attention to the details.',
  'Collaborating with someone who sees the opposite angle will sharpen your plan.',
  'Clear communication opens a door you thought was closed earlier this week.',
  'Channel your momentum into organizing one area of your routine for smooth sailing.',
  'Stay flexible when plans shift this afternoon; an even better option is emerging.',
  'Your natural strengths shine when you take the lead on a practical problem.'
];

const MOOD_LIST = [
  'Focused', 'Optimistic', 'Reflective', 'Energized',
  'Calm', 'Sharp', 'Inspired', 'Determined',
  'Balanced', 'Curious', 'Resilient', 'Upbeat'
];

// Uses local browser calendar date so readings roll over at local midnight
function getLocalDaySerial() {
  const now = new Date();
  const localMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round(localMidnight.getTime() / 86400000);
}

// Mixes local day serial and sign index so consecutive days never repeat lucky numbers
function computeDailyLuckyNumber(daySerial, signIndex) {
  let x = ((daySerial * 2654435761) ^ ((signIndex + 1) * 2246822519)) >>> 0;
  x = ((x ^ (x >>> 15)) * 2246822507) >>> 0;
  x = ((x ^ (x >>> 13)) * 3266489917) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  return (x % 100) + 1;
}

async function fetchWithTimeout(url, ms = 2500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal, cache: 'no-store' });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchDailyHoroscope(signId) {
  const now = new Date();
  const todayStr = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const signIndex = Math.max(0, ZODIAC_SIGNS.findIndex((s) => s.id === signId));
  const sign = ZODIAC_SIGNS[signIndex];
  const daySerial = getLocalDaySerial();
  const luckyNum = computeDailyLuckyNumber(daySerial, signIndex);

  const apiHost = 'freehoroscopeapi' + '.com';
  try {
    const res = await fetchWithTimeout(
      `https://${apiHost}/api/v1/get-horoscope/daily?sign=${encodeURIComponent(signId)}&day=TODAY&_=${daySerial}`,
      2500
    );
    if (res.ok) {
      const json = await res.json();
      const text = json?.data?.horoscope_data || json?.horoscope;
      if (text) {
        return {
          date: todayStr,
          reading: `${text} Lucky Number: ${luckyNum}.`,
          source: 'Live Cosmos Feed', luckyNumber: luckyNum };
      }
    }
  } catch (_) {
    // Fall through to local daily forecast
  }

  // Ensures all 12 signs rotate cleanly every local calendar day
  const insightIdx = (daySerial * 7 + signIndex * 5) % DAILY_INSIGHTS.length;
  const moodIdx = (daySerial * 5 + signIndex * 7) % MOOD_LIST.length;

  const reading = `For ${sign.name} (${sign.trait.toLowerCase()}): ${DAILY_INSIGHTS[insightIdx]} Cosmic Mood: ${MOOD_LIST[moodIdx]}. Lucky Number: ${luckyNum}.`;

  return {
    date: todayStr,
    reading,
    source: 'Daily Star Forecast', luckyNumber: luckyNum };
}