import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private fb          = inject(FormBuilder);
  private authService = inject(AuthService);
  private router      = inject(Router);
  private toast       = inject(ToastService);

  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  error         = '';
  loading       = false;
  showPassword  = false;
  socialLoading: 'google' | 'apple' | null = null;
  showGoogleModal = false;

  googleAccounts = [
    { name: 'Rabie Baccouch', email: 'rabie@shopverse.com', status: 'signed_out' as const },
  ];

  get emailCtrl()    { return this.form.get('email'); }
  get passwordCtrl() { return this.form.get('password'); }
  togglePassword()   { this.showPassword = !this.showPassword; }

  openGoogleModal()  { this.showGoogleModal = true; this.error = ''; }
  closeGoogleModal() { this.showGoogleModal = false; }

  selectGoogleAccount(account: { name: string; email: string }): void {
    this.showGoogleModal = false;
    this.toast.info('Google sign-in simulated — use the demo buttons or email/password.', 'ℹ');
  }

  socialLogin(provider: 'google' | 'apple'): void {
    this.showGoogleModal = false;
    this.toast.info(`${provider} OAuth not connected — use the demo buttons.`, 'ℹ');
  }

  demoLogin(role: 'user' | 'admin'): void {
    const creds = role === 'admin'
      ? { email: 'admin@shopverse.com', password: 'admin123' }
      : { email: 'rabie@shopverse.com', password: 'user123' };
    this.form.setValue(creds);
    this.submit();
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.error   = '';

    this.authService.login({
      email:    this.form.value.email!,
      password: this.form.value.password!,
    }).subscribe({
      next: (user) => {
        this.loading = false;
        this.toast.success(`Welcome back, ${user.name}! 👋`, '✓');
        this.router.navigate([user.role === 'admin' ? '/admin' : '/']);
      },
      error: (err: Error) => {
        this.loading = false;
        this.error   = err.message;
      },
    });
  }
}
