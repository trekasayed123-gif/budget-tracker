import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EXPENSE_CATEGORIES, FREQUENCIES, INCOME_CATEGORIES } from '../../core/constants';
import { todayIso } from '../../core/date-utils';
import { round2 } from '../../core/format';
import { Frequency, Transaction, TxType } from '../../core/models';
import { TransactionService } from '../../core/services/transaction.service';
import { AutofocusDirective } from '../../shared/directives/autofocus.directive';
import { errorMessage } from '../../shared/form-errors';
import { ModalComponent } from '../../shared/components/modal.component';

@Component({
  selector: 'app-transaction-form',
  imports: [ReactiveFormsModule, ModalComponent, AutofocusDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [title]="title()" [saved]="saved()" (closed)="closed.emit()">
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="modal-fields">
          @if (!lockType()) {
            <div class="wide segmented" role="radiogroup" aria-label="Transaction type">
              <button type="button" role="radio" [attr.aria-checked]="type() === 'expense'" [class.active]="type() === 'expense'" (click)="setType('expense')">Expense</button>
              <button type="button" role="radio" [attr.aria-checked]="type() === 'income'" [class.active]="type() === 'income'" (click)="setType('income')">Income</button>
            </div>
          }
          <label>Description
            <input formControlName="description" placeholder="e.g. Whole Foods Market" appAutofocus
              [attr.aria-invalid]="!!err('description')" />
            @if (err('description'); as m) { <span class="field-error">{{ m }}</span> }
          </label>
          <label>Amount
            <input type="number" step="0.01" min="0" inputmode="decimal" formControlName="amount" placeholder="0.00"
              [attr.aria-invalid]="!!err('amount')" />
            @if (err('amount'); as m) { <span class="field-error">{{ m }}</span> }
          </label>
          <label>{{ type() === 'income' ? 'Source' : 'Category' }}
            <select formControlName="category" [attr.aria-invalid]="!!err('category')">
              <option value="">Select a {{ type() === 'income' ? 'source' : 'category' }}</option>
              @for (c of categories(); track c) { <option [value]="c">{{ c }}</option> }
            </select>
            @if (err('category'); as m) { <span class="field-error">{{ m }}</span> }
          </label>
          <label>Date
            <input type="date" formControlName="date" [attr.aria-invalid]="!!err('date')" />
            @if (err('date'); as m) { <span class="field-error">{{ m }}</span> }
          </label>
          <label class="check wide">
            <input type="checkbox" formControlName="recurring" />
            <span>Recurring {{ type() === 'income' ? 'income' : 'expense' }}</span>
          </label>
          @if (recurring()) {
            <label class="wide">Repeats
              <select formControlName="frequency">
                @for (f of frequencies; track f.value) { <option [value]="f.value">{{ f.label }}</option> }
              </select>
            </label>
          }
          @if (error()) { <p class="form-error wide" role="alert">{{ error() }}</p> }
        </div>
        <div class="modal-actions">
          <button type="button" class="button secondary" (click)="closed.emit()">Cancel</button>
          <button type="submit" class="button" [disabled]="busy()">{{ busy() ? 'Saving…' : 'Save changes' }}</button>
        </div>
      </form>
    </app-modal>
  `,
})
export class TransactionFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly service = inject(TransactionService);

  /** transaction being edited (omit to create a new one) */
  readonly tx = input<Transaction | null>(null);
  readonly defaultType = input<TxType>('expense');
  /** hide the Expense/Income switch (used on the Expenses / Income pages) */
  readonly lockType = input(false);
  readonly closed = output<void>();

  protected readonly frequencies = FREQUENCIES;
  protected readonly busy = signal(false);
  protected readonly saved = signal(false);
  protected readonly error = signal('');

  protected readonly form = this.fb.group({
    type: this.fb.control<TxType>('expense'),
    description: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    amount: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    category: ['', Validators.required],
    date: [todayIso(), Validators.required],
    recurring: [false],
    frequency: this.fb.control<Frequency>('monthly'),
  });

  protected readonly type = toSignal(this.form.controls.type.valueChanges, { initialValue: 'expense' as TxType });
  protected readonly recurring = toSignal(this.form.controls.recurring.valueChanges, { initialValue: false });
  protected readonly categories = computed(() => (this.type() === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES));
  protected readonly title = computed(() => {
    if (this.tx()) return this.type() === 'income' ? 'Edit income' : 'Edit expense';
    if (this.lockType()) return this.type() === 'income' ? 'Add income' : 'Add expense';
    return 'Add transaction';
  });

  ngOnInit(): void {
    const tx = this.tx();
    if (tx) {
      this.form.patchValue({
        type: tx.type, description: tx.description, amount: tx.amount, category: tx.category,
        date: tx.date, recurring: tx.recurring, frequency: tx.frequency ?? 'monthly',
      });
    } else {
      this.form.controls.type.setValue(this.defaultType());
    }
  }

  protected err(name: 'description' | 'amount' | 'category' | 'date') { return errorMessage(this.form.controls[name]); }

  protected setType(t: TxType): void {
    this.form.controls.type.setValue(t);
    this.form.controls.category.setValue('');
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const payload = {
      type: v.type,
      description: v.description.trim(),
      amount: round2(v.amount!),
      category: v.category,
      date: v.date,
      recurring: v.recurring,
      frequency: v.recurring ? v.frequency : undefined,
    };
    this.busy.set(true);
    this.error.set('');
    try {
      const existing = this.tx();
      if (existing) await this.service.update(existing.id, payload);
      else await this.service.add(payload);
      this.saved.set(true);
      setTimeout(() => this.closed.emit(), 800);
    } catch {
      this.error.set('Could not save. Please check your connection and try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
