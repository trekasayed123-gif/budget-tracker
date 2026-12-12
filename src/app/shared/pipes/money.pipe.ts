import { Pipe, PipeTransform, inject } from '@angular/core';
import { formatMoney } from '../../core/format';
import { ProfileService } from '../../core/services/profile.service';

/**
 * {{ 1234.5 | money }}          → $1,234.50
 * {{ 1234.5 | money:'whole' }}  → $1,235
 * {{ -20 | money:'sign' }}      → -$20.00   (and +$20.00 for positives)
 * Impure on purpose: it must re-render when the user changes currency in Settings.
 */
@Pipe({ name: 'money', pure: false })
export class MoneyPipe implements PipeTransform {
  private readonly profile = inject(ProfileService);

  transform(value: number | null | undefined, mode: 'full' | 'whole' | 'sign' = 'full'): string {
    return formatMoney(value ?? 0, this.profile.currency(), mode);
  }
}
