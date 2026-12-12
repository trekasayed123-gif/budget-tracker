import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../core/constants';
import { monthYear } from '../../core/date-utils';
import { Transaction, TxType } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { ExportService } from '../../core/services/export.service';
import { FinanceService } from '../../core/services/finance.service';
import { PeriodService } from '../../core/services/period.service';
import { ToastService } from '../../core/services/toast.service';
import { TransactionService } from '../../core/services/transaction.service';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { IconComponent } from '../../shared/components/icon.component';
import { MonthPickerComponent } from '../../shared/components/month-picker.component';
import { StatCardComponent } from '../../shared/components/stat-card.component';
import { TransactionsTableComponent } from '../../shared/components/transactions-table.component';
import { MoneyPipe } from '../../shared/pipes/money.pipe';
import { TransactionFormComponent } from '../forms/transaction-form.component';

const PAGE_SIZE = 8;

@Component({
  selector: 'app-transactions',
  imports: [
    IconComponent, StatCardComponent, TransactionsTableComponent, EmptyStateComponent,
    MonthPickerComponent, TransactionFormComponent, MoneyPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './transactions.component.html',
})
export class TransactionsComponent {
  private readonly finance = inject(FinanceService);
  private readonly service = inject(TransactionService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);
  private readonly exporter = inject(ExportService);
  protected readonly period = inject(PeriodService);

  /** bound from the `?q=` query parameter (set by the header search box) */
  readonly q = input<string>('');

  protected readonly search = signal('');
  protected readonly category = signal('');
  protected readonly type = signal<'' | TxType>('');
  protected readonly page = signal(0);
  protected readonly form = signal<{ tx: Transaction | null } | null>(null);
  protected readonly loading = this.service.loading;
  protected readonly error = this.service.error;

  protected readonly categories = [...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])].sort();

  constructor() {
    effect(() => this.search.set(this.q() ?? ''));
  }

  private readonly inMonth = computed(() => this.finance.monthTransactions(this.period.month()));

  protected readonly filtered = computed(() => {
    const s = this.search().trim().toLowerCase();
    const c = this.category();
    const t = this.type();
    return this.inMonth()
      .filter((x) => (!t || x.type === t) && (!c || x.category === c) && (!s || x.description.toLowerCase().includes(s) || x.category.toLowerCase().includes(s)))
      .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? 0) - (a.createdAt ?? 0));
  });

  protected readonly pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / PAGE_SIZE)));
  protected readonly current = computed(() => Math.min(this.page(), this.pages() - 1));
  protected readonly visible = computed(() => this.filtered().slice(this.current() * PAGE_SIZE, (this.current() + 1) * PAGE_SIZE));
  protected readonly pageNumbers = computed(() => Array.from({ length: this.pages() }, (_, i) => i));
  protected readonly range = computed(() => {
    const total = this.filtered().length;
    return total ? `Showing ${this.current() * PAGE_SIZE + 1}–${Math.min(total, (this.current() + 1) * PAGE_SIZE)} of ${total}` : 'No results';
  });

  protected readonly stats = computed(() => {
    const cur = this.finance.totals(this.period.month());
    const prev = this.finance.totals(this.period.previous());
    const prevCount = this.finance.monthTransactions(this.period.previous()).length;
    return {
      count: this.inMonth().length,
      countChange: this.finance.pct(this.inMonth().length, prevCount),
      income: cur.income,
      incomeChange: this.finance.pct(cur.income, prev.income),
      expense: cur.expense,
      expenseChange: this.finance.pct(cur.expense, prev.expense),
    };
  });

  protected readonly monthLabel = computed(() => monthYear(this.period.month()));
  protected readonly hasFilters = computed(() => !!(this.search() || this.category() || this.type()));

  protected onSearch(e: Event) { this.search.set((e.target as HTMLInputElement).value); this.page.set(0); }
  protected onCategory(e: Event) { this.category.set((e.target as HTMLSelectElement).value); this.page.set(0); }
  protected onType(e: Event) { this.type.set((e.target as HTMLSelectElement).value as '' | TxType); this.page.set(0); }
  protected clearFilters() { this.search.set(''); this.category.set(''); this.type.set(''); this.page.set(0); }

  protected async remove(tx: Transaction): Promise<void> {
    const ok = await this.confirm.ask({ title: 'Delete transaction?', message: `"${tx.description}" will be removed permanently.`, confirmText: 'Delete', danger: true });
    if (!ok) return;
    try {
      await this.service.remove(tx.id);
      this.toast.success('Transaction deleted.');
    } catch {
      this.toast.error('Could not delete the transaction.');
    }
  }

  protected exportCsv(): void {
    const rows: (string | number)[][] = [['Date', 'Description', 'Type', 'Category', 'Amount', 'Recurring']];
    for (const t of this.filtered()) rows.push([t.date, t.description, t.type, t.category, t.amount, t.recurring ? t.frequency ?? 'yes' : 'no']);
    this.exporter.downloadCsv(`transactions-${this.period.month()}.csv`, rows);
  }
}
