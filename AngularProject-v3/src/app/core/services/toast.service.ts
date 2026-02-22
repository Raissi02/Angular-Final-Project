import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
  icon?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private toasts = signal<Toast[]>([]);
  readonly toasts$ = this.toasts.asReadonly();
  private nextId = 1;

  show(message: string, type: 'success' | 'error' | 'info' = 'success', icon?: string): void {
    const id = this.nextId++;
    this.toasts.update(t => [...t, { id, message, type, icon }]);
    setTimeout(() => this.remove(id), 3500);
  }

  remove(id: number): void {
    this.toasts.update(t => t.filter(toast => toast.id !== id));
  }

  success(message: string, icon = '✓'): void { this.show(message, 'success', icon); }
  error(message: string, icon = '✕'): void { this.show(message, 'error', icon); }
  info(message: string, icon = 'ℹ'): void { this.show(message, 'info', icon); }
}
