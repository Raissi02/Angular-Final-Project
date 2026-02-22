import { Component, inject, input, signal, effect } from '@angular/core';
import { ProductService } from '../core/services/product.service';
import { FavoritesService } from '../core/services/favorites.service';
import { ToastService } from '../core/services/toast.service';
import { CartService } from '../core/services/cart.service';
import { Product } from '../shared/models/product';
import { AsyncPipe, CommonModule, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-product',
  imports: [
    CommonModule,       // <- needed for *ngIf, *ngFor, [ngStyle], etc.
    CurrencyPipe,
    RouterLink,
  ],
  templateUrl: './product.component.html',
})
export class ProductComponent {
  private productService = inject(ProductService);
  private favoritesService = inject(FavoritesService);
  private toastService = inject(ToastService);
  private cartService = inject(CartService);

  id = input.required<string>();

  // signal to hold the fetched product
  product = signal<Product | undefined>(undefined);

  constructor() {
    // fetch product once per id change
    effect(() => {
      const productId = this.id();
      this.productService.getById(productId)
        .pipe(catchError(() => of(undefined)))
        .subscribe(p => this.product.set(p));
    });
  }

  getFavoriteStyles(productId: string) {
  return this.isFavorite(productId)
    ? { background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }
    : { background: 'rgba(45,212,191,0.06)', color: '#64748b', border: '1px solid rgba(45,212,191,0.1)' };
}

  // Favorites
  isFavorite(productId: string): boolean {
    return this.favoritesService.isFavorite(productId);
  }

  toggleFavorite(productId: string): void {
    this.favoritesService.toggle(productId);
  }

  // Cart
  addToCart(product: Product): void {
    const wasInCart = this.cartService.cartItems().some(p => p.product.id === product.id);
    this.cartService.addToCart(product);
    this.toastService.success(
      wasInCart ? `${product.name} quantity updated in cart!` : `${product.name} added to cart!`,
      '🛒'
    );
  }
}
