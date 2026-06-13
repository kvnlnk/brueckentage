// ============================================================================
// Tests for the vacation optimizer
// ============================================================================

import { describe, it, expect } from 'vitest';
import { optimize } from '../src/lib/optimizer.js';

function makeOpp(vacationDays, totalFreeDays) {
  const vd = Array.isArray(vacationDays) ? vacationDays : [vacationDays];
  return {
    type: 'single',
    vacationDays: vd,
    vacationCount: vd.length,
    vacationDaysUsed: vd.length,
    totalFreeDays,
    efficiency: totalFreeDays / vd.length,
    freeStart: '2027-01-01',
    freeEnd: '2027-01-10',
    description: 'Test opportunity',
  };
}

describe('optimize', () => {
  it('returns empty array when no opportunities', () => {
    expect(optimize(null, 10)).toEqual([]);
    expect(optimize([], 10)).toEqual([]);
    expect(optimize(undefined, 10)).toEqual([]);
  });

  it('returns empty array when vacationDays is 0 or falsy', () => {
    const opps = [makeOpp('2027-05-07', 4)];
    expect(optimize(opps, 0)).toEqual([]);
    expect(optimize(opps, null)).toEqual([]);
  });

  it('selects the best single opportunity', () => {
    const opps = [
      makeOpp('2027-05-07', 4),  // efficiency 4.0
      makeOpp('2027-10-04', 3),  // efficiency 3.0
    ];
    const plan = optimize(opps, 1);
    expect(plan.length).toBe(1);
    expect(plan[0].vacationDays).toContain('2027-05-07');
  });

  it('selects multiple opportunities when enough days', () => {
    const opps = [
      makeOpp('2027-05-07', 4),   // 1 day, 4 free
      makeOpp('2027-10-04', 3),   // 1 day, 3 free
    ];
    const plan = optimize(opps, 2);
    expect(plan.length).toBe(2);
  });

  it('does not select overlapping opportunities', () => {
    const opps = [
      makeOpp('2027-05-07', 4),           // uses May 7
      makeOpp(['2027-05-07', '2027-05-10'], 6), // also uses May 7 — overlap!
    ];
    const plan = optimize(opps, 3);
    // Should only take the first one since the second overlaps
    expect(plan.length).toBe(1);
  });

  it('returns plan sorted chronologically', () => {
    const opps = [
      makeOpp('2027-12-27', 3),  // Dec 27
      makeOpp('2027-05-07', 4),  // May 7
      makeOpp('2027-01-04', 3),  // Jan 4
    ];
    const plan = optimize(opps, 3);
    expect(plan.length).toBe(3);
    expect(plan[0].vacationDays[0]).toBe('2027-01-04');
    expect(plan[1].vacationDays[0]).toBe('2027-05-07');
    expect(plan[2].vacationDays[0]).toBe('2027-12-27');
  });

  it('respects vacation day limit', () => {
    const opps = [
      makeOpp('2027-05-07', 4),  // 1 day
      makeOpp('2027-10-04', 3),  // 1 day
      makeOpp('2027-01-04', 3),  // 1 day
    ];
    const plan = optimize(opps, 2);
    expect(plan.length).toBe(2);
  });

  it('handles double-day opportunities correctly', () => {
    const doubleOpp = {
      type: 'double',
      vacationDays: ['2027-05-07', '2027-05-08'],
      vacationCount: 2,
      totalFreeDays: 8,
      efficiency: 4.0,
      freeStart: '2027-05-06',
      freeEnd: '2027-05-13',
      description: '2-day bridge test',
    };
    const opps = [doubleOpp, makeOpp('2027-01-04', 4)];
    const plan = optimize(opps, 2);
    // Should take the double (2 days, 8 free) over single (1 day, 4 free) + another
    expect(plan.length).toBe(1);
    expect(plan[0].type).toBe('double');
  });

  it('skips double-day when only 1 vacation day available', () => {
    const doubleOpp = {
      type: 'double',
      vacationDays: ['2027-05-07', '2027-05-08'],
      vacationCount: 2,
      totalFreeDays: 8,
      efficiency: 4.0,
      freeStart: '2027-05-06',
      freeEnd: '2027-05-13',
      description: '2-day bridge test',
    };
    const opps = [doubleOpp, makeOpp('2027-01-04', 4)];
    const plan = optimize(opps, 1);
    expect(plan.length).toBe(1);
    expect(plan[0].type).toBe('single');
  });

  it('summarizes correctly', () => {
    const opps = [
      makeOpp('2027-05-07', 4),   // 1 day, 4 free
      makeOpp('2027-10-04', 3),   // 1 day, 3 free
    ];
    const plan = optimize(opps, 2);
    const totalFree = plan.reduce((s, o) => s + o.totalFreeDays, 0);
    const totalDays = plan.reduce((s, o) => s + o.vacationDaysUsed, 0);
    expect(totalFree).toBe(7);
    expect(totalDays).toBe(2);
  });
});
