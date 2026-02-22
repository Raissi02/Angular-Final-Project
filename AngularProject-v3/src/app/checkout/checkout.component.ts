import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CartProduct } from '../shared/models/cart-product';
import { CartService } from '../core/services/cart.service';
import { OrderService } from '../core/services/order.service';
import { ToastService } from '../core/services/toast.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, ReactiveFormsModule],
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent implements OnInit {
  private fb           = inject(FormBuilder);
  private router       = inject(Router);
  private cartService  = inject(CartService);
  private orderService = inject(OrderService);
  private toast        = inject(ToastService);

  cartProducts: CartProduct[] = [];
  total     = 0;
  step      = 1;
  submitting = false;

  shippingForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName:  ['', Validators.required],
    email:     ['', [Validators.required, Validators.email]],
    address:   ['', Validators.required],
    city:      ['', Validators.required],
    zip:       ['', Validators.required],
  });

  paymentForm = this.fb.group({
    cardName:   ['', Validators.required],
    cardNumber: ['', [Validators.required, Validators.minLength(16)]],
    expiry:     ['', Validators.required],
    cvv:        ['', [Validators.required, Validators.minLength(3)]],
  });

  ngOnInit(): void {
    this.cartProducts = this.cartService.cartItems();
    this.total = this.cartService.total();
    if (this.cartProducts.length === 0) this.router.navigate(['/cart']);
  }

  nextStep(): void { if (this.step < 3) this.step++; }
  prevStep(): void { if (this.step > 1) this.step--; }

  placeOrder(): void {
    this.submitting = true;

    const items = this.cartProducts.map(cp => ({
      productId: Number(cp.product.id),
      quantity:  cp.quantity,
      price:     cp.product.price,
    }));

    this.orderService.placeOrder(items).subscribe({
      next: () => {
        this.cartService.clear();
        this.toast.success('Order placed successfully! 🎉', '✓');
        this.router.navigate(['/PaymentSuccess']);
      },
      error: (err: Error) => {
        this.submitting = false;
        this.toast.error('Failed to place order: ' + err.message, '✕');
      },
    });
  }
}
