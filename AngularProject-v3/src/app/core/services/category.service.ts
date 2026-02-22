import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of } from 'rxjs';
import { Category } from '../../shared/models/category';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  // In-memory cache for synchronous access (sidebar, filters, dropdowns)
  private cache = signal<Category[]>([]);
  categories = this.cache.asReadonly();

  /** Load all categories from backend. Caches result. */
  loadAll(): Observable<Category[]> {
    return this.http.get<any[]>(`${this.apiUrl}/categories`).pipe(
      tap(list => {
        const cats: Category[] = list.map(c => ({
          id: String(c.id), 
          name: c.name, 
          description: c.description, 
          icon: c.icon,
        }));
        this.cache.set(cats);
      }),
      catchError(() => of(this.cache()))
    );
  }

  /** Create a new category */
  createCategory(categoryData: Partial<Category>): Observable<Category> {
    return this.http.post<any>(`${this.apiUrl}/categories`, categoryData).pipe(
      tap(newCategory => {
        // Add the new category to cache
        const category: Category = {
          id: String(newCategory.id),
          name: newCategory.name,
          description: newCategory.description,
          icon: newCategory.icon,
        };
        this.cache.update(cats => [...cats, category]);
      })
    );
  }

  /** Update an existing category */
  updateCategory(id: string, categoryData: Partial<Category>): Observable<Category> {
    return this.http.put<any>(`${this.apiUrl}/categories/${id}`, categoryData).pipe(
      tap(updatedCategory => {
        // Update the category in cache
        this.cache.update(cats => 
          cats.map(c => c.id === id ? {
            id: String(updatedCategory.id),
            name: updatedCategory.name,
            description: updatedCategory.description,
            icon: updatedCategory.icon,
          } : c)
        );
      })
    );
  }

  /** Delete a category */
  deleteCategory(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/categories/${id}`).pipe(
      tap(() => {
        // Remove from cache
        this.cache.update(cats => cats.filter(c => c.id !== id));
      })
    );
  }

  getAll(): Category[] { return this.cache(); }
  getById(id: string): Category | undefined { return this.cache().find(c => c.id === id); }
}