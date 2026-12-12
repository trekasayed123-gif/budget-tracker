import { Injectable, computed, inject } from '@angular/core';
import { addMonths, monthName, monthRange } from '../date-utils';
import { BudgetRow, Tone, Transaction } from '../models';
import { BudgetService } from './budget.service';
import { GoalService } from './goal.service';
import { PeriodService } from './period.service';
import { ProfileService } from './profile.service';
import { TransactionService } from './transaction.service';

export interface CategoryShare { label: string; value: number; percent: number }

/** All derived numbers (totals, series, budget progress…) live here so components stay thin. */
@Injectable({ providedIn: 'root' })
export class FinanceService {
  private readonly txService = inject(TransactionService);
  private readonly budgetService = inject(BudgetService);
  private readonly goalService = inject(GoalService);
  private readonly period = inject(PeriodService);
  private readonly profile = inject(ProfileService);

  readonly transactions = this.txService.all;
  readonly budgets = this.budgetService.all;
  readonly goals = this.goalService.all;

  private readonly byMonth = computed(() => {
    const map = new Map<string, { income: number; expense: number }>();
    for (const t of this.transactions()) {
      const key = t.date.slice(0, 7);
      const row = map.get(key) ?? { income: 0, expense: 0 };
      row[t.type] += t.amount;
      map.set(key, row);
    }
    return map;
  });

  readonly savingGoals = computed(() => this.goals().filter((g) => g.kind === 'saving'));
  readonly totalSaved = computed(() => this.savingGoals().reduce((s, g) => s + g.saved, 0));
  readonly hasData = computed(() => this.transactions().length > 0 || this.budgets().length > 0 || this.goals().length > 0);

  totals(month: string) {
    const v = this.byMonth().get(month) ?? { income: 0, expense: 0 };
    return { income: v.income, expense: v.expense, net: v.income - v.expense };
  }

  savingsRate(month: string): number {
    const t = this.totals(month);
    return t.income > 0 ? (t.net / t.income) * 100 : 0;
  }

  monthTransactions(month: string): Transaction[] {
    return this.transactions().filter((t) => t.date.startsWith(month));
  }

  /** Income minus expenses of every month up to and including `month`. */
  balanceAt(month: string): number {
    let sum = 0;
    for (const [key, v] of this.byMonth()) if (key <= month) sum += v.income - v.expense;
    return sum;
  }

  /** Percent change, or null when there is nothing to compare against. */
  pct(current: number, previous: number): number | null {
    if (!previous) return null;
    return ((current - previous) / Math.abs(previous)) * 100;
  }

  depositsIn(month: string): number {
    return this.savingGoals().reduce(
      (s, g) => s + (g.deposits ?? []).filter((d) => d.date.startsWith(month)).reduce((a, d) => a + d.amount, 0),
      0,
    );
  }

  savedChange(month: string): number | null {
    const deposits = this.depositsIn(month);
    return this.pct(this.totalSaved(), this.totalSaved() - deposits);
  }

  private share(map: Map<string, number>, topN?: number): CategoryShare[] {
    const total = [...map.values()].reduce((a, b) => a + b, 0);
    let rows = [...map.entries()].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value, percent: total ? (value / total) * 100 : 0 }));
    if (topN && rows.length > topN) {
      const rest = rows.slice(topN);
      const value = rest.reduce((s, r) => s + r.value, 0);
      rows = [...rows.slice(0, topN), { label: 'Other', value, percent: total ? (value / total) * 100 : 0 }];
    }
    return rows;
  }

  expensesByCategory(month: string, topN?: number): CategoryShare[] {
    const map = new Map<string, number>();
    for (const t of this.monthTransactions(month)) if (t.type === 'expense') map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
    return this.share(map, topN);
  }

  incomeBySource(month: string): CategoryShare[] {
    const map = new Map<string, number>();
    for (const t of this.monthTransactions(month)) if (t.type === 'income') map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
    return this.share(map);
  }

  /** Monthly income/expense series for the `count` months ending at `end`. */
  series(count: number, end = this.period.month()) {
    const months = monthRange(end, count);
    return {
      months,
      labels: months.map((m) => monthName(m, 'short')),
      income: months.map((m) => this.totals(m).income),
      expenses: months.map((m) => this.totals(m).expense),
      net: months.map((m) => this.totals(m).net),
    };
  }

  tone(percent: number): Tone {
    if (percent >= 100) return 'danger';
    if (percent >= this.profile.profile().alertThreshold) return 'warning';
    return '';
  }

  budgetRows(month: string): BudgetRow[] {
    const spentBy = new Map<string, number>();
    for (const t of this.monthTransactions(month)) if (t.type === 'expense') spentBy.set(t.category, (spentBy.get(t.category) ?? 0) + t.amount);
    return this.budgets()
      .filter((b) => b.month === month)
      .map((budget) => {
        const spent = spentBy.get(budget.category) ?? 0;
        const percent = budget.limit > 0 ? Math.round((spent / budget.limit) * 100) : 0;
        return { budget, spent, limit: budget.limit, percent, remaining: budget.limit - spent, tone: this.tone(percent) };
      })
      .sort((a, b) => b.limit - a.limit);
  }

  /** Spending in categories that have no budget this month. */
  unbudgetedSpend(month: string): number {
    const budgeted = new Set(this.budgets().filter((b) => b.month === month).map((b) => b.category));
    return this.monthTransactions(month).filter((t) => t.type === 'expense' && !budgeted.has(t.category)).reduce((s, t) => s + t.amount, 0);
  }

  /** Share of budgets (over the last `count` months) that stayed within their limit. */
  budgetAccuracy(count: number, end = this.period.month()): number | null {
    let total = 0;
    let ok = 0;
    for (const m of monthRange(end, count)) {
      for (const row of this.budgetRows(m)) {
        total++;
        if (row.spent <= row.limit) ok++;
      }
    }
    return total ? (ok / total) * 100 : null;
  }

  previousMonth(month = this.period.month()) { return addMonths(month, -1); }
}
