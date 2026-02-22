import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AdminProductService } from '../core/services/admin-product.service';
import { ProductService } from '../core/services/product.service';
import { CategoryService } from '../core/services/category.service';
import { AuthService } from '../core/services/auth.service';
import { FavoritesService } from '../core/services/favorites.service';
import { OrderService } from '../core/services/order.service';
import { BackendApiService, ApiUser, DashboardStats } from '../core/services/backend-api.service';
import { Product } from '../shared/models/product';
import { Order, OrderStatus } from '../shared/models/order';
import { User, COUNTRY_CODES } from '../shared/models/user';

type Tab = 'dashboard' | 'products' | 'orders' | 'categories' | 'users';
type ChartFilter = 'all' | string;
type TimeFilter = 'all' | 'daily' | 'weekly' | 'monthly';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './admin.component.html',
})
export class AdminComponent implements OnInit {
  adminProductService = inject(AdminProductService);
  productService      = inject(ProductService);
  categoryService     = inject(CategoryService);
  authService         = inject(AuthService);
  favoritesService    = inject(FavoritesService);
  orderService        = inject(OrderService);
  private api         = inject(BackendApiService);
  private fb          = inject(FormBuilder);

  activeTab           = signal<Tab>('dashboard');
  showModal           = signal(false);
  editingId           = signal<string | null>(null);
  deleteConfirmId     = signal<string | null>(null);
  successMsg          = signal('');
  isSubmitting        = signal(false);
  isCategorySubmitting = signal(false);
  isUserSubmitting = signal(false);

  categoryFilter      = signal<ChartFilter>('all');
  timeFilter          = signal<TimeFilter>('all');
  activeChartType     = signal<'bar' | 'line' | 'donut'>('bar');
  orderStatusFilter   = signal<OrderStatus | 'all'>('all');
  productSearch       = signal('');

  // Users from backend
  private apiUsers    = signal<ApiUser[]>([]);
  usersLoading        = signal(false);

  // Dashboard stats from backend
  dashboardStats      = signal<DashboardStats | null>(null);
  statsLoading        = signal(false);

  viewingUser         = signal<ApiUser | null>(null);
  editingUserId       = signal<string | null>(null);
  deleteUserConfirmId = signal<string | null>(null);
  showUserModal       = signal(false);
  countryCodes        = COUNTRY_CODES;
  selectedUserCountry = COUNTRY_CODES[0];
  showUserCountryDropdown = signal(false);
  showCategoryModal       = signal(false);
  editingCategoryId       = signal<string | null>(null);
  deleteCategoryConfirmId = signal<string | null>(null);

  categoryForm = this.fb.group({
    name:        ['', [Validators.required, Validators.minLength(2)]],
    description: ['', [Validators.required]],
    icon:        ['📦', [Validators.required]],
  });


  form = this.fb.group({
    name:          ['', [Validators.required, Validators.minLength(2)]],
    description:   ['', [Validators.required]],
    price:         [0,  [Validators.required, Validators.min(0.01)]],
    previousPrice: [null as number | null],
    urlImg:        ['', [Validators.required]],
    categoryId:    ['', [Validators.required]],
  });

  userForm = this.fb.group({
    name:  ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    role:  ['user'],
  });

  // ─── GETTERS ──────────────────────────────────────────────────────────────
  get products()   { return this.adminProductService.getAll(); }
  get categories() { return this.categoryService.getAll(); }
  get users()      { return this.apiUsers(); }
  get orders()     { return this.orderService.getAll(); }
  get favoritesCount() { return this.favoritesService.count(); }
  get orderStats()     { return this.orderService.getStats(); }

  get filteredProductsList(): Product[] {
    const q = this.productSearch().toLowerCase().trim();
    if (!q) return this.products;
    return this.products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q)
    );
  }

  get filteredOrders(): Order[] {
    const f = this.orderStatusFilter();
    return f === 'all' ? this.orders : this.orders.filter(o => o.status === f);
  }

  get stats() {
    const ds = this.dashboardStats();
    const s  = this.orderStats;
    return [
      { label: 'Total Products',    value: ds?.totalProducts  ?? this.products.length,  icon: '📦', color: 'teal' },
      { label: 'Categories',        value: this.categories.length,                       icon: '🏷️', color: 'gold' },
      { label: 'Total Orders',      value: ds?.totalOrders    ?? this.orders.length,     icon: '🛒', color: 'teal' },
      { label: 'Revenue Delivered', value: '$' + (ds?.totalRevenue ?? s.revenue).toFixed(0), icon: '💰', color: 'gold' },
      { label: 'Avg Order Value',   value: '$' + (ds?.avgOrderValue ?? s.avgOrderValue).toFixed(0), icon: '📊', color: 'teal' },
      { label: 'Registered Users',  value: ds?.totalUsers     ?? this.users.length,      icon: '👥', color: 'gold' },
    ];
  }

  get filteredProducts(): Product[] {
    const cf = this.categoryFilter(), tf = this.timeFilter();
    let p = this.products;
    if (cf !== 'all') p = p.filter(x => x.categoryId === cf);
    if (tf === 'daily')  p = p.slice(0, Math.ceil(p.length * 0.3));
    if (tf === 'weekly') p = p.slice(0, Math.ceil(p.length * 0.6));
    return p;
  }

  get categoryChartData() {
    const colors = ['#2dd4bf','#fbbf24','#f87171','#a78bfa','#34d399'];
    const prods = this.filteredProducts, total = prods.length || 1;
    const cats = this.categoryFilter() !== 'all'
      ? this.categories.filter(c => c.id === this.categoryFilter())
      : this.categories;
    return cats.map((cat, i) => {
      const count = prods.filter(p => p.categoryId === cat.id).length;
      return { name: cat.name, count, color: colors[i % colors.length], pct: Math.round((count/total)*100) };
    });
  }

  get maxCategoryCount()  { return Math.max(...this.categoryChartData.map(c => c.count), 1); }
  get categoryChartStep() { return this.categoryChartData.length > 1 ? 280/(this.categoryChartData.length-1) : 280; }

  get priceRangeData() {
    const ranges = [
      {label:'$0–$50',min:0,max:50},{label:'$50–$100',min:50,max:100},
      {label:'$100–$200',min:100,max:200},{label:'$200–$500',min:200,max:500},{label:'$500+',min:500,max:Infinity}
    ];
    const p = this.filteredProducts, t = p.length || 1;
    return ranges.map(r => { const c = p.filter(x=>x.price>=r.min&&x.price<r.max).length; return {label:r.label,count:c,pct:Math.round((c/t)*100)}; });
  }
  get maxPriceRangeCount() { return Math.max(...this.priceRangeData.map(d=>d.count),1); }

  get revenueOverTime() {
    const tf = this.timeFilter();
    if (tf==='daily')   return ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i)=>({label:d,value:120+i*45+(i%2===0?80:20)}));
    if (tf==='weekly')  return ['Wk 1','Wk 2','Wk 3','Wk 4'].map((w,i)=>({label:w,value:800+i*250}));
    if (tf==='monthly') return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m,i)=>({label:m,value:1200+i*180}));
    return ['2021','2022','2023','2024'].map((y,i)=>({label:y,value:8000+i*4000}));
  }
  get maxRevenueValue()  { return Math.max(...this.revenueOverTime.map(d=>d.value),1); }
  get revenueChartStep() { return this.revenueOverTime.length>1?280/(this.revenueOverTime.length-1):280; }
  get donutTotalProducts(){ return this.filteredProducts.length||1; }

  get donutSegments() {
    const circ = 2*Math.PI*40, total = this.donutTotalProducts;
    let cum = 0;
    return this.categoryChartData.map(c => {
      const dash = (c.count/total)*circ, offset = circ-cum; cum+=dash;
      return {name:c.name,count:c.count,color:c.color,dash,offset};
    });
  }

  get topProducts()    { return [...this.filteredProducts].sort((a,b)=>b.reviews-a.reviews).slice(0,5); }
  get trendLabel()     { const d=this.revenueOverTime; return d.length<2?'flat':d[d.length-1].value>=d[d.length-2].value?'▲ Up':'▼ Down'; }

  get orderValueBuckets() {
    const b=[{label:'<$50',min:0,max:50,color:'#2dd4bf'},{label:'$50–200',min:50,max:200,color:'#fbbf24'},{label:'$200–500',min:200,max:500,color:'#a78bfa'},{label:'$500–1k',min:500,max:1000,color:'#f87171'},{label:'$1k+',min:1000,max:Infinity,color:'#34d399'}];
    return b.map(x=>({label:x.label,count:this.orders.filter(o=>o.total>=x.min&&o.total<x.max).length,color:x.color}));
  }
  get maxOrderBucketCount() { return Math.max(...this.orderValueBuckets.map(b=>b.count),1); }

  get orderStatusDonut() {
    const total=this.orders.length||1, circ=2*Math.PI*40;
    const items=[{label:'Delivered',count:this.orderStats.delivered,color:'#34d399'},{label:'In Progress',count:this.orderStats.proceeding,color:'#fbbf24'},{label:'Pending',count:this.orderStats.pending,color:'#94a3b8'}];
    let cum=0;
    return items.map(item=>{ const pct=Math.round((item.count/total)*100),dash=(item.count/total)*circ,offset=circ-cum; cum+=dash; return {...item,pct,dash,offset}; });
  }

  get categoryChartPath() {
    const pts=this.categoryChartData,mx=this.maxCategoryCount,step=pts.length>1?280/(pts.length-1):280;
    if(!pts.length) return '';
    return '10,'+(90-(pts[0].count/mx)*80)+' '+pts.map((c,i)=>(10+i*step)+','+(90-(c.count/mx)*80)).join(' ')+' '+(10+(pts.length-1)*step)+',90 10,90';
  }
  get categoryLinePath() {
    const pts=this.categoryChartData,mx=this.maxCategoryCount,step=pts.length>1?280/(pts.length-1):280;
    return pts.map((c,i)=>(10+i*step)+','+(90-(c.count/mx)*80)).join(' ');
  }
  get revenueChartPath() {
    const rev=this.revenueOverTime,mrv=this.maxRevenueValue,rs=rev.length>1?280/(rev.length-1):280;
    if(!rev.length) return '';
    return '10,'+(90-(rev[0].value/mrv)*80)+' '+rev.map((r,i)=>(10+i*rs)+','+(90-(r.value/mrv)*80)).join(' ')+' '+(10+(rev.length-1)*rs)+',90 10,90';
  }
  get revenueLinePath() {
    const rev=this.revenueOverTime,mrv=this.maxRevenueValue,rs=rev.length>1?280/(rev.length-1):280;
    return rev.map((r,i)=>(10+i*rs)+','+(90-(r.value/mrv)*80)).join(' ');
  }

  get nameControl()        { return this.form.get('name'); }
  get categoryControl()    { return this.form.get('categoryId'); }
  get descriptionControl() { return this.form.get('description'); }
  get priceControl()       { return this.form.get('price'); }
  get urlImgControl()      { return this.form.get('urlImg'); }
  get modalTitle()         { return this.editingId() ? 'Edit Product' : 'New Product'; }
  get submitLabel()        { return this.isSubmitting() ? 'Saving...' : (this.editingId() ? 'Save Changes' : 'Create Product'); }
  get currentUserName()    { return this.authService.currentUser()?.name ?? ''; }
  get catNameControl()     { return this.categoryForm.get('name'); }
  get catDescControl()     { return this.categoryForm.get('description'); }
  get catIconControl()     { return this.categoryForm.get('icon'); }
  get categoryModalTitle() { return this.editingCategoryId() ? 'Edit Category' : 'New Category'; }


  // ─── LIFECYCLE ─────────────────────────────────────────────────────────────
  ngOnInit(): void {
    // Load categories first (needed for dropdowns)
    this.categoryService.loadAll().subscribe(() => {
      // Then load products
      this.productService.getAll().subscribe(products => {
        this.adminProductService.syncFromBackend(products);
      });
    });

    // Load orders from backend
    this.orderService.loadAll().subscribe();

    // Load users from backend
    this.loadUsers();

    // Load dashboard stats
    this.loadDashboardStats();
  }

  private loadUsers(): void {
    this.usersLoading.set(true);
    this.api.getUsers().subscribe({
      next: (list) => { this.apiUsers.set(list); this.usersLoading.set(false); },
      error: () => this.usersLoading.set(false),
    });
  }

  private loadDashboardStats(): void {
    this.statsLoading.set(true);
    this.api.getDashboardStats().subscribe({
      next: (stats) => { this.dashboardStats.set(stats); this.statsLoading.set(false); },
      error: () => this.statsLoading.set(false),
    });
  }

  // ─── TAB ───────────────────────────────────────────────────────────────────
  setTab(tab: Tab)         { this.activeTab.set(tab); }
  getActiveTabClass(tab: string) { return this.activeTab()===tab?'text-white':'text-slate-400 hover:text-white'; }
  getActiveTabStyle(tab: string) { return this.activeTab()===tab?'background: var(--teal-600);':''; }
  setCategoryFilter(v: string)   { this.categoryFilter.set(v); }
  setTimeFilter(v: string)       { this.timeFilter.set(v as TimeFilter); }
  setChartType(t: 'bar'|'line'|'donut') { this.activeChartType.set(t); }

  // ─── PRODUCT CRUD ──────────────────────────────────────────────────────────
  openCreate(): void {
    this.editingId.set(null);
    this.form.reset({ price: 0, previousPrice: null, categoryId: '', name: '', description: '', urlImg: '' });
    this.showModal.set(true);
  }

  openEdit(product: Product): void {
    this.editingId.set(product.id);
    this.form.patchValue({
      name: product.name, description: product.description, price: product.price,
      previousPrice: product.previousPrice, urlImg: product.urlImg, categoryId: product.categoryId || '',
    });
    this.showModal.set(true);
  }

  closeModal()        { this.showModal.set(false); this.editingId.set(null); this.isSubmitting.set(false); }
  closeDeleteConfirm(){ this.deleteConfirmId.set(null); }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    if (this.isSubmitting()) return;

    const data = {
      name:          this.form.value.name!,
      description:   this.form.value.description!,
      price:         Number(this.form.value.price),
      previousPrice: this.form.value.previousPrice ? Number(this.form.value.previousPrice) : null,
      urlImg:        this.form.value.urlImg!,
      categoryId:    Number(this.form.value.categoryId),
      reviews:       0,
      isActive:      true,
    };

    const editId = this.editingId();
    this.isSubmitting.set(true);

    if (editId) {
      this.api.updateProduct(Number(editId), data).subscribe({
        next: (updated) => {
          this.adminProductService.updateProduct(editId, {
            name: updated.name, description: updated.description, urlImg: updated.urlImg,
            price: updated.price, previousPrice: updated.previousPrice, reviews: updated.reviews,
            categoryId: String(updated.categoryId),
          });
          this.isSubmitting.set(false);
          this.closeModal();
          this.flash('✅ Product updated successfully!');
        },
        error: (err: Error) => {
          this.isSubmitting.set(false);
          this.flash('❌ Error: ' + err.message);
        },
      });
    } else {
      this.api.createProduct(data).subscribe({
        next: (created) => {
          this.adminProductService.addProduct({
            id: String(created.id), name: created.name, description: created.description,
            urlImg: created.urlImg, price: created.price, previousPrice: created.previousPrice,
            reviews: created.reviews, categoryId: String(created.categoryId),
          });
          this.isSubmitting.set(false);
          this.closeModal();
          this.flash('✅ Product created successfully!');
          this.loadDashboardStats();
        },
        error: (err: Error) => {
          this.isSubmitting.set(false);
          this.flash('❌ Error: ' + err.message);
        },
      });
    }
  }

  confirmDelete(id: string) { this.deleteConfirmId.set(id); }

  doDelete(): void {
    const id = this.deleteConfirmId();
    if (!id) return;
    this.deleteConfirmId.set(null);
    this.api.deleteProduct(Number(id)).subscribe({
      next: () => {
        this.adminProductService.removeProduct(id);
        this.flash('✅ Product deleted.');
        this.loadDashboardStats();
      },
      error: (err: Error) => this.flash('❌ Delete failed: ' + err.message),
    });
  }

  getCategoryName(categoryId?: string): string {
    if (!categoryId) return '—';
    return this.categoryService.getById(categoryId)?.name || '—';
  }
  getBarWidth(value: number, max: number): string { return `${Math.round((value/max)*100)}%`; }

  // ─── ORDERS ────────────────────────────────────────────────────────────────
  setOrderFilter(s: string) { this.orderStatusFilter.set(s as OrderStatus | 'all'); }

  getOrderStatusStyle(status: string): string {
    if (status==='delivered') return 'background:rgba(52,211,153,0.15);color:#34d399;border:1px solid rgba(52,211,153,0.3);';
    if (status==='proceeding') return 'background:rgba(251,191,36,0.15);color:#fbbf24;border:1px solid rgba(251,191,36,0.3);';
    return 'background:rgba(148,163,184,0.1);color:#94a3b8;border:1px solid rgba(148,163,184,0.2);';
  }
  getOrderStatusIcon(status: string): string {
    return status==='delivered'?'✓':status==='proceeding'?'⟳':'○';
  }

  advanceOrderStatus(order: Order): void {
    const next: Record<string, string> = {pending:'proceeding',proceeding:'delivered',delivered:'delivered',cancelled:'cancelled'};
    const ns = next[order.status] as OrderStatus;
    this.orderService.updateStatus(order.id, ns).subscribe({
      next: () => this.flash('Order ' + order.id + ' updated to ' + ns + '!'),
      error: (err: Error) => this.flash('❌ Failed: ' + err.message),
    });
  }

  deleteOrder(id: string): void {
    this.orderService.deleteOrder(id).subscribe({
      next: () => { this.flash('Order deleted.'); this.loadDashboardStats(); },
      error: (err: Error) => this.flash('❌ ' + err.message),
    });
  }

  // ─── USERS ─────────────────────────────────────────────────────────────────
  openViewUser(user: ApiUser)   { this.viewingUser.set(user); }
  closeViewUser()               { this.viewingUser.set(null); }

  openCreateUser(): void {
    this.editingUserId.set(null);
    this.selectedUserCountry = this.countryCodes[0];
    this.userForm.reset({ 
      name: '', 
      email: '', 
      phone: '', 
      role: 'user' 
    });
    this.showUserModal.set(true);
  }

  openEditUser(user: ApiUser): void {
    this.editingUserId.set(String(user.id));
    this.viewingUser.set(null);
    this.selectedUserCountry = this.countryCodes.find(c => c.code === user.countryCode) || this.countryCodes[0];
    this.userForm.patchValue({ 
      name: user.name, 
      email: user.email, 
      phone: user.phone || '', 
      role: user.role 
    });
    this.showUserModal.set(true);
  }

  closeUserModal() { 
    this.showUserModal.set(false); 
    this.editingUserId.set(null);
    this.isUserSubmitting.set(false);
  }

  selectUserCountry(c: typeof COUNTRY_CODES[0]) { 
    this.selectedUserCountry = c; 
    this.showUserCountryDropdown.set(false); 
  }

  toggleUserCountryDropdown() { 
    this.showUserCountryDropdown.update(v => !v); 
  }

  submitUser(): void {
    if (this.userForm.invalid) { 
      this.userForm.markAllAsTouched(); 
      return; 
    }
    if (this.isUserSubmitting()) return;

    const id = this.editingUserId();
    const formValue = this.userForm.value;
    
    this.isUserSubmitting.set(true);

    if (id) {
      // UPDATE existing user
      const updateData = {
        name: formValue.name!,
        email: formValue.email!,
        role: formValue.role || 'user',
        phone: formValue.phone || '',
        countryCode: this.selectedUserCountry.code,
        countryFlag: this.selectedUserCountry.flag,
        password: null // Don't update password through this form
      };

      this.api.updateUser(Number(id), updateData).subscribe({
        next: (updated) => {
          this.apiUsers.update(list => 
            list.map(u => u.id === updated.id ? updated : u)
          );
          this.isUserSubmitting.set(false);
          this.closeUserModal();
          this.flash('✅ User updated successfully!');
        },
        error: (err: Error) => {
          this.isUserSubmitting.set(false);
          this.flash('❌ Error updating user: ' + err.message);
        }
      });
    } else {
      // CREATE new user
      const createData = {
        name: formValue.name!,
        email: formValue.email!,
        password: 'TempPass123!', // Generate a temporary password or prompt user
        role: formValue.role || 'user',
        phone: formValue.phone || '',
        countryCode: this.selectedUserCountry.code,
        countryFlag: this.selectedUserCountry.flag
      };

      this.api.createUser(createData).subscribe({
        next: (newUser) => {
          this.apiUsers.update(list => [...list, newUser]);
          this.isUserSubmitting.set(false);
          this.closeUserModal();
          this.flash('✅ User created successfully! Temporary password: TempPass123!');
          this.loadDashboardStats();
        },
        error: (err: Error) => {
          this.isUserSubmitting.set(false);
          this.flash('❌ Error creating user: ' + err.message);
        }
      });
    }
  }

  confirmDeleteUser(id: string | number) { 
    this.viewingUser.set(null); 
    this.deleteUserConfirmId.set(String(id)); 
  }

  closeDeleteUserConfirm() { 
    this.deleteUserConfirmId.set(null); 
  }

  doDeleteUser(): void {
    const id = this.deleteUserConfirmId();
    if (!id) return;

    this.api.deleteUser(Number(id)).subscribe({
      next: () => {
        this.apiUsers.update(list => list.filter(u => String(u.id) !== id));
        this.deleteUserConfirmId.set(null);
        this.flash('✅ User deleted successfully.');
        this.loadDashboardStats();
      },
      error: (err: Error) => { 
        this.deleteUserConfirmId.set(null); 
        this.flash('❌ Error deleting user: ' + err.message);
      },
    });
  }

  toggleSuspendUser(user: ApiUser): void {
    const ns = user.status === 'suspended' ? 'active' : 'suspended';
    
    this.api.updateUserStatus(user.id, ns).subscribe({
      next: (updated) => {
        this.apiUsers.update(list => 
          list.map(u => u.id === updated.id ? updated : u)
        );
        this.viewingUser.set(null);
        this.flash(ns === 'suspended' ? '✅ User suspended.' : '✅ User activated.');
      },
      error: (err: Error) => {
        this.flash('❌ Error updating user status: ' + err.message);
      },
    });
  }

  updateUserRole(user: ApiUser, newRole: string): void {
    this.api.updateUserRole(user.id, newRole).subscribe({
      next: (updated) => {
        this.apiUsers.update(list => 
          list.map(u => u.id === updated.id ? updated : u)
        );
        this.flash(`✅ User role updated to ${newRole}.`);
      },
      error: (err: Error) => {
        this.flash('❌ Error updating user role: ' + err.message);
      }
    });
  }

  getUserStatusStyle(status?: string): string {
    return status === 'suspended'
      ? 'background:rgba(239,68,68,0.15);color:#f87171;border:1px solid rgba(239,68,68,0.3);'
      : 'background:rgba(52,211,153,0.15);color:#34d399;border:1px solid rgba(52,211,153,0.3);';
  }


  // ─── CATEGORIES ────────────────────────────────────────────────────────────
  openCreateCategory(): void {
    this.editingCategoryId.set(null);
    this.categoryForm.reset({ name: '', description: '', icon: '📦' });
    this.showCategoryModal.set(true);
  }

  openEditCategory(cat: any): void {
    this.editingCategoryId.set(String(cat.id));
    this.categoryForm.patchValue({ 
      name: cat.name, 
      description: cat.description, 
      icon: cat.icon 
    });
    this.showCategoryModal.set(true);
  }

  closeCategoryModal(): void { 
    this.showCategoryModal.set(false); 
    this.editingCategoryId.set(null);
    this.isCategorySubmitting.set(false); // Add this line
  }

  submitCategory(): void {
    if (this.categoryForm.invalid) { 
      this.categoryForm.markAllAsTouched(); 
      return; 
    }
    if (this.isCategorySubmitting()) return; // Add this line

    const categoryData = {
      name: this.categoryForm.value.name!,
      description: this.categoryForm.value.description!,
      icon: this.categoryForm.value.icon!,
    };

    const editId = this.editingCategoryId();
    this.isCategorySubmitting.set(true); // Add this line

    if (editId) {
      // Update existing category
      this.categoryService.updateCategory(editId, categoryData).subscribe({
        next: () => {
          this.isCategorySubmitting.set(false);
          this.closeCategoryModal();
          this.flash('✅ Category updated successfully!');
        },
        error: (err: Error) => {
          this.isCategorySubmitting.set(false);
          this.flash('❌ Error updating category: ' + err.message);
        }
      });
    } else {
      // Create new category
      this.categoryService.createCategory(categoryData).subscribe({
        next: () => {
          this.isCategorySubmitting.set(false);
          this.closeCategoryModal();
          this.flash('✅ Category created successfully!');
        },
        error: (err: Error) => {
          this.isCategorySubmitting.set(false);
          this.flash('❌ Error creating category: ' + err.message);
        }
      });
    }
  }

  confirmDeleteCategory(id: string) { 
    this.deleteCategoryConfirmId.set(id); 
  }
  
  closeDeleteCategoryConfirm() { 
    this.deleteCategoryConfirmId.set(null); 
  }

  doDeleteCategory(): void {
    const id = this.deleteCategoryConfirmId();
    if (!id) return;

    this.categoryService.deleteCategory(id).subscribe({
      next: () => {
        this.deleteCategoryConfirmId.set(null);
        this.flash('✅ Category deleted successfully!');
      },
      error: (err: Error) => {
        this.deleteCategoryConfirmId.set(null);
        this.flash('❌ Error deleting category: ' + err.message);
      }
    });
  }

  getCategoryProductCount(catId: string): number {
    return this.products.filter(p => p.categoryId === catId).length;
  }

  private flash(msg: string): void {
    this.successMsg.set(msg);
    setTimeout(() => this.successMsg.set(''), 4000);
  }
}
