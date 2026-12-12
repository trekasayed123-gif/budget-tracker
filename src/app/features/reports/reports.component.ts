import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { formatMonthYearShort, monthName, monthYear } from '../../core/date-utils';
import { formatMoney } from '../../core/format';
import { ExportService } from '../../core/services/export.service';
import { FinanceService } from '../../core/services/finance.service';
import { PeriodService } from '../../core/services/period.service';
import { ProfileService } from '../../core/services/profile.service';
import { BarChartComponent } from '../../shared/components/bar-chart.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { IconComponent } from '../../shared/components/icon.component';
import { LineChartComponent } from '../../shared/components/line-chart.component';
import { MonthPickerComponent } from '../../shared/components/month-picker.component';
import { ProgressComponent } from '../../shared/components/progress.component';
import { StatCardComponent } from '../../shared/components/stat-card.component';
import { MoneyPipe } from '../../shared/pipes/money.pipe';

type Tab = 'overview' | 'cashflow' | 'budgets' | 'savings';

@Component({
  selector: 'app-reports',
  imports: [
    IconComponent, StatCardComponent, LineChartComponent, BarChartComponent, MonthPickerComponent,
    ProgressComponent, EmptyStateComponent, MoneyPipe, DecimalPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reports.component.html',
})
export class ReportsComponent {
  private readonly finance = inject(FinanceService);
  private readonly exporter = inject(ExportService);
  private readonly profile = inject(ProfileService);
  protected readonly period = inject(PeriodService);

  protected readonly tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' }, { id: 'cashflow', label: 'Cash flow' },
    { id: 'budgets', label: 'Budgets' }, { id: 'savings', label: 'Savings' },
  ];
  protected readonly tab = signal<Tab>('overview');
  protected readonly months = signal(6);

  protected readonly series = computed(() => this.finance.series(this.months()));
  protected readonly trend = computed(() => this.finance.series(12));
  protected readonly trendTitles = computed(() => {
    const cur = this.profile.currency();
    const t = this.trend();
    return t.months.map((m, i) => `${monthYear(m)}: ${formatMoney(t.net[i], cur)}`);
  });
  protected readonly rangeLabel = computed(() => {
    const m = this.series().months;
    return `${formatMonthYearShort(m[0] + '-01')} – ${formatMonthYearShort(m[m.length - 1] + '-01')}`;
  });

  protected readonly summary = computed(() => {
    const s = this.series();
    const income = s.income.reduce((a, b) => a + b, 0);
    const expense = s.expenses.reduce((a, b) => a + b, 0);
    const prevEnd = this.finance.previousMonth(s.months[0]);
    const prev = this.finance.series(this.months(), prevEnd);
    const prevNet = prev.income.reduce((a, b) => a + b, 0) - prev.expenses.reduce((a, b) => a + b, 0);
    const prevIncome = prev.income.reduce((a, b) => a + b, 0);
    const rate = income > 0 ? ((income - expense) / income) * 100 : 0;
    const prevRate = prevIncome > 0 ? ((prevIncome - prev.expenses.reduce((a, b) => a + b, 0)) / prevIncome) * 100 : null;
    return {
      net: income - expense,
      netChange: this.finance.pct(income - expense, prevNet),
      rate,
      rateChange: prevRate === null ? null : rate - prevRate,
      accuracy: this.finance.budgetAccuracy(this.months()),
    };
  });

  protected readonly cashRows = computed(() => {
    const s = this.series();
    return s.months.map((m, i) => ({
      label: `${monthName(m)} ${m.slice(0, 4)}`,
      income: s.income[i], expense: s.expenses[i], net: s.net[i],
      rate: s.income[i] > 0 ? (s.net[i] / s.income[i]) * 100 : 0,
    })).reverse();
  });

  protected readonly variance = computed(() => this.finance.budgetRows(this.period.month()));
  protected readonly varianceTotals = computed(() => {
    const v = this.variance();
    return { limit: v.reduce((s, r) => s + r.limit, 0), spent: v.reduce((s, r) => s + r.spent, 0) };
  });

  protected readonly goals = this.finance.goals;
  protected readonly savings = computed(() => ({
    saved: this.finance.totalSaved(),
    target: this.finance.savingGoals().reduce((s, g) => s + g.target, 0),
    thisMonth: this.finance.depositsIn(this.period.month()),
  }));

  protected readonly hasData = this.finance.hasData;

  protected pct(g: { saved: number; target: number }): number {
    return g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
  }

  protected setMonths(e: Event) { this.months.set(Number((e.target as HTMLSelectElement).value)); }

  protected exportCsv(): void {
    const tab = this.tab();
    let rows: (string | number)[][];
    if (tab === 'budgets') {
      rows = [['Category', 'Limit', 'Spent', 'Variance', 'Used %']];
      for (const r of this.variance()) rows.push([r.budget.category, r.limit, r.spent, r.remaining, r.percent]);
    } else if (tab === 'savings') {
      rows = [['Goal', 'Type', 'Saved', 'Target', 'Progress %', 'Target date']];
      for (const g of this.goals()) rows.push([g.name, g.kind, g.saved, g.target, this.pct(g), g.targetDate]);
    } else {
      rows = [['Month', 'Income', 'Expenses', 'Net', 'Savings rate %']];
      for (const r of [...this.cashRows()].reverse()) rows.push([r.label, r.income, r.expense, r.net, Math.round(r.rate * 10) / 10]);
    }
    this.exporter.downloadCsv(`report-${tab}-${this.period.month()}.csv`, rows);
  }

  protected print(): void { this.exporter.print(); }
}
