import { Component, input, output } from '@angular/core';
import { Product } from '../../../shared/models/product';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

// Reliable product images by category
const FALLBACK_IMAGES: Record<string, string> = {
  '1': 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80',   // Electronics
  '2': 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&q=80',   // Fashion
  '3': 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&q=80',   // Jewelry
  '4': 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80',      // Home
};

const CATEGORY_LABELS: Record<string, string> = {
  '1': '⚡ Electronics', '2': '👗 Fashion', '3': '💍 Jewelry', '4': '🏠 Home'
};

@Component({
  standalone: true,
  selector: 'app-home-product',
  imports: [CurrencyPipe, DecimalPipe, RouterLink],
  templateUrl: './home-product.component.html',
})
export class HomeProductComponent {
  product = input.required<Product>();
  isFavorite = input<boolean>(false);
  favoriteToggle = output<MouseEvent>();
  addToCartClick = output<MouseEvent>();

  onFavoriteClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.favoriteToggle.emit(event);
  }

  onAddToCart(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.addToCartClick.emit(event);
  }

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    const fallback = FALLBACK_IMAGES[this.product().categoryId ?? ''] ?? FALLBACK_IMAGES['1'];
    if (img.src !== fallback) img.src = fallback;
  }

  starRating(): number {
    const r = this.product().reviews;
    if (r > 3000) return 5;
    if (r > 1000) return 4;
    if (r > 500) return 4;
    return 3;
  }

  getCategoryLabel(): string {
    return CATEGORY_LABELS[this.product().categoryId ?? ''] ?? '📦 Other';
  }

  getDiscount(): number | null {
    const pp = this.product().previousPrice;
    const p = this.product().price;
    if (!pp || pp <= p) return null;
    return Math.round((1 - p / pp) * 100);
  }
}
