import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface ApiProduct {
  id: number; name: string; description: string; urlImg: string;
  price: number; previousPrice: number | null; reviews: number;
  isActive: boolean; categoryId: number; categoryName: string; categoryIcon: string;
}
export interface ApiCategory { id: number; name: string; description: string; icon: string; }
export interface ApiUser { id: number; name: string; email: string; role: string; phone: string | null; countryCode: string | null; countryFlag: string | null; status: string; createdAt: string; }
export interface ApiOrder {
  id: number; userId: number; userName: string; userEmail: string;
  status: string; total: number; createdAt: string; updatedAt: string;
  items: ApiOrderItem[];
}
export interface ApiOrderItem { id: number; productId: number; productName: string; productImg: string; quantity: number; price: number; }
export interface PaginatedResponse<T> { data: T[]; total: number; page: number; pageSize: number; }
export interface ProductFilters { search?: string; categoryId?: number; minPrice?: number; maxPrice?: number; sortBy?: string; page?: number; pageSize?: number; }
export interface DashboardStats { totalProducts: number; totalUsers: number; totalOrders: number; pendingOrders: number; proceedingOrders: number; deliveredOrders: number; totalRevenue: number; avgOrderValue: number; productsByCategory: { category: string; count: number; revenue: number }[]; }

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
  role?: string;
  phone?: string;
  countryCode?: string;
  countryFlag?: string;
}

export interface UpdateUserDto {
  name: string;
  email: string;
  role: string;
  phone?: string;
  countryCode?: string;
  countryFlag?: string;
  password?: string | null;
}

export interface UpdateUserRoleDto {
  role: string;
}

export interface CreateCategoryDto {
  name: string;
  description: string;
  icon?: string;
}

export interface UpdateCategoryDto {
  name: string;
  description: string;
  icon?: string;
}

@Injectable({ providedIn: 'root' })
export class BackendApiService {
  private http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  // ── Products ────────────────────────────────────────────────────────────────
  getProducts(f?: ProductFilters): Observable<PaginatedResponse<ApiProduct>> {
    let params = new HttpParams()
      .set('page', String(f?.page ?? 1))
      .set('pageSize', String(f?.pageSize ?? 200));
    if (f?.search)      params = params.set('search', f.search);
    if (f?.categoryId)  params = params.set('categoryId', String(f.categoryId));
    if (f?.minPrice)    params = params.set('minPrice', String(f.minPrice));
    if (f?.maxPrice)    params = params.set('maxPrice', String(f.maxPrice));
    if (f?.sortBy)      params = params.set('sortBy', f.sortBy);
    return this.http.get<PaginatedResponse<ApiProduct>>(`${this.base}/products`, { params })
      .pipe(catchError(this.handleError));
  }

  getProduct(id: number): Observable<ApiProduct> {
    return this.http.get<ApiProduct>(`${this.base}/products/${id}`).pipe(catchError(this.handleError));
  }

  createProduct(data: { name: string; description: string; urlImg: string; price: number; previousPrice?: number | null; reviews: number; categoryId: number }): Observable<ApiProduct> {
    return this.http.post<ApiProduct>(`${this.base}/products`, data).pipe(catchError(this.handleError));
  }

  updateProduct(id: number, data: { name: string; description: string; urlImg: string; price: number; previousPrice?: number | null; reviews: number; categoryId: number; isActive: boolean }): Observable<ApiProduct> {
    return this.http.put<ApiProduct>(`${this.base}/products/${id}`, data).pipe(catchError(this.handleError));
  }

  deleteProduct(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/products/${id}`).pipe(catchError(this.handleError));
  }

  // ── Categories ──────────────────────────────────────────────────────────────
  getCategories(): Observable<ApiCategory[]> {
    return this.http.get<ApiCategory[]>(`${this.base}/categories`).pipe(catchError(this.handleError));
  }

  getCategory(id: number): Observable<ApiCategory> {
    return this.http.get<ApiCategory>(`${this.base}/categories/${id}`).pipe(catchError(this.handleError));
  }

  createCategory(data: CreateCategoryDto): Observable<ApiCategory> {
    return this.http.post<ApiCategory>(`${this.base}/categories`, data).pipe(catchError(this.handleError));
  }

  updateCategory(id: number, data: UpdateCategoryDto): Observable<ApiCategory> {
    return this.http.put<ApiCategory>(`${this.base}/categories/${id}`, data).pipe(catchError(this.handleError));
  }

  deleteCategory(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/categories/${id}`).pipe(catchError(this.handleError));
  }

  // ── Users ───────────────────────────────────────────────────────────────────
  getUsers(): Observable<ApiUser[]> {
    return this.http.get<ApiUser[]>(`${this.base}/users`).pipe(catchError(this.handleError));
  }

  getUser(id: number): Observable<ApiUser> {
    return this.http.get<ApiUser>(`${this.base}/users/${id}`).pipe(catchError(this.handleError));
  }

  createUser(data: CreateUserDto): Observable<ApiUser> {
    return this.http.post<ApiUser>(`${this.base}/users`, data).pipe(catchError(this.handleError));
  }

  updateUser(id: number, data: UpdateUserDto): Observable<ApiUser> {
    return this.http.put<ApiUser>(`${this.base}/users/${id}`, data).pipe(catchError(this.handleError));
  }

  updateUserStatus(id: number, status: string): Observable<ApiUser> {
    return this.http.patch<ApiUser>(`${this.base}/users/${id}/status`, { status }).pipe(catchError(this.handleError));
  }

  updateUserRole(id: number, role: string): Observable<ApiUser> {
    return this.http.patch<ApiUser>(`${this.base}/users/${id}/role`, { role }).pipe(catchError(this.handleError));
  }

  deleteUser(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/users/${id}`).pipe(catchError(this.handleError));
  }

  // ── Orders ──────────────────────────────────────────────────────────────────
  getOrders(): Observable<ApiOrder[]> {
    return this.http.get<ApiOrder[]>(`${this.base}/orders`).pipe(catchError(this.handleError));
  }

  getOrder(id: number): Observable<ApiOrder> {
    return this.http.get<ApiOrder>(`${this.base}/orders/${id}`).pipe(catchError(this.handleError));
  }

  createOrder(items: { productId: number; quantity: number; price: number }[]): Observable<ApiOrder> {
    return this.http.post<ApiOrder>(`${this.base}/orders`, { items }).pipe(catchError(this.handleError));
  }

  updateOrderStatus(id: number, status: string): Observable<ApiOrder> {
    return this.http.patch<ApiOrder>(`${this.base}/orders/${id}/status`, { status }).pipe(catchError(this.handleError));
  }

  deleteOrder(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/orders/${id}`).pipe(catchError(this.handleError));
  }

  // ── Dashboard ───────────────────────────────────────────────────────────────
  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.base}/dashboard/stats`).pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    const msg = error?.error?.message ?? error?.message ?? 'API error';
    console.error('[BackendAPI]', error.status, msg);
    return throwError(() => new Error(msg));
  }
}