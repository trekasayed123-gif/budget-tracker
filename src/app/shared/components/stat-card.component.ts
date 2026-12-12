import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconComponent, IconName } from './icon.component';

@Component({
  selector: 'app-stat-card',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card stat-card">
      <div class="stat-icon" [class]="kind()"><app-icon [name]="icon()" /></div>
      <span class="stat-label">{{ label() }}</span>
      <strong class="stat-value">{{ value() }}</strong>
      <div class="stat-change" [class.bad]="bad()">
        @if (change() === null) {
          No earlier data<span>to compare</span>
        } @else {
          <app-icon [name]="change()! >= 0 ? 'arrowUp' : 'arrowDown'" [size]="13" />{{ text() }}<span>vs last month</span>
        }
      </div>
    </div>
  `,
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  /** percent change, or null when there is no previous value */
  readonly change = input<number | null>(null);
  readonly icon = input.required<IconName>();
  readonly kind = input<'' | 'success' | 'danger'>('');
  /** for expenses a rise is bad news */
  readonly invert = input(false);

  protected readonly text = computed(() => {
    const c = this.change() ?? 0;
    return `${c >= 0 ? '+' : ''}${c.toFixed(1)}%`;
  });
  protected readonly bad = computed(() => {
    const c = this.change();
    if (c === null) return false;
    return this.invert() ? c > 0 : c < 0;
  });
}
