import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { ProfileService } from '../core/services/profile.service';
import { FinanceService } from '../core/services/finance.service';
import { IconComponent, IconName } from '../shared/components/icon.component';
import { LogoComponent } from '../shared/components/logo.component';
import { ClickOutsideDirective } from '../shared/directives/click-outside.directive';
import { HotkeyDirective } from '../shared/directives/hotkey.directive';

interface NavItem { label: string; path: string; icon: IconName }

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent, LogoComponent, ClickOutsideDirective, HotkeyDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.component.html',
})
export class ShellComponent {
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  protected readonly profile = inject(ProfileService);
  protected readonly notifications = inject(NotificationService);
  /** instantiated here so every live Firestore listener starts as soon as the user is in the app */
  protected readonly finance = inject(FinanceService);

  protected readonly menuOpen = signal(false);
  protected readonly noticeOpen = signal(false);
  protected readonly userMenuOpen = signal(false);

  protected readonly workspace: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: 'grid' },
    { label: 'Transactions', path: '/transactions', icon: 'swap' },
    { label: 'Expenses', path: '/expenses', icon: 'expense' },
    { label: 'Income', path: '/income', icon: 'income' },
    { label: 'Budgets', path: '/budgets', icon: 'budget' },
    { label: 'Savings Goals', path: '/goals', icon: 'goal' },
    { label: 'Reports', path: '/reports', icon: 'report' },
  ];

  private readonly routeData = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      startWith(null),
      map(() => {
        let r = this.router.routerState.snapshot.root;
        while (r.firstChild) r = r.firstChild;
        return r.data as { heading?: string; subtitle?: string };
      }),
    ),
    { initialValue: {} as { heading?: string; subtitle?: string } },
  );
  protected readonly heading = computed(() => this.routeData()['heading'] ?? '');
  protected readonly subtitle = computed(() => this.routeData()['subtitle'] ?? '');

  constructor() {
    // if the session ends (token expired, signed out in another tab…) go back to login
    effect(() => {
      if (!this.auth.user()) void this.router.navigate(['/login']);
    });
  }

  protected search(input: HTMLInputElement): void {
    const q = input.value.trim();
    void this.router.navigate(['/transactions'], { queryParams: q ? { q } : {} });
    input.blur();
  }

  protected closeMenu(): void { this.menuOpen.set(false); }
  protected logout(): void { void this.auth.logout(); }
}
