import { Directive, ElementRef, afterNextRender, inject } from '@angular/core';

/** Focuses the element as soon as it is rendered (used for the first field of dialogs). */
@Directive({ selector: '[appAutofocus]' })
export class AutofocusDirective {
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => el.focus());
  }
}
