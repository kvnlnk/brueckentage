// ============================================================================
// Shared utilities — date formatting, helpers
// ============================================================================

export const STATE_NAMES = {
  BW: 'Baden-Württemberg', BY: 'Bayern', BE: 'Berlin', BB: 'Brandenburg',
  HB: 'Bremen', HH: 'Hamburg', HE: 'Hessen', MV: 'Mecklenburg-Vorpommern',
  NI: 'Niedersachsen', NW: 'Nordrhein-Westfalen', RP: 'Rheinland-Pfalz',
  SL: 'Saarland', SN: 'Sachsen', ST: 'Sachsen-Anhalt',
  SH: 'Schleswig-Holstein', TH: 'Thüringen',
};

export const MONTH_NAMES = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
];

export const DAY_NAMES = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

/** Parse "YYYY-MM-DD" into a Date object */
export function parseDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Build "YYYY-MM-DD" from numeric components */
export function dateStr(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Sunday=0 … Saturday=6 */
export function getDayOfWeek(year, month, day) {
  return new Date(year, month, day).getDay();
}

/** German weekday name for a date */
export function dayName(year, month, day) {
  const d = getDayOfWeek(year, month, day);
  const idx = d === 0 ? 6 : d - 1;
  return DAY_NAMES[idx];
}

/** true if Sat or Sun */
export function isWeekend(year, month, day) {
  const d = getDayOfWeek(year, month, day);
  return d === 0 || d === 6;
}

/** Format: "Di, 14. Mai 2027" */
export function formatDayNameWithDate(year, month, day) {
  const dn = dayName(year, month, day);
  return `${dn}, ${day}. ${MONTH_NAMES[month]} ${year}`;
}

/** "14. Mai 2027" */
export function formatDateFull(year, month, day) {
  return `${day}. ${MONTH_NAMES[month]} ${year}`;
}

/** Range: "12. – 14. Mai 2027" or "28. April – 4. Mai 2027" */
export function formatDateRange(startStr, endStr) {
  const s = parseDate(startStr);
  const e = parseDate(endStr);
  const sameY = s.getFullYear() === e.getFullYear();
  const sameM = sameY && s.getMonth() === e.getMonth();

  if (sameY && sameM) {
    return `${s.getDate()}. – ${e.getDate()}. ${MONTH_NAMES[e.getMonth()]} ${e.getFullYear()}`;
  }
  return `${s.getDate()}. ${MONTH_NAMES[s.getMonth()]} – ${e.getDate()}. ${MONTH_NAMES[e.getMonth()]} ${e.getFullYear()}`;
}

/** Add N days to a date string */
export function addDays(dateStr, n) {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
