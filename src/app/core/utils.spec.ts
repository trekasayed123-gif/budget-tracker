import { describe, expect, it } from 'vitest';
import { addMonths, monthRange } from './date-utils';
import { formatMoney } from './format';
import { InitialsPipe } from '../shared/pipes/initials.pipe';

describe('utils', () => {
  it('adds months across year boundaries', () => {
    expect(addMonths('2025-12', 1)).toBe('2026-01');
    expect(addMonths('2025-01', -1)).toBe('2024-12');
  });
  it('builds a month range ending at the given month', () => {
    expect(monthRange('2025-03', 3)).toEqual(['2025-01', '2025-02', '2025-03']);
  });
  it('formats money with sign', () => {
    expect(formatMoney(-20, 'USD', 'sign')).toBe('-$20.00');
    expect(formatMoney(1234.5, 'USD', 'whole')).toBe('$1,235');
  });
  it('makes initials', () => {
    expect(new InitialsPipe().transform('Whole Foods Market')).toBe('WF');
    expect(new InitialsPipe().transform('Netflix')).toBe('N');
  });
});
