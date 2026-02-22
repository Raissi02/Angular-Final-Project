import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FavoritesService } from '../core/services/favorites.service';
import { ProductService } from '../core/services/product.service';
import { CartService } from '../core/services/cart.service';
import { ToastService } from '../core/services/toast.service';
import { Product } from '../shared/models/product';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-favorites',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './favorites.component.html',
})
export class FavoritesComponent implements OnInit {
  private favoritesService = inject(FavoritesService);
  private productService   = inject(ProductService);
  private cartService      = inject(CartService);
  private toast            = inject(ToastService);

  // Use a plain array (not WritableSignal) so the template @for works simply
  favoriteProducts: Product[] = [];
  loading = true;

  get count() { return this.favoriteProducts.length; }

  ngOnInit(): void {
    this.productService.getAll().subscribe(all => {
      const ids = this.favoritesService.getAll();
      this.favoriteProducts = all.filter(p => ids.includes(p.id));
      this.loading = false;
    });
  }

  getDiscount(product: Product): number {
    if (!product.previousPrice) return 0;
    return Math.round(((product.previousPrice - product.price) / product.previousPrice) * 100);
  }

  removeFavorite(productId: string): void {
    this.favoritesService.remove(productId);
    this.favoriteProducts = this.favoriteProducts.filter(p => p.id !== productId);
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
    this.toast.success(`${product.name} added to cart!`, '🛒');
  }
}
