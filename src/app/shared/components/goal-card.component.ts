import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Goal } from '../../core/models';
import { formatMonthYearShort } from '../../core/date-utils';
import { InitialsPipe } from '../pipes/initials.pipe';
import { MoneyPipe } from '../pipes/money.pipe';
import { ProgressComponent } from './progress.component';
import { RowMenuComponent } from './row-menu.component';

@Component({
  selector: 'app-goal-card',
  imports: [InitialsPipe, MoneyPipe, ProgressComponent, RowMenuComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="compact() ? 'goal-preview' : 'card goal-card'">
      <div class="goal-top">
        <span class="goal-icon">{{ goal().name | initials }}</span>
        @if (!compact()) {
          <app-row-menu [label]="'Actions for ' + goal().name" (edit)="edit.emit()" (remove)="remove.emit()" />
        }
      </div>
      <h3>{{ goal().name }}</h3>
      <p>{{ goal().kind === 'debt' ? 'Pay off by ' : 'Target by ' }}{{ date() }}</p>
      <div class="goal-values">
        <strong>{{ goal().saved | money:'whole' }}</strong><span>of {{ goal().target | money:'whole' }}</span>
      </div>
      <app-progress [value]="percent()" [label]="goal().name + ' progress'" />
      <div class="goal-footer">
        <span>{{ percent() }}% {{ goal().kind === 'debt' ? 'paid off' : 'complete' }}</span>
        @if (!compact()) {
          @if (percent() >= 100) { <span class="badge-done">Completed 🎉</span> }
          @else { <button type="button" (click)="add.emit()">{{ goal().kind === 'debt' ? '+ Add payment' : '+ Add money' }}</button> }
        }
      </div>
    </div>
  `,
})
export class GoalCardComponent {
  readonly goal = input.required<Goal>();
  readonly compact = input(false);
  readonly add = output<void>();
  readonly edit = output<void>();
  readonly remove = output<void>();

  protected readonly percent = computed(() => {
    const g = this.goal();
    return g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
  });
  protected readonly date = computed(() => formatMonthYearShort(this.goal().targetDate));
}
