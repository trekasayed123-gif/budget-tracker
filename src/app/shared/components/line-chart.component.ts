import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { formatCompact } from '../../core/format';
import { ProfileService } from '../../core/services/profile.service';
import { MoneyPipe } from '../pipes/money.pipe';

const W = 700;
const H = 220;
const TOP = 20;
const BOTTOM = 200;
let uid = 0;

function niceScale(max: number): { top: number; ticks: number[] } {
  if (max <= 0) return { top: 100, ticks: [0, 25, 50, 75, 100] };
  const raw = max / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
  const top = Math.ceil(max / step) * step;
  return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) };
}

/** Smooth path with horizontal tangents — matches the curves of the design. */
function smooth(points: [number, number][]): string {
  if (points.length === 0) return '';
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const mid = (x0 + x1) / 2;
    d += ` C${mid} ${y0} ${mid} ${y1} ${x1} ${y1}`;
  }
  return d;
}

@Component({
  selector: 'app-line-chart',
  imports: [MoneyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="line-chart" role="img" [attr.aria-label]="ariaLabel()">
      <div class="chart-y">
        @for (t of yLabels(); track $index) { <span>{{ t }}</span> }
      </div>
      <div class="plot" (pointermove)="onMove($event)" (pointerleave)="hover.set(null)">
        <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" preserveAspectRatio="none">
          <defs>
            <linearGradient [attr.id]="gradId" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="var(--champagne)" stop-opacity=".22" />
              <stop offset="1" stop-color="var(--champagne)" stop-opacity="0" />
            </linearGradient>
          </defs>
          @for (y of gridY(); track $index) { <line x1="0" [attr.x2]="W" [attr.y1]="y" [attr.y2]="y" class="gridline" /> }
          <path class="area" [attr.d]="areaPath()" [attr.fill]="'url(#' + gradId + ')'" />
          <path class="income-line" [attr.d]="incomePath()" />
          <path class="expense-line" [attr.d]="expensePath()" />
        </svg>
        @if (hover() !== null) {
          <div class="hover-line" [style.left.%]="xPct(hover()!)"></div>
          <span class="dot-point inc" [style.left.%]="xPct(hover()!)" [style.top.%]="yPct(income()[hover()!])"></span>
          <span class="dot-point exp" [style.left.%]="xPct(hover()!)" [style.top.%]="yPct(expenses()[hover()!])"></span>
          <div class="chart-tip" [class.flip]="xPct(hover()!) > 65" [style.left.%]="xPct(hover()!)">
            <strong>{{ labels()[hover()!] }}</strong>
            <span><i class="inc"></i>Income <b>{{ income()[hover()!] | money:'whole' }}</b></span>
            <span><i class="exp"></i>Expenses <b>{{ expenses()[hover()!] | money:'whole' }}</b></span>
          </div>
        }
      </div>
      <div class="chart-x">
        @for (l of labels(); track $index) { <span>{{ l }}</span> }
      </div>
    </div>
  `,
})
export class LineChartComponent {
  readonly labels = input.required<string[]>();
  readonly income = input.required<number[]>();
  readonly expenses = input.required<number[]>();

  protected readonly W = W;
  protected readonly H = H;
  protected readonly gradId = `areaFill${++uid}`;
  protected readonly hover = signal<number | null>(null);
  private readonly currency = inject(ProfileService).currency;

  private readonly scale = computed(() => niceScale(Math.max(0, ...this.income(), ...this.expenses())));
  protected readonly yLabels = computed(() => {
    const cur = this.currency();
    return [...this.scale().ticks].reverse().map((t) => formatCompact(t, cur));
  });
  protected readonly gridY = computed(() => {
    const n = this.scale().ticks.length;
    return Array.from({ length: n }, (_, i) => TOP + (i * (BOTTOM - TOP)) / (n - 1));
  });
  protected readonly ariaLabel = computed(() => `Income versus expenses chart for ${this.labels().length} months`);

  private points(values: number[]): [number, number][] {
    const n = values.length;
    const top = this.scale().top;
    return values.map((v, i) => [n === 1 ? W / 2 : (i * W) / (n - 1), BOTTOM - (v / top) * (BOTTOM - TOP)]);
  }
  protected readonly incomePath = computed(() => smooth(this.points(this.income())));
  protected readonly expensePath = computed(() => smooth(this.points(this.expenses())));
  protected readonly areaPath = computed(() => {
    const p = this.incomePath();
    return p ? `${p} L${W} ${H} L0 ${H} Z` : '';
  });

  protected xPct(i: number): number {
    const n = this.labels().length;
    return n <= 1 ? 50 : (i / (n - 1)) * 100;
  }
  protected yPct(v: number): number {
    return ((BOTTOM - (v / this.scale().top) * (BOTTOM - TOP)) / H) * 100;
  }

  protected onMove(e: PointerEvent): void {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const n = this.labels().length;
    if (!n || !rect.width) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    this.hover.set(Math.round(ratio * (n - 1)));
  }
}
