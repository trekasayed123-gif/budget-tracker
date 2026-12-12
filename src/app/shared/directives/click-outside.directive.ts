import { Directive, ElementRef, HostListener, inject, output } from '@angular/core';

/** Emits when the user clicks outside the host element or presses Escape. */
@Directive({ selector: '[appClickOutside]' })
export class ClickOutsideDirective {
  readonly appClickOutside = output<void>();
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  @HostListener('document:click', ['$event'])
  onClick(event: Event): void {
    if (!this.el.nativeElement.contains(event.target as Node)) this.appClickOutside.emit();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.appClickOutside.emit();
  }
}
