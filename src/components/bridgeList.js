// ============================================================================
// Bridge list renderer
// ============================================================================

import { formatDateRange } from '../lib/utils.js';

/**
 * Render the bridge day opportunity list (top 15).
 */
export function renderBridgeList(opportunities) {
  if (!opportunities?.length) return '';

  const top = opportunities.slice(0, 15);
  let html = '';

  html += `<div class="section-title">🧩 Brückentage <span class="count">(${opportunities.length})</span></div>`;
  html += `<div class="bridge-list">`;

  for (const opp of top) {
    const start = formatDateRange(opp.freeStart, opp.freeEnd);
    const eff = `${opp.efficiency.toFixed(1)}×`;
    const label = `${opp.totalFreeDays} frei · ${opp.vacationCount} Urlaubstag${opp.vacationCount > 1 ? 'e' : ''}`;

    html += `
      <div class="bridge-card">
        <div class="bridge-info">
          <div class="bridge-date">${opp.description}</div>
          <div class="bridge-desc">${start} — ${opp.totalFreeDays} freie Tage</div>
        </div>
        <div class="bridge-metric">
          <div class="bridge-efficiency">${eff}</div>
          <div class="bridge-label">${label}</div>
        </div>
      </div>`;
  }

  html += '</div>';
  return html;
}
