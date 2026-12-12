export type TxType = 'income' | 'expense';
export type Frequency = 'weekly' | 'monthly' | 'yearly';
export type Tone = '' | 'warning' | 'danger';

export interface Transaction {
  id: string;
  type: TxType;
  description: string;
  amount: number;
  category: string;
  /** ISO date `yyyy-MM-dd` */
  date: string;
  recurring: boolean;
  frequency?: Frequency;
  createdAt?: number;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  /** `yyyy-MM` */
  month: string;
  createdAt?: number;
}

export interface GoalDeposit {
  date: string;
  amount: number;
}

export interface Goal {
  id: string;
  name: string;
  /** `saving` = save up for something, `debt` = pay a debt off */
  kind: 'saving' | 'debt';
  target: number;
  saved: number;
  targetDate: string;
  deposits: GoalDeposit[];
  createdAt?: number;
}

export interface NotificationPrefs {
  email: boolean;
  push: boolean;
  weekly: boolean;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  currency: string;
  timeZone: string;
  /** small data-URL avatar (kept in Firestore, so no Storage bucket is needed) */
  photoURL: string;
  /** budget usage (%) at which a category turns "warning" */
  alertThreshold: number;
  notifications: NotificationPrefs;
}

export interface AppUser {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  /** false when the account only uses Google sign-in */
  hasPassword: boolean;
}

export interface BudgetRow {
  budget: Budget;
  spent: number;
  limit: number;
  percent: number;
  remaining: number;
  tone: Tone;
}
