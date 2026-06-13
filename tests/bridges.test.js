// ============================================================================
// Tests for Brückentag detection
// ============================================================================

import { describe, it, expect, beforeAll } from 'vitest';
import { findBridgeOpportunities } from '../src/lib/bridges.js';
import { holidaySet, holidayCache } from '../src/lib/api.js';

// Embedded test data — Niedersachsen 2027
const NI_2027 = {
  Neujahrstag: { datum: '2027-01-01', hinweis: '' },
  Karfreitag: { datum: '2027-03-26', hinweis: '' },
  Ostermontag: { datum: '2027-03-29', hinweis: '' },
  'Tag der Arbeit': { datum: '2027-05-01', hinweis: '' },
  'Christi Himmelfahrt': { datum: '2027-05-06', hinweis: '' },
  Pfingstmontag: { datum: '2027-05-17', hinweis: '' },
  'Tag der Deutschen Einheit': { datum: '2027-10-03', hinweis: '' },
  Reformationstag: { datum: '2027-10-31', hinweis: '' },
  '1. Weihnachtstag': { datum: '2027-12-25', hinweis: '' },
  '2. Weihnachtstag': { datum: '2027-12-26', hinweis: '' },
};

// Bayern 2027 (mehr Feiertage)
const BY_2027 = {
  ...NI_2027,
  'Heilige Drei Könige': { datum: '2027-01-06', hinweis: '' },
  Fronleichnam: { datum: '2027-06-03', hinweis: '' },
  'Mariä Himmelfahrt': { datum: '2027-08-15', hinweis: '' },
  Allerheiligen: { datum: '2027-11-01', hinweis: '' },
  'Buß- und Bettag': { datum: '2027-11-17', hinweis: '' },
};

function setupHolidayData(year, state, data) {
  if (!holidayCache[year]) holidayCache[year] = {};
  if (!holidaySet[year]) holidaySet[year] = {};

  holidayCache[year][state] = data;
  holidaySet[year][state] = new Set();
  for (const name in data) {
    holidaySet[year][state].add(data[name].datum);
  }
}

beforeAll(() => {
  setupHolidayData(2027, 'NI', NI_2027);
  setupHolidayData(2027, 'BY', BY_2027);
});

describe('findBridgeOpportunities', () => {
  it('returns opportunities sorted by efficiency descending', () => {
    const opps = findBridgeOpportunities(2027, 'NI');
    expect(opps.length).toBeGreaterThan(0);

    // Verify sort order
    for (let i = 1; i < opps.length; i++) {
      expect(opps[i - 1].efficiency).toBeGreaterThanOrEqual(opps[i].efficiency - 0.01);
    }
  });

  it('every opportunity has efficiency >= 2', () => {
    const opps = findBridgeOpportunities(2027, 'NI');
    for (const opp of opps) {
      expect(opp.efficiency).toBeGreaterThanOrEqual(2);
    }
  });

  it('every opportunity has totalFreeDays >= vacationDays', () => {
    const opps = findBridgeOpportunities(2027, 'NI');
    for (const opp of opps) {
      expect(opp.totalFreeDays).toBeGreaterThanOrEqual(opp.vacationCount);
    }
  });

  it('returns more opportunities for BY (more holidays)', () => {
    const niOpps = findBridgeOpportunities(2027, 'NI');
    const byOpps = findBridgeOpportunities(2027, 'BY');
    expect(byOpps.length).toBeGreaterThan(niOpps.length);
  });

  it('Christi Himmelfahrt (Thu) + Fri = 4 free days for NI', () => {
    const opps = findBridgeOpportunities(2027, 'NI');

    // 2027-05-06 is a Thursday (Christi Himmelfahrt)
    // Taking Fri (2027-05-07) off should give 4 free days (Thu-Sun)
    // Efficiency should be 4.0
    const friMay7 = opps.find(o => o.vacationDays.includes('2027-05-07'));
    expect(friMay7).toBeDefined();
    expect(friMay7.totalFreeDays).toBeGreaterThanOrEqual(4);
  });

  it('each opportunity has valid date strings', () => {
    const opps = findBridgeOpportunities(2027, 'NI');
    for (const opp of opps) {
      expect(opp.vacationDays.length).toBe(opp.vacationCount);
      for (const d of opp.vacationDays) {
        expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
      expect(opp.freeStart).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(opp.freeEnd).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(opp.description).toBeTruthy();
    }
  });

  it('returns empty array for state without data', () => {
    const opps = findBridgeOpportunities(2027, 'XX');
    expect(opps).toEqual([]);
  });

  it('returns empty array for year without data', () => {
    const opps = findBridgeOpportunities(2099, 'NI');
    expect(opps).toEqual([]);
  });
});
