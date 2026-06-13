// ============================================================================
// Vacation optimizer — greedy selection of best non-overlapping plans
// ============================================================================

/**
 * Given a set of bridge opportunities and N available vacation days,
 * pick the best non-overlapping plan.
 * Uses a greedy approach: sort by efficiency, take best non-conflicting.
 *
 * @param {Array} opportunities — from findBridgeOpportunities
 * @param {number} vacationDays — how many days the user can take off
 * @returns {Array} — selected opportunities, chronologically sorted
 */
export function optimize(opportunities, vacationDays) {
  if (!opportunities?.length || !vacationDays) return [];

  const usedDays = new Set();
  const plan = [];
  let remaining = vacationDays;

  const sorted = [...opportunities].sort((a, b) => b.efficiency - a.efficiency);

  for (const opp of sorted) {
    if (remaining <= 0) break;
    if (opp.vacationCount > remaining) continue;

    // Check for overlap with already-selected vacation days
    const overlaps = opp.vacationDays.some(d => usedDays.has(d));
    if (overlaps) continue;

    plan.push(opp);
    opp.vacationDays.forEach(d => usedDays.add(d));
    remaining -= opp.vacationCount;
  }

  plan.sort((a, b) => a.vacationDays[0].localeCompare(b.vacationDays[0]));
  return plan;
}
