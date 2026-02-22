import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { CommonModule } from '@angular/common';
import { COUNTRY_CODES } from '../../shared/models/user';

function passwordMatchValidator(control: AbstractControl) {
  const pass    = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;
  if (pass && confirm && pass !== confirm) return { passwordMismatch: true };
  return null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private fb          = inject(FormBuilder);
  private authService = inject(AuthService);
  private router      = inject(Router);
  private toast       = inject(ToastService);

  countryCodes    = COUNTRY_CODES;
  selectedCountry = COUNTRY_CODES[0];

  form = this.fb.group({
    name:            ['', [Validators.required, Validators.minLength(2)]],
    email:           ['', [Validators.required, Validators.email]],
    countryCode:     ['+216'],
    phone:           ['', [Validators.pattern(/^[0-9]{6,15}$/)]],
    password:        ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]],
  }, { validators: passwordMatchValidator });

  error   = '';
  loading = false;
  showPassword        = false;
  showConfirmPassword = false;
  showCountryDropdown = false;

  get nameCtrl()    { return this.form.get('name'); }
  get emailCtrl()   { return this.form.get('email'); }
  get phoneCtrl()   { return this.form.get('phone'); }
  get passwordCtrl(){ return this.form.get('password'); }
  get confirmCtrl() { return this.form.get('confirmPassword'); }

  togglePassword()        { this.showPassword = !this.showPassword; }
  toggleConfirmPassword() { this.showConfirmPassword = !this.showConfirmPassword; }
  toggleCountryDropdown() { this.showCountryDropdown = !this.showCountryDropdown; }

  selectCountry(c: typeof COUNTRY_CODES[0]): void {
    this.selectedCountry = c;
    this.form.patchValue({ countryCode: c.code });
    this.showCountryDropdown = false;
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.error   = '';

    this.authService.register({
      name:        this.form.value.name!,
      email:       this.form.value.email!,
      password:    this.form.value.password!,
      phone:       this.form.value.phone || undefined,
      countryCode: this.selectedCountry.code,
      countryFlag: this.selectedCountry.flag,
    }).subscribe({
      next: (user) => {
        this.loading = false;
        this.toast.success(`Welcome to ShopVerse, ${user.name}! 🎉`, '✓');
        this.router.navigate(['/']);
      },
      error: (err: Error) => {
        this.loading = false;
        this.error = err.message;
      },
    });
  }
}
