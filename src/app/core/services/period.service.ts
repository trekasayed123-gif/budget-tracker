import { Injectable, computed, signal } from '@angular/core';
import { addMonths, currentMonth, monthYear } from '../date-utils';

/** The month currently being viewed — shared by every page. */
@Injectable({ providedIn: 'root' })
export class PeriodService {
  readonly month = signal(currentMonth());
  readonly label = computed(() => monthYear(this.month()));
  readonly isCurrent = computed(() => this.month() === currentMonth());
  readonly previous = computed(() => addMonths(this.month(), -1));

  prev() { this.month.update((m) => addMonths(m, -1)); }
  next() { this.month.update((m) => addMonths(m, 1)); }
  reset() { this.month.set(currentMonth()); }
}
