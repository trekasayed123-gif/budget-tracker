import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-bar-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bars" role="img" [attr.aria-label]="ariaLabel()">
      @for (b of bars(); track $index) {
        <div [class.highlight]="b.highlight" [class.neg]="b.negative" [style.height.%]="b.height" [attr.title]="b.title"></div>
      }
    </div>
    <div class="bar-labels">
      @for (l of labels(); track $index) { <span>{{ l }}</span> }
    </div>
  `,
})
export class BarChartComponent {
  readonly values = input.required<number[]>();
  readonly labels = input.required<string[]>();
  readonly titles = input<string[]>([]);
  readonly ariaLabel = input('Bar chart');

  protected readonly bars = computed(() => {
    const vals = this.values();
    const max = Math.max(1, ...vals.map((v) => Math.abs(v)));
    const last = vals.length - 1;
    return vals.map((v, i) => ({
      height: Math.max(3, (Math.abs(v) / max) * 100),
      negative: v < 0,
      highlight: i > last - 3 && v >= 0,
      title: this.titles()[i] ?? String(v),
    }));
  });
}
