import { Injectable, computed, inject } from '@angular/core';
import { currentMonth } from '../date-utils';
import { formatMoney } from '../format';
import { FinanceService } from './finance.service';
import { ProfileService } from './profile.service';

export interface AppNotification { id: string; message: string; tone: 'warning' | 'danger' | 'success' }

/** Alerts derived live from budgets and goals (nothing extra is stored). */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly finance = inject(FinanceService);
  private readonly profile = inject(ProfileService);

  readonly items = computed<AppNotification[]>(() => {
    const currency = this.profile.currency();
    const list: AppNotification[] = [];
    for (const r of this.finance.budgetRows(currentMonth())) {
      if (r.percent >= 100) {
        list.push({ id: 'b' + r.budget.id, tone: 'danger', message: `${r.budget.category} is over budget by ${formatMoney(-r.remaining, currency)}.` });
      } else if (r.tone === 'warning') {
        list.push({ id: 'b' + r.budget.id, tone: 'warning', message: `Your ${r.budget.category.toLowerCase()} budget is at ${r.percent}% of its limit.` });
      }
    }
    for (const g of this.finance.goals()) {
      if (g.target > 0 && g.saved >= g.target) {
        list.push({ id: 'g' + g.id, tone: 'success', message: `Goal reached: ${g.name}. Congratulations!` });
      }
    }
    return list;
  });
}
