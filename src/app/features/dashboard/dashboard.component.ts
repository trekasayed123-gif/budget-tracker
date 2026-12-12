import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { monthName } from '../../core/date-utils';
import { FinanceService } from '../../core/services/finance.service';
import { PeriodService } from '../../core/services/period.service';
import { SeedService } from '../../core/services/seed.service';
import { ToastService } from '../../core/services/toast.service';
import { TransactionService } from '../../core/services/transaction.service';

import { DonutChartComponent } from '../../shared/components/donut-chart.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { GoalCardComponent } from '../../shared/components/goal-card.component';
import { IconComponent } from '../../shared/components/icon.component';
import { LineChartComponent } from '../../shared/components/line-chart.component';
import { MonthPickerComponent } from '../../shared/components/month-picker.component';
import { ProgressComponent } from '../../shared/components/progress.component';
import { StatCardComponent } from '../../shared/components/stat-card.component';
import { TransactionsTableComponent } from '../../shared/components/transactions-table.component';
import { MoneyPipe } from '../../shared/pipes/money.pipe';
import { TransactionFormComponent } from '../forms/transaction-form.component';

@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink, StatCardComponent, LineChartComponent, DonutChartComponent, TransactionsTableComponent,
    ProgressComponent, GoalCardComponent, EmptyStateComponent, IconComponent, MonthPickerComponent,
    TransactionFormComponent, MoneyPipe, DecimalPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  protected readonly finance = inject(FinanceService);
  protected readonly period = inject(PeriodService);
  private readonly seed = inject(SeedService);
  private readonly toast = inject(ToastService);
  protected readonly txLoading = inject(TransactionService).loading;

  protected readonly range = signal(6);
  protected readonly showForm = signal(false);
  protected readonly seeding = signal(false);

  protected readonly monthLabel = computed(() => monthName(this.period.month()));

  protected readonly stats = computed(() => {
    const m = this.period.month();
    const prev = this.period.previous();
    const cur = this.finance.totals(m);
    const before = this.finance.totals(prev);
    const balance = this.finance.balanceAt(m);
    return {
      balance,
      balanceChange: this.finance.pct(balance, this.finance.balanceAt(prev)),
      income: cur.income,
      incomeChange: this.finance.pct(cur.income, before.income),
      expense: cur.expense,
      expenseChange: this.finance.pct(cur.expense, before.expense),
      net: cur.net,
      rate: this.finance.savingsRate(m),
      saved: this.finance.totalSaved(),
      savedChange: this.finance.savedChange(m),
    };
  });

  protected readonly series = computed(() => this.finance.series(this.range()));
  protected readonly categories = computed(() => this.finance.expensesByCategory(this.period.month(), 4));
  protected readonly recent = computed(() =>
    [...this.finance.transactions()]
      .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? 0) - (a.createdAt ?? 0))
      .slice(0, 5),
  );
  protected readonly budgetRows = computed(() =>
    [...this.finance.budgetRows(this.period.month())].sort((a, b) => b.percent - a.percent).slice(0, 3),
  );
  protected readonly goals = computed(() => this.finance.goals().slice(0, 3));
  protected readonly trend = computed(() => this.finance.series(12));

  protected setRange(e: Event): void {
    this.range.set(Number((e.target as HTMLSelectElement).value));
  }

  protected async loadSample(): Promise<void> {
    this.seeding.set(true);
    try {
      await this.seed.load();
      this.toast.success('Sample data added. Explore every page!');
    } catch {
      this.toast.error('Could not add sample data.');
    } finally {
      this.seeding.set(false);
    }
  }
}
