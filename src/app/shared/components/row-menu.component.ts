import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { ClickOutsideDirective } from '../directives/click-outside.directive';
import { IconComponent } from './icon.component';

/** The "⋯" actions button with Edit / Delete. */
@Component({
  selector: 'app-row-menu',
  imports: [IconComponent, ClickOutsideDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row-menu" (appClickOutside)="open.set(false)">
      <button type="button" class="bare-btn" [attr.aria-label]="label()" aria-haspopup="menu"
        [attr.aria-expanded]="open()" (click)="open.set(!open())">
        <app-icon name="more" />
      </button>
      @if (open()) {
        <div class="menu" role="menu">
          <button type="button" role="menuitem" (click)="open.set(false); edit.emit()"><app-icon name="edit" [size]="15" />Edit</button>
          <button type="button" role="menuitem" class="danger" (click)="open.set(false); remove.emit()"><app-icon name="trash" [size]="15" />Delete</button>
        </div>
      }
    </div>
  `,
})
export class RowMenuComponent {
  readonly label = input('Open actions');
  readonly edit = output<void>();
  readonly remove = output<void>();
  protected readonly open = signal(false);
}
