import { Pipe, PipeTransform } from '@angular/core';
import { formatDate, todayIso } from '../../core/date-utils';

/** "2025-05-18" → "May 18, 2025" (or "Today" / "Yesterday"). */
@Pipe({ name: 'friendlyDate' })
export class FriendlyDatePipe implements PipeTransform {
  transform(iso: string | null | undefined): string {
    if (!iso) return '';
    const today = todayIso();
    if (iso === today) return 'Today';
    const y = new Date();
    y.setDate(y.getDate() - 1);
    const yesterday = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
    return iso === yesterday ? 'Yesterday' : formatDate(iso);
  }
}
