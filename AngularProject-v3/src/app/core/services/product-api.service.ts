import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Product } from '../../shared/models/product';
import { BackendApiService } from './backend-api.service';

@Injectable({ providedIn: 'root' })
export class ProductApiService {
  private api = inject(BackendApiService);

  getProducts(): Observable<Product[]> {
    return this.api.getProducts({ pageSize: 200 }).pipe(
      map(resp => resp.data.map(p => this.toProduct(p))),
      catchError(() => of([]))
    );
  }

  getProduct(id: string): Observable<Product | undefined> {
    return this.api.getProduct(Number(id)).pipe(
      map(p => this.toProduct(p)),
      catchError(() => of(undefined))
    );
  }

  private toProduct(p: any): Product {
    return { id: String(p.id), name: p.name, description: p.description, urlImg: p.urlImg, price: p.price, previousPrice: p.previousPrice ?? null, reviews: p.reviews, categoryId: String(p.categoryId) };
  }
}
