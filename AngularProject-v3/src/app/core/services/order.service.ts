import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap, catchError, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { Order, OrderStatus } from '../../shared/models/order';
import { BackendApiService, ApiOrder } from './backend-api.service';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private api = inject(BackendApiService);
  private ordersSignal = signal<Order[]>([]);
  orders = this.ordersSignal.asReadonly();

  /** Load all orders from backend (admin sees all, user sees own) */
  loadAll(): Observable<Order[]> {
    return this.api.getOrders().pipe(
      map(list => list.map(o => this.toOrder(o))),
      tap(orders => this.ordersSignal.set(orders)),
      catchError(() => of(this.ordersSignal()))
    );
  }

  getAll(): Order[] { return this.ordersSignal(); }

  getByStatus(status: OrderStatus): Order[] {
    return this.ordersSignal().filter(o => o.status === status);
  }

  /** Place a new order via backend */
  placeOrder(items: { productId: number; quantity: number; price: number }[]): Observable<Order> {
    return this.api.createOrder(items).pipe(
      map(o => this.toOrder(o)),
      tap(order => this.ordersSignal.update(list => [...list, order]))
    );
  }

  /** Update order status via backend, then update local cache */
  updateStatus(id: string, status: OrderStatus): Observable<Order> {
    return this.api.updateOrderStatus(Number(id), status).pipe(
      map(o => this.toOrder(o)),
      tap(updated => this.ordersSignal.update(list =>
        list.map(o => o.id === id ? updated : o)
      ))
    );
  }

  deleteOrder(id: string): Observable<void> {
    return this.api.deleteOrder(Number(id)).pipe(
      tap(() => this.ordersSignal.update(list => list.filter(o => o.id !== id))),
      map(() => void 0)
    );
  }

  getStats() {
    const all = this.ordersSignal();
    const delivered = all.filter(o => o.status === 'delivered');
    return {
      total:     all.length,
      pending:   all.filter(o => o.status === 'pending').length,
      proceeding:all.filter(o => o.status === 'proceeding').length,
      delivered: delivered.length,
      revenue:   delivered.reduce((s, o) => s + o.total, 0),
      avgOrderValue: all.length > 0 ? all.reduce((s, o) => s + o.total, 0) / all.length : 0,
    };
  }

  private toOrder(o: ApiOrder): Order {
    return {
      id: String(o.id), userId: String(o.userId),
      userName: o.userName, userEmail: o.userEmail,
      status: o.status as OrderStatus, total: o.total,
      createdAt: o.createdAt, updatedAt: o.updatedAt,
      items: o.items.map(i => ({
        productId: String(i.productId), productName: i.productName,
        productImg: i.productImg, quantity: i.quantity, price: i.price,
      })),
    };
  }
}
