import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EXPENSE_CATEGORIES } from '../../core/constants';
import { monthYear } from '../../core/date-utils';
import { round2 } from '../../core/format';
import { Budget } from '../../core/models';
import { BudgetService } from '../../core/services/budget.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { AutofocusDirective } from '../../shared/directives/autofocus.directive';
import { errorMessage } from '../../shared/form-errors';

@Component({
  selector: 'app-budget-form',
  imports: [ReactiveFormsModule, ModalComponent, AutofocusDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [title]="budget() ? 'Edit budget' : 'Create budget'" [subtitle]="'Set a spending limit for ' + monthLabel()" [saved]="saved()" (closed)="closed.emit()">
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="modal-fields one">
          <label>Category
            <select formControlName="category" appAutofocus [attr.aria-invalid]="!!err('category')">
              <option value="">Select a category</option>
              @for (c of available(); track c) { <option [value]="c">{{ c }}</option> }
            </select>
            @if (err('category'); as m) { <span class="field-error">{{ m }}</span> }
          </label>
          <label>Monthly limit
            <input type="number" step="0.01" min="0" inputmode="decimal" formControlName="limit" placeholder="0.00" [attr.aria-invalid]="!!err('limit')" />
            @if (err('limit'); as m) { <span class="field-error">{{ m }}</span> }
          </label>
          @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
        </div>
        <div class="modal-actions">
          <button type="button" class="button secondary" (click)="closed.emit()">Cancel</button>
          <button type="submit" class="button" [disabled]="busy()">{{ busy() ? 'Saving…' : 'Save changes' }}</button>
        </div>
      </form>
    </app-modal>
  `,
})
export class BudgetFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly service = inject(BudgetService);

  readonly budget = input<Budget | null>(null);
  readonly month = input.required<string>();
  readonly closed = output<void>();

  protected readonly busy = signal(false);
  protected readonly saved = signal(false);
  protected readonly error = signal('');
  protected readonly monthLabel = computed(() => monthYear(this.month()));

  /** categories that don't have a budget in this month yet (plus the one being edited) */
  protected readonly available = computed(() => {
    const taken = new Set(this.service.all().filter((b) => b.month === this.month() && b.id !== this.budget()?.id).map((b) => b.category));
    return EXPENSE_CATEGORIES.filter((c) => !taken.has(c));
  });

  protected readonly form = this.fb.group({
    category: ['', Validators.required],
    limit: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
  });

  ngOnInit(): void {
    const b = this.budget();
    if (b) this.form.patchValue({ category: b.category, limit: b.limit });
  }

  protected err(n: 'category' | 'limit') { return errorMessage(this.form.controls[n]); }

  protected async submit(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    this.busy.set(true);
    this.error.set('');
    try {
      const existing = this.budget();
      if (existing) await this.service.update(existing.id, { category: v.category, limit: round2(v.limit!) });
      else await this.service.add({ category: v.category, limit: round2(v.limit!), month: this.month() });
      this.saved.set(true);
      setTimeout(() => this.closed.emit(), 800);
    } catch {
      this.error.set('Could not save. Please check your connection and try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
