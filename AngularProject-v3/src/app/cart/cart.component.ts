import { Component, inject } from '@angular/core';
import { CartProductComponent } from './components/cart-product/cart-product.component';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/services/cart.service';

@Component({
  standalone: true,
  selector: 'app-cart',
  imports: [CartProductComponent, CurrencyPipe, RouterLink],
  templateUrl: './cart.component.html',
})
export class CartComponent {
  cartService = inject(CartService);

  get cartProducts() { return this.cartService.cartItems(); }
  get total() { return this.cartService.total(); }

  updateCart(): void { this.cartService.reload(); }
}
