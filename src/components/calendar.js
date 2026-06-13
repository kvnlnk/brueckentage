// ============================================================================
// Calendar renderer — full year as 12 month grids
// ============================================================================

import { isWeekend, dateStr, MONTH_NAMES, DAY_NAMES } from '../lib/utils.js';
import { holidaySet } from '../lib/api.js';

/**
 * Produce the innerHTML for the entire year calendar.
 */
export function renderCalendar(year, state, bridgeDaySet) {
  const hSet = holidaySet[year]?.[state];
  if (!hSet) return '';

  let html = '';

  for (let m = 0; m < 12; m++) {
    const dim = new Date(year, m + 1, 0).getDate();
    const firstDay = new Date(year, m, 1).getDay();
    const offset = firstDay === 0 ? 6 : firstDay - 1;

    html += `<div class="month-card"><div class="month-title">${MONTH_NAMES[m]}</div><div class="month-grid">`;

    // Header row
    for (let i = 0; i < 7; i++) {
      html += `<div class="day-header">${DAY_NAMES[i]}</div>`;
    }

    // Leading empty cells
    for (let i = 0; i < offset; i++) {
      html += '<div class="day-cell other-month"></div>';
    }

    // Day cells
    for (let d = 1; d <= dim; d++) {
      const ds = dateStr(year, m, d);
      let cls = 'day-cell';

      if (isWeekend(year, m, d)) cls += ' weekend';
      if (hSet.has(ds)) cls += ' holiday';
      if (bridgeDaySet?.has(ds) && !hSet.has(ds)) cls += ' bridge-day';

      const dot = (hSet.has(ds) || bridgeDaySet?.has(ds)) ? '<span class="dot"></span>' : '';

      html += `<div class="${cls}">${d}${dot}</div>`;
    }

    html += '</div></div>';
  }

  return html;
}
