import { Pipe, PipeTransform } from '@angular/core';

/** "Whole Foods Market" → "WF" */
@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    const words = (value ?? '').trim().split(/\s+/).filter(Boolean);
    return words.slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  }
}
