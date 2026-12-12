import { Injectable, inject } from '@angular/core';
import { addMonths, currentMonth, pad, toIso } from '../date-utils';
import { BudgetService } from './budget.service';
import { GoalService } from './goal.service';
import { TransactionService } from './transaction.service';
import { Transaction } from '../models';

/** Fills a fresh account with realistic sample data so every screen can be demoed. */
@Injectable({ providedIn: 'root' })
export class SeedService {
  private readonly tx = inject(TransactionService);
  private readonly budgets = inject(BudgetService);
  private readonly goals = inject(GoalService);

  async load(): Promise<void> {
    const now = currentMonth();
    const today = new Date();
    const jobs: Promise<unknown>[] = [];
    const day = (month: string, d: number) => {
      const [y, m] = month.split('-').map(Number);
      const last = new Date(y, m, 0).getDate();
      return `${month}-${pad(Math.min(d, last))}`;
    };
    const rows = (month: string, i: number): Omit<Transaction, 'id'>[] => [
      { type: 'income', description: 'Salary Deposit', category: 'Salary', amount: 5800 + i * 40, date: day(month, 1), recurring: true, frequency: 'monthly' },
      { type: 'income', description: i % 2 ? 'Design Project' : 'Logo Commission', category: 'Freelance', amount: 600 + i * 120, date: day(month, 12), recurring: false },
      { type: 'expense', description: 'Apartment Rent', category: 'Housing', amount: 1850, date: day(month, 2), recurring: true, frequency: 'monthly' },
      { type: 'expense', description: 'Whole Foods Market', category: 'Groceries', amount: 120 + ((i * 37) % 60), date: day(month, 5), recurring: false },
      { type: 'expense', description: 'Carrefour', category: 'Groceries', amount: 210 + ((i * 53) % 80), date: day(month, 14), recurring: false },
      { type: 'expense', description: 'Netflix', category: 'Entertainment', amount: 22.99, date: day(month, 16), recurring: true, frequency: 'monthly' },
      { type: 'expense', description: 'Cinema Night', category: 'Entertainment', amount: 40 + ((i * 29) % 90), date: day(month, 20), recurring: false },
      { type: 'expense', description: 'Shell Station', category: 'Transportation', amount: 60 + ((i * 17) % 40), date: day(month, 9), recurring: false },
      { type: 'expense', description: 'La Tavola', category: 'Dining out', amount: 70 + ((i * 41) % 120), date: day(month, 11), recurring: false },
      { type: 'expense', description: 'Electricity & Water', category: 'Utilities', amount: 95 + ((i * 13) % 30), date: day(month, 7), recurring: true, frequency: 'monthly' },
    ];
    for (let i = 5; i >= 0; i--) {
      const month = addMonths(now, -i);
      for (const r of rows(month, 5 - i)) {
        // don't create future-dated rows in the current month
        if (r.date <= toIso(today)) jobs.push(this.tx.add(r));
      }
    }
    const limits: [string, number][] = [['Housing', 2000], ['Groceries', 550], ['Dining out', 250], ['Entertainment', 120], ['Transportation', 200], ['Utilities', 150]];
    for (const [category, limit] of limits) jobs.push(this.budgets.add({ category, limit, month: now }));

    const nextYear = `${today.getFullYear() + 1}-${pad(today.getMonth() + 1)}-01`;
    const inSix = toIso(new Date(today.getFullYear(), today.getMonth() + 6, 1));
    jobs.push(
      this.goals.add({ name: 'Emergency Fund', kind: 'saving', target: 12000, saved: 8400, targetDate: nextYear, deposits: [{ date: toIso(today), amount: 450 }] }),
      this.goals.add({ name: 'Japan Trip', kind: 'saving', target: 5000, saved: 3250, targetDate: inSix, deposits: [{ date: toIso(today), amount: 300 }] }),
      this.goals.add({ name: 'Student Loan', kind: 'debt', target: 6000, saved: 2100, targetDate: nextYear, deposits: [] }),
    );
    await Promise.all(jobs);
  }
}
