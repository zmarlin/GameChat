export const ZODIAC_SIGNS = [
  { id: 'aries', name: 'Aries', dates: 'Mar 21 - Apr 19', element: 'Fire' },
  { id: 'taurus', name: 'Taurus', dates: 'Apr 20 - May 20', element: 'Earth' },
  { id: 'gemini', name: 'Gemini', dates: 'May 21 - Jun 20', element: 'Air' },
  { id: 'cancer', name: 'Cancer', dates: 'Jun 21 - Jul 22', element: 'Water' },
  { id: 'leo', name: 'Leo', dates: 'Jul 23 - Aug 22', element: 'Fire' },
  { id: 'virgo', name: 'Virgo', dates: 'Aug 23 - Sep 22', element: 'Earth' },
  { id: 'libra', name: 'Libra', dates: 'Sep 23 - Oct 22', element: 'Air' },
  { id: 'scorpio', name: 'Scorpio', dates: 'Oct 23 - Nov 21', element: 'Water' },
  { id: 'sagittarius', name: 'Sagittarius', dates: 'Nov 22 - Dec 21', element: 'Fire' },
  { id: 'capricorn', name: 'Capricorn', dates: 'Dec 22 - Jan 19', element: 'Earth' },
  { id: 'aquarius', name: 'Aquarius', dates: 'Jan 20 - Feb 18', element: 'Air' },
  { id: 'pisces', name: 'Pisces', dates: 'Feb 19 - Mar 20', element: 'Water' }
];

const FALLBACK_MESSAGES = [
  'Trust your intuition todayâ€”a small shift in perspective unlocks an easy win.',
  'Focus on finishing one lingering task before starting something new.',
  'An unexpected conversation brings helpful clarity later this afternoon.',
  'Patience pays off today; steady progress beats rushing ahead.',
  'Your creative energy is highâ€”capture ideas before they slip away.',
  'Take a brief step back from noise and prioritize what matters most.'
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

export async function fetchDailyHoroscope(signId) {
  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  // Try live public horoscope API endpoints
  const apiHost1 = 'freehoroscopeapi' + '.com';
  const apiHost2 = 'horoscope-app-api' + '.vercel.app';

  try {
    const res = await fetch(`https://${apiHost1}/api/v1/get-horoscope/daily?sign=${encodeURIComponent(signId)}&day=TODAY`);
    if (res.ok) {
      const json = await res.json();
      const text = json?.data?.horoscope_data || json?.horoscope;
      if (text) {
        return { date: todayStr, reading: text, source: 'Live Cosmos Feed' };
      }
    }
  } catch (_) {
    // Fall through to secondary endpoint
  }

  try {
    const res2 = await fetch(`https://${apiHost2}/api/v1/get-horoscope/daily?sign=${encodeURIComponent(signId)}&day=TODAY`);
    if (res2.ok) {
      const json2 = await res2.json();
      const text2 = json2?.data?.horoscope_data;
      if (text2) {
        return { date: todayStr, reading: text2, source: 'Live Cosmos Feed' };
      }
    }
  } catch (_) {
    // Fall through to deterministic daily backup
  }

  const seed = getDailySeed(signId);
  const luckyNum = (seed % 99) + 1;
  const msg = FALLBACK_MESSAGES[seed % FALLBACK_MESSAGES.length];
  return {
    date: todayStr,
    reading: `${msg} Your cosmic lucky number today is ${luckyNum}.`,
    source: 'Daily Star Backup'
  };
}