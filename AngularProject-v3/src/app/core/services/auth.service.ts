import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { User, LoginDto, RegisterDto } from '../../shared/models/user';
import { environment } from '../../../environments/environment';

export const JWT_KEY = 'shopverse_jwt';
const USER_KEY = 'shopverse_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly apiUrl = environment.apiUrl;

  private currentUserSignal = signal<User | null>(this.loadFromStorage());
  currentUser = this.currentUserSignal.asReadonly();
  isLoggedIn = computed(() => this.currentUserSignal() !== null);
  isAdmin    = computed(() => this.currentUserSignal()?.role === 'admin');

  getToken(): string | null { return localStorage.getItem(JWT_KEY); }

  private loadFromStorage(): User | null {
    try { const raw = localStorage.getItem(USER_KEY); return raw ? JSON.parse(raw) : null; }
    catch { return null; }
  }

  /** Login via backend. Returns Observable<User>. */
  login(dto: LoginDto): Observable<User> {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, dto).pipe(
      tap(res => {
        localStorage.setItem(JWT_KEY, res.token);
        const user: User = {
          id: String(res.id), name: res.name, email: res.email,
          role: res.role, phone: res.phone, countryCode: res.countryCode,
          countryFlag: res.countryFlag, status: res.status,
          createdAt: new Date().toISOString(),
        };
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        this.currentUserSignal.set(user);
      }),
      catchError(err => {
        const msg = err?.error?.message ?? 'Invalid email or password.';
        return throwError(() => new Error(msg));
      })
    );
  }

  /** Register via backend. Returns Observable<User>. */
  register(dto: RegisterDto): Observable<User> {
    return this.http.post<any>(`${this.apiUrl}/auth/register`, dto).pipe(
      tap(res => {
        localStorage.setItem(JWT_KEY, res.token);
        const user: User = {
          id: String(res.id), name: res.name, email: res.email,
          role: res.role, phone: res.phone, countryCode: res.countryCode,
          countryFlag: res.countryFlag, status: res.status,
          createdAt: new Date().toISOString(),
        };
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        this.currentUserSignal.set(user);
      }),
      catchError(err => {
        const msg = err?.error?.message ?? 'Registration failed.';
        return throwError(() => new Error(msg));
      })
    );
  }

  logout(): void {
    localStorage.removeItem(JWT_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  /** Update local cached user (e.g. after profile edit) */
  updateLocalUser(data: Partial<User>): void {
    const current = this.currentUserSignal();
    if (!current) return;
    const updated = { ...current, ...data };
    localStorage.setItem(USER_KEY, JSON.stringify(updated));
    this.currentUserSignal.set(updated);
  }
}
