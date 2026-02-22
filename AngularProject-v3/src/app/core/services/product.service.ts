import { Injectable, inject } from '@angular/core';
import { Product } from '../../shared/models/product';
import { Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { BackendApiService, ProductFilters } from './backend-api.service';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private api = inject(BackendApiService);
  productsCache: Product[] = [];

  getAll(filters?: ProductFilters): Observable<Product[]> {
    return this.api.getProducts({ pageSize: 200, ...filters }).pipe(
      map(resp => resp.data.map(p => this.toProduct(p))),
      tap(products => this.productsCache = products),
      catchError(() => of(this.productsCache))
    );
  }

  getOffers(): Observable<Product[]> {
    return this.getAll().pipe(map(p => p.slice(0, 5)));
  }

  getById(id: string): Observable<Product | undefined> {
    return this.api.getProduct(Number(id)).pipe(
      map(p => this.toProduct(p)),
      catchError(() => of(this.productsCache.find(p => p.id === id)))
    );
  }

  private toProduct(p: any): Product {
    return {
      id: String(p.id), name: p.name, description: p.description,
      urlImg: p.urlImg, price: p.price, previousPrice: p.previousPrice ?? null,
      reviews: p.reviews, categoryId: String(p.categoryId),
    };
  }
}
