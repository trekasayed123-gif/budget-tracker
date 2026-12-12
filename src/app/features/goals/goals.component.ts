import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { monthsUntil } from '../../core/date-utils';
import { Goal } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { FinanceService } from '../../core/services/finance.service';
import { GoalService } from '../../core/services/goal.service';
import { PeriodService } from '../../core/services/period.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { GoalCardComponent } from '../../shared/components/goal-card.component';
import { IconComponent } from '../../shared/components/icon.component';
import { MoneyPipe } from '../../shared/pipes/money.pipe';
import { AddMoneyFormComponent } from '../forms/add-money-form.component';
import { GoalFormComponent } from '../forms/goal-form.component';

@Component({
  selector: 'app-goals',
  imports: [IconComponent, GoalCardComponent, EmptyStateComponent, GoalFormComponent, AddMoneyFormComponent, MoneyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './goals.component.html',
})
export class GoalsComponent {
  private readonly finance = inject(FinanceService);
  private readonly service = inject(GoalService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);
  private readonly period = inject(PeriodService);

  protected readonly goals = this.finance.goals;
  protected readonly loading = this.service.loading;
  protected readonly form = signal<{ goal: Goal | null } | null>(null);
  protected readonly money = signal<Goal | null>(null);
  protected readonly showPlan = signal(false);

  protected readonly totals = computed(() => ({
    saved: this.finance.totalSaved(),
    paid: this.goals().filter((g) => g.kind === 'debt').reduce((s, g) => s + g.saved, 0),
    active: this.goals().filter((g) => g.saved < g.target).length,
    count: this.goals().length,
  }));

  /** monthly amount each unfinished goal needs to reach its date */
  protected readonly plan = computed(() =>
    this.goals()
      .filter((g) => g.saved < g.target)
      .map((g) => ({ goal: g, perMonth: (g.target - g.saved) / monthsUntil(g.targetDate), months: monthsUntil(g.targetDate) })),
  );

  protected readonly insight = computed(() => {
    const needed = this.plan().reduce((s, p) => s + p.perMonth, 0);
    const done = this.goals().reduce(
      (s, g) => s + (g.deposits ?? []).filter((d) => d.date.startsWith(this.period.month())).reduce((a, d) => a + d.amount, 0),
      0,
    );
    if (!needed) return null;
    const diff = done - needed;
    return { needed, done, diff, ahead: diff >= 0 };
  });

  protected async remove(g: Goal): Promise<void> {
    const ok = await this.confirm.ask({ title: 'Delete goal?', message: `"${g.name}" and its progress will be removed permanently.`, confirmText: 'Delete', danger: true });
    if (!ok) return;
    try {
      await this.service.remove(g.id);
      this.toast.success('Goal deleted.');
    } catch {
      this.toast.error('Could not delete the goal.');
    }
  }
}
