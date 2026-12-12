export const pad = (n: number) => String(n).padStart(2, '0');

export function toIso(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export const todayIso = () => toIso(new Date());
export const currentMonth = () => todayIso().slice(0, 7);

export function monthDate(key: string): Date {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1);
}
export function addMonths(key: string, n: number): string {
  const d = monthDate(key);
  d.setMonth(d.getMonth() + n);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}
/** Months ending at `endKey` (inclusive), oldest first. */
export function monthRange(endKey: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addMonths(endKey, i - count + 1));
}
export function monthName(key: string, style: 'long' | 'short' = 'long'): string {
  return new Intl.DateTimeFormat('en-US', { month: style }).format(monthDate(key));
}
export function monthYear(key: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(monthDate(key));
}
export function daysLeftInMonth(key: string): number {
  const now = new Date();
  const d = monthDate(key);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  if (key !== currentMonth()) return key > currentMonth() ? last : 0;
  return last - now.getDate();
}
/** Whole months between today and an ISO date (minimum 1). */
export function monthsUntil(iso: string): number {
  const now = new Date();
  const t = new Date(iso + 'T00:00:00');
  const diff = (t.getFullYear() - now.getFullYear()) * 12 + (t.getMonth() - now.getMonth());
  return Math.max(1, diff);
}
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    .format(new Date(iso + 'T00:00:00'));
}
export function formatMonthYearShort(iso: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' })
    .format(new Date(iso + 'T00:00:00'));
}
