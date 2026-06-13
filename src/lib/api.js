// ============================================================================
// Holiday API — fetch, parse, cache
// ============================================================================

const CACHE_PREFIX = 'brueckentage_holidays_';
const API_URL = year => `https://feiertage-api.de/api/?jahr=${year}`;

export let holidayCache = {};   // { year: { state: { name: {datum} } } }
export let holidaySet = {};     // { year: { state: Set("YYYY-MM-DD") } }

/** Fetch holidays for one year, using localStorage as cache */
export async function fetchHolidays(year) {
  const cached = localStorage.getItem(`${CACHE_PREFIX}${year}`);
  if (cached) {
    try {
      const data = JSON.parse(cached);
      if (data && data.BW) {
        holidayCache[year] = data;
        buildSets(year, data);
        return data;
      }
    } catch (_) {}
  }

  const res = await fetch(API_URL(year));
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  delete data.NATIONAL;

  try { localStorage.setItem(`${CACHE_PREFIX}${year}`, JSON.stringify(data)); } catch (_) {}

  holidayCache[year] = data;
  buildSets(year, data);
  return data;
}

function buildSets(year, data) {
  if (!holidaySet[year]) holidaySet[year] = {};
  for (const state in data) {
    holidaySet[year][state] = new Set();
    for (const name in data[state]) {
      holidaySet[year][state].add(data[state][name].datum);
    }
  }
}

/** Load data for a year if not already cached. Returns true if loaded. */
export async function ensureHolidays(year) {
  if (holidayCache[year]) return true;
  try {
    await fetchHolidays(year);
    return true;
  } catch (_) {
    return false;
  }
}
