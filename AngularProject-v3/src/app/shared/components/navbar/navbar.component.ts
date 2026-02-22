import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { FavoritesService } from '../../../core/services/favorites.service';
import { CartService } from '../../../core/services/cart.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  authService = inject(AuthService);
  favoritesService = inject(FavoritesService);
  cartService = inject(CartService);
  userMenuOpen = signal(false);

  toggleMenu(): void { this.userMenuOpen.set(!this.userMenuOpen()); }
  closeMenu(): void { this.userMenuOpen.set(false); }
  isMenuOpen(): boolean { return this.userMenuOpen(); }
  isLoggedIn(): boolean { return this.authService.isLoggedIn(); }
  isAdmin(): boolean { return this.authService.isAdmin(); }
  getUserInitial(): string { return this.authService.currentUser()?.name?.charAt(0)?.toUpperCase() ?? '?'; }
  getUserName(): string { return this.authService.currentUser()?.name ?? ''; }
  getUserEmail(): string { return this.authService.currentUser()?.email ?? ''; }
  getFavCount(): number { return this.favoritesService.count(); }
  getCartCount(): number { return this.cartService.count(); }

  logout(): void {
    this.closeMenu();
    this.authService.logout();
  }
}
