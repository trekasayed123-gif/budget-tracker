import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type IconName =
  | 'grid' | 'swap' | 'expense' | 'income' | 'budget' | 'goal' | 'report' | 'settings' | 'search'
  | 'bell' | 'plus' | 'more' | 'calendar' | 'filter' | 'arrowUp' | 'arrowDown' | 'wallet'
  | 'chevron' | 'chevronLeft' | 'menu' | 'close' | 'edit' | 'trash' | 'check' | 'logout' | 'card'
  | 'download' | 'print' | 'repeat' | 'copy' | 'alert';

const PATHS: Record<IconName, string[]> = {
  grid: ['M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],
  swap: ['M7 7h11l-3-3M17 17H6l3 3M18 7l-3 3M6 17l3-3'],
  expense: ['M12 3v12M7 10l5 5 5-5M5 21h14'],
  income: ['M12 21V9M7 14l5-5 5 5M5 3h14'],
  budget: ['M4 6h16v12H4zM16 12h4M7 9h4'],
  goal: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z'],
  report: ['M5 20V10M12 20V4M19 20v-7'],
  settings: ['M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.86 2.86-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1.6 1.16V21h-4v-.44A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.86-2.86.06-.06A1.7 1.7 0 0 0 2.6 15a1.7 1.7 0 0 0-1.16-1.6H1v-4h.44A1.7 1.7 0 0 0 2.6 7a1.7 1.7 0 0 0-.34-1.88l-.06-.06L5.06 2.2l.06.06A1.7 1.7 0 0 0 7 2.6 1.7 1.7 0 0 0 8.6 1.44V1h4v.44A1.7 1.7 0 0 0 15 2.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.86 2.86-.06.06A1.7 1.7 0 0 0 19.4 7a1.7 1.7 0 0 0 1.16 1.6H21v4h-.44A1.7 1.7 0 0 0 19.4 15z'],
  search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35'],
  bell: ['M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4'],
  plus: ['M12 5v14M5 12h14'],
  more: ['M5 12h.01M12 12h.01M19 12h.01'],
  calendar: ['M5 3v3M19 3v3M3 9h18M4 5h16v16H4z'],
  filter: ['M4 5h16M7 12h10M10 19h4'],
  arrowUp: ['M12 19V5M6 11l6-6 6 6'],
  arrowDown: ['M12 5v14M18 13l-6 6-6-6'],
  wallet: ['M4 6h15v14H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h13M15 12h6v5h-6z'],
  chevron: ['M9 6l6 6-6 6'],
  chevronLeft: ['M15 6l-6 6 6 6'],
  menu: ['M4 6h16M4 12h16M4 18h16'],
  close: ['M6 6l12 12M18 6L6 18'],
  edit: ['M4 20h4L19 9l-4-4L4 16zM13 7l4 4'],
  trash: ['M4 7h16M9 3h6l1 4M7 7l1 14h8l1-14'],
  check: ['M5 12l4 4L19 6'],
  logout: ['M10 17l5-5-5-5M15 12H3M15 4h5v16h-5'],
  card: ['M3 6h18v13H3zM3 10h18'],
  download: ['M12 4v11M7 11l5 5 5-5M5 20h14'],
  print: ['M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z'],
  repeat: ['M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3'],
  copy: ['M9 9h11v11H9zM5 15H4V4h11v1'],
  alert: ['M12 3l10 18H2zM12 10v5M12 18h.01'],
};

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'app-icon', 'aria-hidden': 'true' },
  template: `<svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
      @for (d of paths(); track $index) { <path [attr.d]="d" /> }
    </svg>`,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input(18);
  protected readonly paths = computed(() => PATHS[this.name()]);
}
