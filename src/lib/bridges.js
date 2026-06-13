// ============================================================================
// Bridge day detection algorithm
// ============================================================================

import { isWeekend, dateStr, addDays, formatDayNameWithDate, dayName } from './utils.js';
import { holidaySet, holidayCache } from './api.js';

/** Check if a range of consecutive free days includes at least one public holiday */
function anyHolidayInRange(from, count, hSet) {
  if (count === 0) return false;
  const dir = count > 0 ? 1 : -1;
  for (let i = 0; i < Math.abs(count); i++) {
    const d = addDays(from, dir * (i + 1));
    const dt = new Date(d);
    if (hSet.has(d) && !isWeekend(dt.getFullYear(), dt.getMonth(), dt.getDate())) {
      return true;
    }
  }
  return false;
}

/** Count consecutive free days (weekends + holidays) from a date going left */
function countFreeLeft(fromStr, hSet) {
  const d = new Date(fromStr);
  let count = 0;
  while (true) {
    const y = d.getFullYear(), m = d.getMonth(), dd = d.getDate();
    if (!(isWeekend(y, m, dd) || hSet.has(dateStr(y, m, dd)))) break;
    count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
}

/** Count consecutive free days from a date going right */
function countFreeRight(fromStr, hSet) {
  const d = new Date(fromStr);
  let count = 0;
  while (true) {
    const y = d.getFullYear(), m = d.getMonth(), dd = d.getDate();
    if (!(isWeekend(y, m, dd) || hSet.has(dateStr(y, m, dd)))) break;
    count++;
    d.setDate(d.getDate() + 1);
  }
  return count;
}

/** Find the name of a holiday on a given date by scanning all states */
function findHolidayName(year, dateStr) {
  const cache = holidayCache[year];
  if (!cache) return null;
  for (const state in cache) {
    for (const name in cache[state]) {
      if (cache[state][name].datum === dateStr) return name;
    }
  }
  return null;
}

/** Build a human-readable description for a bridge opportunity */
function buildDesc(homeStr, leftFree, rightFree, hSet, year) {
  const d = new Date(homeStr);
  const dn = dayName(year, d.getMonth(), d.getDate());
  const formatted = formatDayNameWithDate(year, d.getMonth(), d.getDate());

  const leftHolidays = [];
  const rightHolidays = [];

  let cur = addDays(homeStr, -1);
  for (let i = 0; i < leftFree; i++) {
    if (hSet.has(cur) && !isWeekend(new Date(cur).getFullYear(), new Date(cur).getMonth(), new Date(cur).getDate())) {
      const hName = findHolidayName(year, cur);
      if (hName) leftHolidays.push(hName);
    }
    cur = addDays(cur, -1);
  }

  cur = addDays(homeStr, 1);
  for (let i = 0; i < rightFree; i++) {
    if (hSet.has(cur) && !isWeekend(new Date(cur).getFullYear(), new Date(cur).getMonth(), new Date(cur).getDate())) {
      const hName = findHolidayName(year, cur);
      if (hName) rightHolidays.push(hName);
    }
    cur = addDays(cur, 1);
  }

  const parts = [];
  if (leftHolidays.length) parts.push(`${leftHolidays.join(' + ')} ←`);
  parts.push(`${formatted} frei nehmen`);
  if (rightHolidays.length) parts.push(`→ ${rightHolidays.join(' + ')}`);
  return parts.join(' ');
}

/**
 * Find all bridge opportunities for a given year + state.
 * Returns array sorted by efficiency descending.
 */
export function findBridgeOpportunities(year, state) {
  const hSet = holidaySet[year]?.[state];
  if (!hSet) return [];

  const opportunities = [];

  // Single-day bridges
  for (let m = 0; m < 12; m++) {
    const dim = new Date(year, m + 1, 0).getDate();
    for (let d = 1; d <= dim; d++) {
      const ds = dateStr(year, m, d);
      if (isWeekend(year, m, d) || hSet.has(ds)) continue;

      const leftFree = countFreeLeft(addDays(ds, -1), hSet);
      const rightFree = countFreeRight(addDays(ds, 1), hSet);

      // Only count as a bridge if it connects to at least one public holiday,
      // not just a weekend (every Friday would be a "bridge" otherwise)
      const hasHolidayLeft = anyHolidayInRange(ds, -leftFree, hSet);
      const hasHolidayRight = anyHolidayInRange(ds, rightFree, hSet);
      if (hasHolidayLeft || hasHolidayRight) {
        opportunities.push({
          type: 'single',
          vacationDays: [ds],
          vacationCount: 1,
          totalFreeDays: leftFree + 1 + rightFree,
          efficiency: leftFree + 1 + rightFree,
          freeStart: addDays(ds, -leftFree),
          freeEnd: addDays(ds, rightFree),
          description: buildDesc(ds, leftFree, rightFree, hSet, year),
        });
      }
    }
  }

  // Two-day bridges that connect free periods on BOTH sides
  // (single-day already handles most cases; this catches double spans)
  for (let m = 0; m < 12; m++) {
    const dim = new Date(year, m + 1, 0).getDate();
    for (let d = 1; d < dim; d++) {
      const ds1 = dateStr(year, m, d);
      const ds2 = dateStr(year, m, d + 1);
      if (isWeekend(year, m, d) || hSet.has(ds1)) continue;
      if (isWeekend(year, m, d + 1) || hSet.has(ds2)) continue;

      const leftFree = countFreeLeft(addDays(ds1, -1), hSet);
      const rightFree = countFreeRight(addDays(ds2, 1), hSet);

      if (leftFree > 0 && rightFree > 0) {
        const total = leftFree + 2 + rightFree;
        const eff = total / 2;
        if (eff >= 2.5) {
          opportunities.push({
            type: 'double',
            vacationDays: [ds1, ds2],
            vacationCount: 2,
            totalFreeDays: total,
            efficiency: eff,
            freeStart: addDays(ds1, -leftFree),
            freeEnd: addDays(ds2, rightFree),
            description: `2 Tage (${formatDayNameWithDate(year, m, d)} + ${formatDayNameWithDate(year, m, d + 1)})`,
          });
        }
      }
    }
  }

  opportunities.sort((a, b) => b.efficiency - a.efficiency);
  return opportunities;
}
