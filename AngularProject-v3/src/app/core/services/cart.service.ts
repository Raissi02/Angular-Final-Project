import { Injectable, signal, computed } from '@angular/core';
import { CartProduct } from '../../shared/models/cart-product';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly KEY = 'cart-products';
  private cartSignal = signal<CartProduct[]>(this.load());

  cartItems = this.cartSignal.asReadonly();
  count = computed(() => this.cartSignal().reduce((acc, p) => acc + p.quantity, 0));
  total = computed(() => this.cartSignal().reduce((acc, p) => acc + p.product.price * p.quantity, 0));

  private load(): CartProduct[] {
    try { return JSON.parse(localStorage.getItem(this.KEY) || '[]'); }
    catch { return []; }
  }

  private persist(cart: CartProduct[]): void {
    localStorage.setItem(this.KEY, JSON.stringify(cart));
    this.cartSignal.set([...cart]);
  }

  addToCart(product: import('../../shared/models/product').Product): void {
    const cart = [...this.cartSignal()];
    const idx = cart.findIndex(p => p.product.id === product.id);
    if (idx !== -1) {
      cart[idx] = { ...cart[idx], quantity: cart[idx].quantity + 1 };
    } else {
      cart.push({ product, quantity: 1 });
    }
    this.persist(cart);
  }

  updateQuantity(productId: string, delta: number): void {
    const cart = this.cartSignal().map(p =>
      p.product.id === productId
        ? { ...p, quantity: Math.max(1, p.quantity + delta) }
        : p
    );
    this.persist(cart);
  }

  remove(productId: string): void {
    this.persist(this.cartSignal().filter(p => p.product.id !== productId));
  }

  clear(): void {
    this.persist([]);
  }

  reload(): void {
    this.cartSignal.set(this.load());
  }
}
