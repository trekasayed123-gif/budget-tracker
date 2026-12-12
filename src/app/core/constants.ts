export const EXPENSE_CATEGORIES = [
  'Housing', 'Groceries', 'Dining out', 'Entertainment', 'Transportation',
  'Utilities', 'Health', 'Shopping', 'Education', 'Other',
];

export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investments', 'Gifts', 'Other'];

export const CURRENCIES = [
  { code: 'USD', label: 'USD — US Dollar' },
  { code: 'EUR', label: 'EUR — Euro' },
  { code: 'GBP', label: 'GBP — Pound Sterling' },
  { code: 'EGP', label: 'EGP — Egyptian Pound' },
  { code: 'SAR', label: 'SAR — Saudi Riyal' },
  { code: 'AED', label: 'AED — UAE Dirham' },
];

export const TIME_ZONES = [
  'Africa/Cairo', 'Europe/London', 'Europe/Paris', 'Asia/Riyadh', 'Asia/Dubai',
  'America/New_York', 'America/Chicago', 'America/Los_Angeles', 'Asia/Tokyo',
];

export const FREQUENCIES = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
] as const;

export const DEFAULT_ALERT_THRESHOLD = 80;
