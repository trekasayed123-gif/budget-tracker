import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { daysLeftInMonth, monthName } from '../../core/date-utils';
import { Budget } from '../../core/models';
import { BudgetService } from '../../core/services/budget.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { FinanceService } from '../../core/services/finance.service';
import { PeriodService } from '../../core/services/period.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { IconComponent } from '../../shared/components/icon.component';
import { MonthPickerComponent } from '../../shared/components/month-picker.component';
import { ProgressComponent } from '../../shared/components/progress.component';
import { RowMenuComponent } from '../../shared/components/row-menu.component';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';
import { MoneyPipe } from '../../shared/pipes/money.pipe';
import { BudgetFormComponent } from '../forms/budget-form.component';

@Component({
  selector: 'app-budgets',
  imports: [IconComponent, MonthPickerComponent, ProgressComponent, RowMenuComponent, EmptyStateComponent, BudgetFormComponent, MoneyPipe, InitialsPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './budgets.component.html',
})
export class BudgetsComponent {
  private readonly finance = inject(FinanceService);
  private readonly service = inject(BudgetService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);
  protected readonly period = inject(PeriodService);

  protected readonly form = signal<{ budget: Budget | null } | null>(null);
  protected readonly copying = signal(false);

  protected readonly rows = computed(() => this.finance.budgetRows(this.period.month()));
  protected readonly previousCount = computed(() => this.service.all().filter((b) => b.month === this.period.previous()).length);

  protected readonly summary = computed(() => {
    const rows = this.rows();
    const limit = rows.reduce((s, r) => s + r.limit, 0);
    const spent = rows.reduce((s, r) => s + r.spent, 0);
    const income = this.finance.totals(this.period.month()).income;
    return {
      limit, spent,
      remaining: limit - spent,
      percent: limit ? Math.round((spent / limit) * 100) : 0,
      tone: this.finance.tone(limit ? Math.round((spent / limit) * 100) : 0),
      income,
      unallocated: income - limit,
      unbudgeted: this.finance.unbudgetedSpend(this.period.month()),
    };
  });

  protected readonly daysLeft = computed(() => daysLeftInMonth(this.period.month()));
  protected readonly monthShort = computed(() => monthName(this.period.month()));

  protected async remove(b: Budget): Promise<void> {
    const ok = await this.confirm.ask({ title: 'Delete budget?', message: `The ${b.category} budget for ${this.period.label()} will be removed. Your expenses are not affected.`, confirmText: 'Delete', danger: true });
    if (!ok) return;
    try {
      await this.service.remove(b.id);
      this.toast.success('Budget deleted.');
    } catch {
      this.toast.error('Could not delete the budget.');
    }
  }

  /** Copies last month's categories and limits into the selected month. */
  protected async copyPrevious(): Promise<void> {
    const existing = new Set(this.rows().map((r) => r.budget.category));
    const toCopy = this.service.all().filter((b) => b.month === this.period.previous() && !existing.has(b.category));
    if (!toCopy.length) { this.toast.show('Nothing new to copy from last month.', 'info'); return; }
    this.copying.set(true);
    try {
      await Promise.all(toCopy.map((b) => this.service.add({ category: b.category, limit: b.limit, month: this.period.month() })));
      this.toast.success(`Copied ${toCopy.length} budget${toCopy.length > 1 ? 's' : ''} from last month.`);
    } catch {
      this.toast.error('Could not copy budgets.');
    } finally {
      this.copying.set(false);
    }
  }
}
