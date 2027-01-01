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
  'Trust your first instinct todayâ€”a small shift in perspective unlocks an easy win.',
  'Focus on finishing one lingering task before starting something brand new.',
  'An unexpected message or conversation brings helpful clarity later today.',
  'Patience pays off today; steady, methodical progress beats rushing ahead.',
  'Your creative energy is peakingâ€”write down fresh ideas before they slip away.',
  'Take a brief step back from distractions and prioritize what truly matters.',
  'A calculated risk works in your favor if you pay close attention to the details.',
  'Collaborating with someone who sees the opposite angle will sharpen your plan.'
];

function getDailySeed(signId) {
  const today = new Date().toISOString().slice(0, 10);
  const str = `${today}-${signId}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

async function fetchWithTimeout(url, ms = 2500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const response = await fetch(url, { signal: controller.signal });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchDailyHoroscope(signId) {
  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const apiHost = 'freehoroscopeapi' + '.com';
  try {
    const res = await fetchWithTimeout(
      `https://${apiHost}/api/v1/get-horoscope/daily?sign=${encodeURIComponent(signId)}&day=TODAY`,
      2500
    );
    if (res.ok) {
      const json = await res.json();
      const text = json?.data?.horoscope_data || json?.horoscope;
      if (text) {
        return { date: todayStr, reading: text, source: 'Live Cosmos Feed' };
      }
    }
  } catch (_) {
    // Immediately fall back without hanging
  }

  const seed = getDailySeed(signId);
  const luckyNum = (seed % 100) + 1;
  const moodList = ['Focused', 'Optimistic', 'Reflective', 'Energized', 'Calm', 'Sharp'];
  const mood = moodList[(seed >> 3) % moodList.length];
  const msg = DAILY_INSIGHTS[seed % DAILY_INSIGHTS.length];

  return {
    date: todayStr,
    reading: `${msg} Cosmic Mood: ${mood}. Lucky Number: ${luckyNum}.`,
    source: 'Daily Star Forecast'
  };
}