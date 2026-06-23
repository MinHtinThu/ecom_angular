import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet, Router } from '@angular/router';
import { CashierService } from '../services/cashier.service';

@Component({
  selector: 'app-cashier-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  template: `
  <div class="layout">
    <header>
      <h2>Cashier Console</h2>
      <nav>
        <a routerLink="/cashier/orders" routerLinkActive="active">Orders</a>
        <a routerLink="/cashier/performance" routerLinkActive="active">Performance</a>
      </nav>
      <div class="profile" *ngIf="cashierName()">
        <span>👤 {{ cashierName() }}</span>
        <button class="logout-btn" (click)="logout()">Logout</button>
      </div>
    </header>
    <main>
      <router-outlet></router-outlet>
    </main>
  </div>
  `,
  styleUrls: ['./cashier-layout.component.css']
})
export class CashierLayoutComponent {
  private cs = inject(CashierService);
  private router = inject(Router);
  cashierName = computed(() => this.cs.cashier()?.name || '');

  ngOnInit() {
    this.cs.initFromStorage();
  }

  logout() {
    this.cs.setCashier(null);
    this.router.navigate(['/cashier/login']);
  }
}
