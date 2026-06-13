// ============================================================================
// Optimizer result renderer
// ============================================================================

import { formatDateRange } from '../lib/utils.js';

/**
 * Render the vacation optimization plan.
 * @param {Array} plan — selected bridge opportunities from optimize()
 * @param {number} vacationDays — total available vacation days
 */
export function renderOptimizerResult(plan, vacationDays) {
  if (!plan?.length) {
    return `
      <div class="empty-state">
        Keine optimalen Brückentage gefunden.<br>
        Versuche ein anderes Jahr oder Bundesland.
      </div>`;
  }

  const totalFree = plan.reduce((s, o) => s + o.totalFreeDays, 0);
  const usedDays = plan.reduce((s, o) => s + (o.vacationDaysUsed ?? o.vacationCount), 0);
  const avgEff = usedDays > 0 ? (totalFree / usedDays).toFixed(1) : '0.0';
  const remaining = Math.max(0, vacationDays - usedDays);

  let html = '<div class="optimizer-result">';

  html += `<div class="optimizer-summary">`;
  html += `Mit <em>${usedDays}</em> Urlaubstag${usedDays > 1 ? 'en' : ''} bekommst du `;
  html += `<em>${totalFree}</em> freie Tage`;
  html += ` <span style="color:var(--text-secondary);font-size:0.85rem">(∅ ${avgEff}×)</span>`;
  if (remaining > 0) {
    html += `<br><span style="color:var(--text-muted);font-size:0.8rem">${remaining} Urlaubstag${remaining > 1 ? 'e' : ''} bleiben übrig</span>`;
  }
  html += '</div>';

  html += '<div class="optimizer-plan">';

  for (const opp of plan) {
    const range = formatDateRange(opp.freeStart, opp.freeEnd);
    const detail = opp.type === 'double' ? '2 Tage frei nehmen' : '1 Tag frei nehmen';
    const eff = `${opp.efficiency.toFixed(1)}×`;
    const sub = `${opp.totalFreeDays} frei · ${opp.vacationDaysUsed ?? opp.vacationCount} Urlaubstag${(opp.vacationDaysUsed ?? opp.vacationCount) > 1 ? 'e' : ''}`;

    html += `
      <div class="plan-item">
        <div>
          <div class="plan-range">${range}</div>
          <div class="plan-detail">${detail}</div>
        </div>
        <div class="plan-metric">
          <div class="plan-eff">${eff}</div>
          <div class="plan-sub">${sub}</div>
        </div>
      </div>`;
  }

  html += '</div></div>';
  return html;
}
