import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';

/** `<input appHotkey="k">` focuses the input on ⌘/Ctrl + K. */
@Directive({ selector: '[appHotkey]' })
export class HotkeyDirective {
  readonly appHotkey = input.required<string>();
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === this.appHotkey()) {
      e.preventDefault();
      this.el.nativeElement.focus();
    }
  }
}
