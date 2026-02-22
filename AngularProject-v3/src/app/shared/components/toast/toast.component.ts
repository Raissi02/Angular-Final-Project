import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-toast',
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      @for (toast of toastService.toasts$(); track toast.id) {
        <div
          class="flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl pointer-events-auto animate-fade-in-up"
          [style]="getStyle(toast.type)"
        >
          <span class="text-lg font-bold flex-shrink-0">{{ toast.icon }}</span>
          <span class="text-sm font-medium">{{ toast.message }}</span>
          <button (click)="toastService.remove(toast.id)" class="ml-2 opacity-60 hover:opacity-100 transition-opacity text-lg leading-none">×</button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  toastService = inject(ToastService);

  getStyle(type: string): string {
    if (type === 'success') return 'background: linear-gradient(135deg, #065f46, #047857); color: #d1fae5; border: 1px solid rgba(52,211,153,0.3); min-width: 260px;';
    if (type === 'error') return 'background: linear-gradient(135deg, #7f1d1d, #991b1b); color: #fecaca; border: 1px solid rgba(239,68,68,0.3); min-width: 260px;';
    return 'background: linear-gradient(135deg, #1e3a5f, #1e40af); color: #bfdbfe; border: 1px solid rgba(96,165,250,0.3); min-width: 260px;';
  }
}
