import { Injectable, signal, computed } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly KEY = 'shopverse_favorites';
  private idsSignal = signal<string[]>(this.load());

  favoriteIds = this.idsSignal.asReadonly();
  count = computed(() => this.idsSignal().length);

  private load(): string[] {
    return JSON.parse(localStorage.getItem(this.KEY) || '[]');
  }

  private save(ids: string[]): void {
    localStorage.setItem(this.KEY, JSON.stringify(ids));
    this.idsSignal.set([...ids]);
  }

  isFavorite(productId: string): boolean {
    return this.idsSignal().includes(productId);
  }

  toggle(productId: string): void {
    const ids = this.idsSignal();
    const updated = ids.includes(productId)
      ? ids.filter(id => id !== productId)
      : [...ids, productId];
    this.save(updated);
  }

  add(productId: string): void {
    if (!this.isFavorite(productId)) this.save([...this.idsSignal(), productId]);
  }

  remove(productId: string): void {
    this.save(this.idsSignal().filter(id => id !== productId));
  }

  getAll(): string[] { return this.idsSignal(); }
}
