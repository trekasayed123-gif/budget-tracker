import { ChangeDetectionStrategy, Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CURRENCIES, TIME_ZONES } from '../../core/constants';
import { NotificationPrefs } from '../../core/models';
import { AuthService, authErrorMessage } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { ToastService } from '../../core/services/toast.service';
import { IconComponent } from '../../shared/components/icon.component';
import { errorMessage, passwordsMatch } from '../../shared/form-errors';

type Tab = 'profile' | 'security' | 'preferences' | 'notifications';

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './settings.component.html',
})
export class SettingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly auth = inject(AuthService);
  protected readonly profileService = inject(ProfileService);
  private readonly toast = inject(ToastService);

  protected readonly tabs: { id: Tab; label: string }[] = [
    { id: 'profile', label: 'Profile' }, { id: 'security', label: 'Account & security' },
    { id: 'preferences', label: 'Preferences' }, { id: 'notifications', label: 'Notifications' },
  ];
  protected readonly tab = signal<Tab>('profile');
  protected readonly currencies = CURRENCIES;
  protected readonly zones = computed(() => {
    const z = this.profileService.profile().timeZone;
    return TIME_ZONES.includes(z) ? TIME_ZONES : [z, ...TIME_ZONES];
  });

  protected readonly notificationRows: { key: keyof NotificationPrefs; title: string; text: string }[] = [
    { key: 'email', title: 'Email notifications', text: 'Receive important updates and account activity.' },
    { key: 'push', title: 'Push notifications', text: 'Get timely budget and transaction alerts.' },
    { key: 'weekly', title: 'Weekly summary', text: 'A weekly snapshot of your financial progress.' },
  ];
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected readonly profileForm = this.fb.group({
    firstName: ['', [Validators.required, Validators.maxLength(30)]],
    lastName: ['', [Validators.maxLength(30)]],
  });
  protected readonly prefsForm = this.fb.group({
    currency: ['USD', Validators.required],
    timeZone: ['', Validators.required],
    alertThreshold: this.fb.control(80, [Validators.required, Validators.min(50), Validators.max(100)]),
  });
  protected readonly passwordForm = this.fb.group(
    {
      current: ['', Validators.required],
      next: ['', [Validators.required, Validators.minLength(8)]],
      confirm: ['', Validators.required],
    },
    { validators: passwordsMatch },
  );

  constructor() {
    // keep the forms in sync with the saved profile (first load / realtime updates)
    effect(() => {
      const p = this.profileService.profile();
      this.profileForm.reset({ firstName: p.firstName, lastName: p.lastName });
      this.prefsForm.reset({ currency: p.currency, timeZone: p.timeZone, alertThreshold: p.alertThreshold });
    });
  }

  ngOnInit(): void {}

  protected err(form: 'profile' | 'prefs' | 'password', name: string) {
    const f: FormGroup = form === 'profile' ? this.profileForm : form === 'prefs' ? this.prefsForm : this.passwordForm;
    return errorMessage(f.get(name));
  }

  protected async saveProfile(): Promise<void> {
    if (this.profileForm.invalid) { this.profileForm.markAllAsTouched(); return; }
    const v = this.profileForm.getRawValue();
    this.busy.set(true);
    try {
      await this.profileService.save({ firstName: v.firstName.trim(), lastName: v.lastName.trim() });
      await this.auth.updateDisplayName(`${v.firstName.trim()} ${v.lastName.trim()}`.trim());
      this.toast.success('Profile updated.');
    } catch {
      this.toast.error('Could not save your profile.');
    } finally {
      this.busy.set(false);
    }
  }

  protected resetProfile(): void {
    const p = this.profileService.profile();
    this.profileForm.reset({ firstName: p.firstName, lastName: p.lastName });
  }

  /** Resizes the chosen image to 160px and stores it as a small data-URL in the profile document. */
  protected async onPhoto(e: Event): Promise<void> {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|png)$/.test(file.type)) { this.toast.error('Please choose a JPG or PNG image.'); return; }
    if (file.size > 2 * 1024 * 1024) { this.toast.error('The image must be 2MB or smaller.'); return; }
    try {
      const url = await this.resize(file, 160);
      await this.profileService.save({ photoURL: url });
      this.toast.success('Profile photo updated.');
    } catch {
      this.toast.error('Could not update your photo.');
    }
  }

  protected async removePhoto(): Promise<void> {
    await this.profileService.save({ photoURL: '' });
    this.toast.success('Profile photo removed.');
  }

  private resize(file: File, size: number): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const src = URL.createObjectURL(file);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d')!;
        const side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        URL.revokeObjectURL(src);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('bad image'));
      img.src = src;
    });
  }

  protected async savePrefs(): Promise<void> {
    if (this.prefsForm.invalid) { this.prefsForm.markAllAsTouched(); return; }
    const v = this.prefsForm.getRawValue();
    this.busy.set(true);
    try {
      await this.profileService.save({ currency: v.currency, timeZone: v.timeZone, alertThreshold: Number(v.alertThreshold) });
      this.toast.success('Preferences saved.');
    } catch {
      this.toast.error('Could not save your preferences.');
    } finally {
      this.busy.set(false);
    }
  }

  protected async toggle(key: keyof NotificationPrefs): Promise<void> {
    const n = this.profileService.profile().notifications;
    try {
      await this.profileService.save({ notifications: { ...n, [key]: !n[key] } });
    } catch {
      this.toast.error('Could not update the setting.');
    }
  }

  protected async changePassword(): Promise<void> {
    if (this.passwordForm.invalid) { this.passwordForm.markAllAsTouched(); return; }
    const v = this.passwordForm.getRawValue();
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.changePassword(v.current, v.next);
      this.passwordForm.reset();
      this.toast.success('Password changed.');
    } catch (e) {
      this.error.set(authErrorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }

  protected logout(): void { void this.auth.logout(); }
}
