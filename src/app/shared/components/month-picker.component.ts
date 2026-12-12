import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PeriodService } from '../../core/services/period.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-month-picker',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="month-picker" role="group" aria-label="Month">
      <button type="button" class="icon-btn small" aria-label="Previous month" (click)="period.prev()"><app-icon name="chevronLeft" [size]="15" /></button>
      <button type="button" class="month-label" title="Jump to the current month" (click)="period.reset()">
        <app-icon name="calendar" [size]="15" />{{ period.label() }}
      </button>
      <button type="button" class="icon-btn small" aria-label="Next month" (click)="period.next()"><app-icon name="chevron" [size]="15" /></button>
    </div>
  `,
})
export class MonthPickerComponent {
  protected readonly period = inject(PeriodService);
}
