import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toIso } from '../../core/date-utils';
import { round2 } from '../../core/format';
import { Goal } from '../../core/models';
import { GoalService } from '../../core/services/goal.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { AutofocusDirective } from '../../shared/directives/autofocus.directive';
import { errorMessage, savedWithinTarget } from '../../shared/form-errors';

@Component({
  selector: 'app-goal-form',
  imports: [ReactiveFormsModule, ModalComponent, AutofocusDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [title]="goal() ? 'Edit goal' : 'Create savings goal'" [saved]="saved()" (closed)="closed.emit()">
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="modal-fields">
          <div class="wide segmented" role="radiogroup" aria-label="Goal type">
            <button type="button" role="radio" [attr.aria-checked]="kind() === 'saving'" [class.active]="kind() === 'saving'" (click)="form.controls.kind.setValue('saving')">Save up</button>
            <button type="button" role="radio" [attr.aria-checked]="kind() === 'debt'" [class.active]="kind() === 'debt'" (click)="form.controls.kind.setValue('debt')">Pay off debt</button>
          </div>
          <label class="wide">Goal name
            <input formControlName="name" appAutofocus [placeholder]="kind() === 'debt' ? 'e.g. Credit card' : 'e.g. Home deposit'" [attr.aria-invalid]="!!err('name')" />
            @if (err('name'); as m) { <span class="field-error">{{ m }}</span> }
          </label>
          <label>{{ kind() === 'debt' ? 'Total debt' : 'Target amount' }}
            <input type="number" step="0.01" min="0" inputmode="decimal" formControlName="target" placeholder="0.00" [attr.aria-invalid]="!!err('target')" />
            @if (err('target'); as m) { <span class="field-error">{{ m }}</span> }
          </label>
          <label>{{ kind() === 'debt' ? 'Already paid' : 'Already saved' }}
            <input type="number" step="0.01" min="0" inputmode="decimal" formControlName="saved" placeholder="0.00" [attr.aria-invalid]="!!err('saved')" />
            @if (err('saved'); as m) { <span class="field-error">{{ m }}</span> }
          </label>
          @if (form.hasError('overTarget') && form.controls.saved.touched) {
            <p class="field-error wide">The amount already {{ kind() === 'debt' ? 'paid' : 'saved' }} can't be more than the target.</p>
          }
          <label class="wide">Target date
            <input type="date" formControlName="targetDate" [min]="minDate" [attr.aria-invalid]="!!err('targetDate')" />
            @if (err('targetDate'); as m) { <span class="field-error">{{ m }}</span> }
          </label>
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
export class GoalFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly service = inject(GoalService);

  readonly goal = input<Goal | null>(null);
  readonly closed = output<void>();

  protected readonly busy = signal(false);
  protected readonly saved = signal(false);
  protected readonly error = signal('');
  protected readonly minDate = toIso(new Date());

  protected readonly form = this.fb.group(
    {
      kind: this.fb.control<'saving' | 'debt'>('saving'),
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(40)]],
      target: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
      saved: this.fb.control<number | null>(0, [Validators.min(0)]),
      targetDate: ['', Validators.required],
    },
    { validators: savedWithinTarget },
  );
  protected readonly kind = toSignal(this.form.controls.kind.valueChanges, { initialValue: 'saving' as 'saving' | 'debt' });
  protected readonly title = computed(() => (this.goal() ? 'Edit goal' : 'Create savings goal'));

  ngOnInit(): void {
    const g = this.goal();
    if (g) this.form.patchValue({ kind: g.kind, name: g.name, target: g.target, saved: g.saved, targetDate: g.targetDate });
  }

  protected err(n: 'name' | 'target' | 'saved' | 'targetDate') { return errorMessage(this.form.controls[n]); }

  protected async submit(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    this.busy.set(true);
    this.error.set('');
    try {
      const existing = this.goal();
      const base = { name: v.name.trim(), kind: v.kind, target: round2(v.target!), saved: round2(v.saved ?? 0), targetDate: v.targetDate };
      if (existing) await this.service.update(existing.id, base);
      else await this.service.add({ ...base, deposits: [] });
      this.saved.set(true);
      setTimeout(() => this.closed.emit(), 800);
    } catch {
      this.error.set('Could not save. Please check your connection and try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
