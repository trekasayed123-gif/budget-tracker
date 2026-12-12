export function formatMoney(value: number, currency: string, mode: 'full' | 'whole' | 'sign' = 'full'): string {
  const decimals = mode === 'whole' ? 0 : 2;
  const text = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(value));
  if (mode === 'sign') return `${value < 0 ? '-' : '+'}${text}`;
  return value < 0 ? `-${text}` : text;
}

export function formatCompact(value: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
