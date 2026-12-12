import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Human friendly message for the first error of a control (null while untouched/valid). */
export function errorMessage(c: AbstractControl | null): string | null {
  if (!c || !c.invalid || !(c.touched || c.dirty)) return null;
  const e = c.errors ?? {};
  if (e['required']) return 'This field is required.';
  if (e['email']) return 'Enter a valid email address.';
  if (e['minlength']) return `Use at least ${e['minlength'].requiredLength} characters.`;
  if (e['maxlength']) return `Use at most ${e['maxlength'].requiredLength} characters.`;
  if (e['min']) return `Must be at least ${e['min'].min}.`;
  if (e['max']) return `Must be at most ${e['max'].max}.`;
  if (e['duplicate']) return 'This category already has a budget for the month.';
  if (e['pattern']) return 'This value is not in a valid format.';
  return 'This value is not valid.';
}

export const passwordsMatch: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const a = group.get('next')?.value;
  const b = group.get('confirm')?.value;
  return a && b && a !== b ? { mismatch: true } : null;
};

export const savedWithinTarget: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const target = Number(group.get('target')?.value ?? 0);
  const saved = Number(group.get('saved')?.value ?? 0);
  return target > 0 && saved > target ? { overTarget: true } : null;
};
