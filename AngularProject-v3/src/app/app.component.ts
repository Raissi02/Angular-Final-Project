import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { ToastComponent } from './shared/components/toast/toast.component';
import { CommonModule } from '@angular/common';
import { filter, map } from 'rxjs/operators';

@Component({
  standalone: true,
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, FooterComponent, ToastComponent, CommonModule],
  template: `
    @if (showLayout) {
      <app-navbar />
    }
    <router-outlet />
    @if (showLayout) {
      <app-footer />
    }
    <app-toast />
  `,
})
export class AppComponent implements OnInit {
  private router = inject(Router);
  showLayout = true;

  ngOnInit(): void {
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map((e: any) => e.url)
    ).subscribe(url => {
      this.showLayout = !['/login', '/register'].includes(url.split('?')[0]);
    });
    const url = this.router.url;
    this.showLayout = !['/login', '/register'].includes(url.split('?')[0]);
  }
}
