import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { todayIso } from '../../core/date-utils';
import { round2 } from '../../core/format';
import { Goal } from '../../core/models';
import { GoalService } from '../../core/services/goal.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { AutofocusDirective } from '../../shared/directives/autofocus.directive';
import { errorMessage } from '../../shared/form-errors';

@Component({
  selector: 'app-add-money-form',
  imports: [ReactiveFormsModule, ModalComponent, AutofocusDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [title]="goal().kind === 'debt' ? 'Add payment' : 'Add money'" [subtitle]="'Contribute to ' + goal().name" [saved]="saved()" (closed)="closed.emit()">
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="modal-fields">
          <label>Amount
            <input type="number" step="0.01" min="0" inputmode="decimal" formControlName="amount" placeholder="0.00" appAutofocus [attr.aria-invalid]="!!err('amount')" />
            @if (err('amount'); as m) { <span class="field-error">{{ m }}</span> }
          </label>
          <label>Date
            <input type="date" formControlName="date" [attr.aria-invalid]="!!err('date')" />
            @if (err('date'); as m) { <span class="field-error">{{ m }}</span> }
          </label>
          @if (error()) { <p class="form-error wide" role="alert">{{ error() }}</p> }
        </div>
        <div class="modal-actions">
          <button type="button" class="button secondary" (click)="closed.emit()">Cancel</button>
          <button type="submit" class="button" [disabled]="busy()">{{ busy() ? 'Saving…' : goal().kind === 'debt' ? 'Add payment' : 'Add money' }}</button>
        </div>
      </form>
    </app-modal>
  `,
})
export class AddMoneyFormComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly service = inject(GoalService);

  readonly goal = input.required<Goal>();
  readonly closed = output<void>();

  protected readonly busy = signal(false);
  protected readonly saved = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.fb.group({
    amount: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    date: [todayIso(), Validators.required],
  });

  protected err(n: 'amount' | 'date') { return errorMessage(this.form.controls[n]); }

  protected async submit(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    this.busy.set(true);
    this.error.set('');
    try {
      await this.service.addMoney(this.goal(), round2(v.amount!), v.date);
      this.saved.set(true);
      setTimeout(() => this.closed.emit(), 800);
    } catch {
      this.error.set('Could not save. Please check your connection and try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
