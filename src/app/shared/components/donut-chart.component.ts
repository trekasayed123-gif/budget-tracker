import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { MoneyPipe } from '../pipes/money.pipe';

const COLORS = ['#b9a58a', '#8b7c68', '#6f6a60', '#58554f', '#464440'];

export interface DonutSegment { label: string; value: number; percent: number }

@Component({
  selector: 'app-donut-chart',
  imports: [MoneyPipe, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="donut-wrap">
      <div class="donut" role="img" [attr.aria-label]="'Expense breakdown, total ' + total()" [style.background]="gradient()">
        <div><span>Total spent</span><strong>{{ total() | money:'whole' }}</strong></div>
      </div>
      <div class="donut-legend">
        @for (s of segments(); track s.label; let i = $index) {
          <div>
            <i [style.background]="color(i)"></i><span>{{ s.label }}</span><strong>{{ s.percent | number:'1.0-0' }}%</strong>
          </div>
        }
      </div>
    </div>
  `,
})
export class DonutChartComponent {
  readonly segments = input.required<DonutSegment[]>();
  readonly total = input.required<number>();

  protected color(i: number) { return COLORS[i % COLORS.length]; }

  protected readonly gradient = computed(() => {
    let acc = 0;
    const stops = this.segments().map((s, i) => {
      const from = acc;
      acc += s.percent;
      return `${this.color(i)} ${from}% ${acc}%`;
    });
    return `conic-gradient(${stops.join(', ') || '#383838 0 100%'})`;
  });
}
