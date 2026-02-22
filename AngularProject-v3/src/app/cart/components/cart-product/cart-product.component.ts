import { Component, input, inject, computed } from '@angular/core';
import { CartProduct } from '../../../shared/models/cart-product';
import { CurrencyPipe } from '@angular/common';
import { CartService } from '../../../core/services/cart.service';

@Component({
  standalone: true,
  selector: 'app-cart-product',
  imports: [CurrencyPipe],
  templateUrl: './cart-product.component.html',
})
export class CartProductComponent {
  cartProduct = input.required<CartProduct>();
  private cartService = inject(CartService);

  total = computed(() => this.cartProduct().product.price * this.cartProduct().quantity);

  updateQuantity(delta: number): void {
    this.cartService.updateQuantity(this.cartProduct().product.id, delta);
  }

  removeProduct(): void {
    this.cartService.remove(this.cartProduct().product.id);
  }
}
