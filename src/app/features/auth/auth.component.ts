import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, authErrorMessage } from '../../core/services/auth.service';
import { IconComponent } from '../../shared/components/icon.component';
import { LogoComponent } from '../../shared/components/logo.component';
import { errorMessage } from '../../shared/form-errors';

type Mode = 'login' | 'register' | 'forgot';

@Component({
  selector: 'app-auth',
  imports: [ReactiveFormsModule, RouterLink, LogoComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './auth.component.html',
})
export class AuthComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly demoMode = this.auth.demoMode;
  private readonly routeData = toSignal(this.route.data, { initialValue: this.route.snapshot.data });
  protected readonly modeKey = computed<Mode>(() => (this.routeData()['mode'] as Mode) ?? 'login');

  protected readonly showPassword = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly resetSent = signal(false);

  private readonly email = () => this.fb.control('', [Validators.required, Validators.email]);
  private readonly password = () => this.fb.control('', [Validators.required, Validators.minLength(8)]);

  protected readonly loginForm = this.fb.group({ email: this.email(), password: this.password(), remember: [true] });
  protected readonly registerForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
    email: this.email(),
    password: this.password(),
  });
  protected readonly forgotForm = this.fb.group({ email: this.email() });

  protected readonly form = computed(() => {
    const m = this.modeKey();
    return m === 'register' ? this.registerForm : m === 'forgot' ? this.forgotForm : this.loginForm;
  });

  protected err(name: string): string | null {
    return errorMessage((this.form() as FormGroup).get(name));
  }

  protected async submit(): Promise<void> {
    const form = this.form();
    if (form.invalid) { form.markAllAsTouched(); return; }
    this.busy.set(true);
    this.error.set('');
    try {
      const mode = this.modeKey();
      if (mode === 'login') {
        const v = this.loginForm.getRawValue();
        await this.auth.login(v.email.trim(), v.password, v.remember);
      } else if (mode === 'register') {
        const v = this.registerForm.getRawValue();
        await this.auth.register(v.name.trim(), v.email.trim(), v.password);
      } else {
        await this.auth.sendPasswordReset(this.forgotForm.getRawValue().email.trim());
        this.resetSent.set(true);
        return;
      }
      await this.router.navigate(['/dashboard']);
    } catch (e) {
      this.error.set(authErrorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }

  protected async google(): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.loginWithGoogle();
      await this.router.navigate(['/dashboard']);
    } catch (e) {
      this.error.set(authErrorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
}
