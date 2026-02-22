import { Component, inject, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { Product } from '../shared/models/product';
import { HomeProductComponent } from './components/home-product/home-product.component';
import { ProductService } from '../core/services/product.service';
import { FavoritesService } from '../core/services/favorites.service';
import { CartService } from '../core/services/cart.service';
import { CategoryService } from '../core/services/category.service';
import { ToastService } from '../core/services/toast.service';
import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { FormsModule } from '@angular/forms';

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'alpha-asc' | 'alpha-desc';
const PAGE_SIZE = 12;

@Component({
  standalone: true,
  selector: 'app-home',
  imports: [HomeProductComponent, AsyncPipe, CurrencyPipe, RouterLink, FormsModule],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit, OnDestroy {
  productService   = inject(ProductService);
  favoritesService = inject(FavoritesService);
  cartService      = inject(CartService);
  categoryService  = inject(CategoryService);
  toastService     = inject(ToastService);

  productOffers$: Observable<Product[]>;
  private allProducts: Product[] = [];

  searchQuery      = signal('');
  selectedCategory = signal('');
  sortBy           = signal<SortOption>('default');
  priceMin         = signal<number | null>(null);
  priceMax         = signal<number | null>(null);
  sidebarOpen      = signal(true);

  readonly sidebarStats = [
    { label: 'Orders today',       value: '1,284', color: '#2dd4bf' },
    { label: 'Happy customers',    value: '98.7%', color: '#fbbf24' },
    { label: 'Free shipping over', value: '$50',   color: '#2dd4bf' },
  ];

  activeSlide = signal(0);
  private slideCount = 0;
  private carouselInterval: ReturnType<typeof setInterval> | null = null;

  filteredProducts = signal<Product[]>([]);
  currentPage      = signal(1);
  readonly pageSize = PAGE_SIZE;

  totalPages = computed(() => Math.max(1, Math.ceil(this.filteredProducts().length / this.pageSize)));

  pagedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredProducts().slice(start, start + this.pageSize);
  });

  pageNumbers = computed(() => {
    const total = this.totalPages(), current = this.currentPage();
    const pages: (number | '...')[] = [];
    if (total <= 7) { for (let i = 1; i <= total; i++) pages.push(i); }
    else {
      pages.push(1);
      if (current > 3) pages.push('...');
      for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) pages.push(i);
      if (current < total - 2) pages.push('...');
      pages.push(total);
    }
    return pages;
  });

  // Template-bound getters
  get favCount()         { return this.favoritesService.count(); }
  get categories()       { return this.categoryService.getAll(); }
  get hasActiveFilters() {
    return !!(this.searchQuery() || this.selectedCategory() || this.priceMin() || this.priceMax() || this.sortBy() !== 'default');
  }

  constructor() {
    this.productOffers$ = this.productService.getOffers();
  }

  ngOnInit(): void {
    this.categoryService.loadAll().subscribe(() => {
      this.productService.getAll().pipe(
        tap(products => {
          this.allProducts = products;
          this.applyFilters();
          this.slideCount = Math.min(products.length, 5);
          this.startCarousel();
        })
      ).subscribe();
    });
  }

  ngOnDestroy(): void {
    if (this.carouselInterval) clearInterval(this.carouselInterval);
  }

  private startCarousel(): void {
    if (this.slideCount < 2) return;
    this.carouselInterval = setInterval(() => {
      this.activeSlide.update(s => (s + 1) % this.slideCount);
    }, 4000);
  }

  applyFilters(): void {
    let result = [...this.allProducts];
    const q = this.searchQuery().toLowerCase().trim();
    const cat = this.selectedCategory();
    const min = this.priceMin(), max = this.priceMax();

    if (q)   result = result.filter(p => p.name.toLowerCase().includes(q) || (p.description||'').toLowerCase().includes(q));
    if (cat) result = result.filter(p => p.categoryId === cat);
    if (min != null) result = result.filter(p => p.price >= min);
    if (max != null) result = result.filter(p => p.price <= max);

    const sort = this.sortBy();
    if (sort === 'price-asc')  result.sort((a,b) => a.price - b.price);
    if (sort === 'price-desc') result.sort((a,b) => b.price - a.price);
    if (sort === 'alpha-asc')  result.sort((a,b) => a.name.localeCompare(b.name));
    if (sort === 'alpha-desc') result.sort((a,b) => b.name.localeCompare(a.name));

    this.filteredProducts.set(result);
    this.currentPage.set(1);
  }

  // Template event handlers (matching HTML template names exactly)
  onSearch(value: string)           { this.searchQuery.set(value);       this.applyFilters(); }
  onSearchChange(value: string)     { this.onSearch(value); }
  onCategory(catId: string)         { this.selectedCategory.set(catId);  this.applyFilters(); }
  onCategoryChange(catId: string)   { this.onCategory(catId); }
  onSort(value: string)             { this.sortBy.set(value as SortOption); this.applyFilters(); }
  onSortChange(value: string)       { this.onSort(value); }
  onPriceMin(v: string)             { this.priceMin.set(v ? Number(v) : null); this.applyFilters(); }
  onPriceMinChange(v: string)       { this.onPriceMin(v); }
  onPriceMax(v: string)             { this.priceMax.set(v ? Number(v) : null); this.applyFilters(); }
  onPriceMaxChange(v: string)       { this.onPriceMax(v); }

  clearFilters(): void {
    this.searchQuery.set(''); this.selectedCategory.set('');
    this.sortBy.set('default'); this.priceMin.set(null); this.priceMax.set(null);
    this.applyFilters();
  }

  // Carousel
  setSlide(i: number): void   { this.activeSlide.set(i); }
  prevSlide(): void            { this.activeSlide.update(s => (s - 1 + this.slideCount) % Math.max(1, this.slideCount)); }
  nextSlide(): void            { this.activeSlide.update(s => (s + 1) % Math.max(1, this.slideCount)); }

  // Pagination
  goToPage(p: number | '...'): void {
    if (typeof p === 'number') { this.currentPage.set(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  }
  prevPage(): void { if (this.currentPage() > 1) this.goToPage(this.currentPage() - 1); }
  nextPage(): void { if (this.currentPage() < this.totalPages()) this.goToPage(this.currentPage() + 1); }
  goToPrev()  { this.prevPage(); }
  goToNext()  { this.nextPage(); }

  toggleSidebar() { this.sidebarOpen.update(v => !v); }

  addToCart(product: Product, event?: MouseEvent): void {
    event?.stopPropagation();
    const wasInCart = this.cartService.cartItems().some(p => p.product.id === product.id);
    this.cartService.addToCart(product);
    this.toastService.success(wasInCart ? `${product.name} quantity updated!` : `${product.name} added to cart!`, '🛒');
  }

  toggleFavorite(productId: string, event?: MouseEvent): void {
    event?.stopPropagation();
    this.favoritesService.toggle(productId);
  }

  isFavorite(id: string): boolean { return this.favoritesService.isFavorite(id); }
}
