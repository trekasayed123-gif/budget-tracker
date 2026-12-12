import { ChangeDetectionStrategy, Component, HostListener, inject } from '@angular/core';
import { ConfirmService } from '../../core/services/confirm.service';
import { AutofocusDirective } from '../directives/autofocus.directive';

@Component({
  selector: 'app-confirm-host',
  imports: [AutofocusDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (confirm.request(); as r) {
      <div class="modal-layer" (mousedown)="$event.target === $event.currentTarget && confirm.answer(false)">
        <div class="modal confirm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-text">
          <div class="modal-head"><div><h2 id="confirm-title">{{ r.title }}</h2><p id="confirm-text">{{ r.message }}</p></div></div>
          <div class="modal-actions">
            <button type="button" class="button secondary" (click)="confirm.answer(false)">Cancel</button>
            <button type="button" class="button" [class.danger-btn]="r.danger" appAutofocus (click)="confirm.answer(true)">{{ r.confirmText ?? 'Confirm' }}</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmHostComponent {
  protected readonly confirm = inject(ConfirmService);

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.confirm.request()) this.confirm.answer(false);
  }
}
