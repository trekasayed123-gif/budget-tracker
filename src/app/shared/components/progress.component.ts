import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100"
      [attr.aria-valuenow]="clamped()" [attr.aria-label]="label()">
      <span [class]="tone()" [style.width.%]="clamped()"></span>
    </div>`,
})
export class ProgressComponent {
  readonly value = input.required<number>();
  readonly tone = input<'' | 'warning' | 'danger'>('');
  readonly label = input('Progress');
  protected readonly clamped = computed(() => Math.max(0, Math.min(100, Math.round(this.value()))));
}
