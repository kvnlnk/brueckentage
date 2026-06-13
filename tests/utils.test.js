// ============================================================================
// Tests for date utilities
// ============================================================================

import { describe, it, expect } from 'vitest';
import {
  parseDate,
  dateStr,
  isWeekend,
  dayName,
  formatDayNameWithDate,
  formatDateRange,
  addDays,
  DAY_NAMES,
} from '../src/lib/utils.js';

describe('parseDate', () => {
  it('parses YYYY-MM-DD into a Date', () => {
    const d = parseDate('2027-05-14');
    expect(d.getFullYear()).toBe(2027);
    expect(d.getMonth()).toBe(4);  // 0-indexed
    expect(d.getDate()).toBe(14);
  });
});

describe('dateStr', () => {
  it('formats date components to YYYY-MM-DD', () => {
    expect(dateStr(2027, 0, 1)).toBe('2027-01-01');   // January
    expect(dateStr(2027, 11, 31)).toBe('2027-12-31');  // December
    expect(dateStr(2026, 2, 8)).toBe('2026-03-08');    // March
  });
});

describe('isWeekend', () => {
  it('returns true for Saturday (2027-01-02 is a Saturday)', () => {
    expect(isWeekend(2027, 0, 2)).toBe(true);
  });

  it('returns true for Sunday (2027-01-03 is a Sunday)', () => {
    expect(isWeekend(2027, 0, 3)).toBe(true);
  });

  it('returns false for Monday (2027-01-04 is a Monday)', () => {
    expect(isWeekend(2027, 0, 4)).toBe(false);
  });

  it('returns false for a regular Wednesday', () => {
    expect(isWeekend(2027, 4, 12)).toBe(false);
  });
});

describe('dayName', () => {
  it('returns "Mo" for Monday', () => {
    expect(dayName(2027, 0, 4)).toBe('Mo'); // 2027-01-04 is Monday
  });

  it('returns "So" for Sunday', () => {
    expect(dayName(2027, 0, 3)).toBe('So'); // 2027-01-03 is Sunday
  });

  it('returns "Sa" for Saturday', () => {
    expect(dayName(2027, 0, 2)).toBe('Sa'); // 2027-01-02 is Saturday
  });
});

describe('addDays', () => {
  it('adds days to a date string', () => {
    expect(addDays('2027-01-01', 1)).toBe('2027-01-02');
    expect(addDays('2027-12-31', 1)).toBe('2028-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  });
});

describe('formatDateRange', () => {
  it('formats same month range', () => {
    expect(formatDateRange('2027-04-03', '2027-04-05')).toMatch('3.');
  });

  it('formats cross-month range', () => {
    const result = formatDateRange('2027-04-28', '2027-05-04');
    expect(result).toContain('April');
    expect(result).toContain('Mai');
  });
});
