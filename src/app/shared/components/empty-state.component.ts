import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IconComponent, IconName } from './icon.component';

@Component({
  selector: 'app-empty-state',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="empty-state">
      <span class="empty-icon"><app-icon [name]="icon()" [size]="22" /></span>
      <h3>{{ title() }}</h3>
      <p>{{ text() }}</p>
      <div class="empty-actions"><ng-content /></div>
    </div>
  `,
})
export class EmptyStateComponent {
  readonly icon = input<IconName>('wallet');
  readonly title = input.required<string>();
  readonly text = input('');
}
