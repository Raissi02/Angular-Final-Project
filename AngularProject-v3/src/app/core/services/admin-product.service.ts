import { Injectable, signal } from '@angular/core';
import { Product } from '../../shared/models/product';

/**
 * Thin in-memory cache for the admin products tab.
 * All writes go through BackendApiService first.
 * ProductService.getAll() -> syncFromBackend() to populate.
 */
@Injectable({ providedIn: 'root' })
export class AdminProductService {
  private productsSignal = signal<Product[]>([]);
  products = this.productsSignal.asReadonly();

  getAll(): Product[] { return this.productsSignal(); }
  getById(id: string): Product | undefined { return this.productsSignal().find(p => p.id === id); }

  syncFromBackend(products: Product[]): void { this.productsSignal.set([...products]); }

  addProduct(product: Product): void { this.productsSignal.update(list => [...list, product]); }

  updateProduct(id: string, data: Partial<Product>): void {
    this.productsSignal.update(list => {
      const idx = list.findIndex(p => p.id === id);
      if (idx === -1) return list;
      const copy = [...list];
      copy[idx] = { ...copy[idx], ...data };
      return copy;
    });
  }

  removeProduct(id: string): void {
    this.productsSignal.update(list => list.filter(p => p.id !== id));
  }
}
