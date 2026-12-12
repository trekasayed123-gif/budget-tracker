import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="logo"><span class="logo-mark"><i></i><i></i><i></i></span><span>FinTrack</span></div>`,
})
export class LogoComponent {}
