import { ChangeDetectionStrategy, Component, HostListener, input, output } from '@angular/core';
import { IconComponent } from './icon.component';

let uid = 0;

/** Dialog shell: header, backdrop, Escape-to-close and a success state. */
@Component({
  selector: 'app-modal',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="modal-layer" (mousedown)="onBackdrop($event)">
      <div class="modal" role="dialog" aria-modal="true" [attr.aria-labelledby]="titleId">
        @if (saved()) {
          <div class="success-state" role="status">
            <span><app-icon name="check" [size]="28" /></span>
            <h2>Successfully saved</h2>
            <p>Your financial plan is now up to date.</p>
          </div>
        }
        <div [hidden]="saved()">
          <div class="modal-head">
            <div>
              <h2 [id]="titleId">{{ title() }}</h2>
              <p>{{ subtitle() }}</p>
            </div>
            <button type="button" class="icon-btn" aria-label="Close dialog" (click)="closed.emit()">
              <app-icon name="close" />
            </button>
          </div>
          <ng-content />
        </div>
      </div>
    </div>
  `,
})
export class ModalComponent {
  readonly title = input.required<string>();
  readonly subtitle = input('Enter the details below to update your plan.');
  readonly saved = input(false);
  readonly closed = output<void>();
  protected readonly titleId = `modal-title-${++uid}`;

  protected onBackdrop(e: MouseEvent): void {
    if (e.target === e.currentTarget) this.closed.emit();
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.closed.emit();
  }
}
