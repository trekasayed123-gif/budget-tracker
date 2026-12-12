import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { monthName } from '../../core/date-utils';
import { Transaction, TxType } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { FinanceService } from '../../core/services/finance.service';
import { PeriodService } from '../../core/services/period.service';
import { ToastService } from '../../core/services/toast.service';
import { TransactionService } from '../../core/services/transaction.service';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { IconComponent } from '../../shared/components/icon.component';
import { MonthPickerComponent } from '../../shared/components/month-picker.component';
import { ProgressComponent } from '../../shared/components/progress.component';
import { RowMenuComponent } from '../../shared/components/row-menu.component';
import { FriendlyDatePipe } from '../../shared/pipes/friendly-date.pipe';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';
import { MoneyPipe } from '../../shared/pipes/money.pipe';
import { TransactionFormComponent } from '../forms/transaction-form.component';

/** One component powers both the Expenses and the Income page (route data: type). */
@Component({
  selector: 'app-finance-list',
  imports: [
    IconComponent, MonthPickerComponent, EmptyStateComponent, ProgressComponent, RowMenuComponent,
    TransactionFormComponent, MoneyPipe, InitialsPipe, FriendlyDatePipe, DecimalPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './finance-list.component.html',
})
export class FinanceListComponent {
  private readonly finance = inject(FinanceService);
  private readonly service = inject(TransactionService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);
  protected readonly period = inject(PeriodService);

  /** comes from the route's `data: { type }` (withComponentInputBinding) */
  readonly type = input<TxType>('expense');
  protected readonly loading = this.service.loading;

  protected readonly form = signal<{ tx: Transaction | null } | null>(null);
  protected readonly categoryFilter = signal('');

  protected readonly isExpense = computed(() => this.type() === 'expense');
  protected readonly noun = computed(() => (this.isExpense() ? 'expense' : 'income'));

  protected readonly rows = computed(() =>
    this.finance
      .monthTransactions(this.period.month())
      .filter((t) => t.type === this.type() && (!this.categoryFilter() || t.category === this.categoryFilter()))
      .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? 0) - (a.createdAt ?? 0)),
  );

  protected readonly options = computed(() => {
    const set = new Set(this.finance.monthTransactions(this.period.month()).filter((t) => t.type === this.type()).map((t) => t.category));
    return [...set].sort();
  });

  protected readonly total = computed(() => {
    const t = this.finance.totals(this.period.month());
    return this.isExpense() ? t.expense : t.income;
  });

  protected readonly caption = computed(() => {
    const cur = this.finance.totals(this.period.month());
    const prev = this.finance.totals(this.period.previous());
    if (this.isExpense()) {
      const share = cur.income > 0 ? (cur.expense / cur.income) * 100 : null;
      return share === null ? 'Total spent this month' : `Total spent this month · ${share.toFixed(1)}% of income`;
    }
    const change = this.finance.pct(cur.income, prev.income);
    return change === null ? 'Total earned this month' : `Total earned this month · ${Math.abs(change).toFixed(1)}% ${change >= 0 ? 'increase' : 'decrease'}`;
  });

  protected readonly shares = computed(() =>
    this.isExpense() ? this.finance.expensesByCategory(this.period.month()) : this.finance.incomeBySource(this.period.month()),
  );

  protected readonly eyebrow = computed(() => `${monthName(this.period.month()).toUpperCase()} ${this.period.month().slice(0, 4)}`);

  protected onFilter(e: Event) { this.categoryFilter.set((e.target as HTMLSelectElement).value); }

  protected async remove(tx: Transaction): Promise<void> {
    const ok = await this.confirm.ask({ title: `Delete this ${this.noun()}?`, message: `"${tx.description}" will be removed permanently.`, confirmText: 'Delete', danger: true });
    if (!ok) return;
    try {
      await this.service.remove(tx.id);
      this.toast.success(`${this.isExpense() ? 'Expense' : 'Income'} deleted.`);
    } catch {
      this.toast.error('Could not delete. Please try again.');
    }
  }
}
