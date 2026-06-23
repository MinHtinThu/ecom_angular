import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet, Router } from '@angular/router';
import { AdminService } from '../services/admin.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  template: `
  <div class="layout">
    <aside class="sidebar">
      <div class="brand">
        <span class="icon">🛡️</span>
        <span class="text">Admin Panel</span>
      </div>
      <nav class="nav">
        <a routerLink="/admin/dashboard" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">📊</span>
          <span>Dashboard</span>
        </a>
        <a routerLink="/admin/employees" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">👥</span>
          <span>Employees</span>
        </a>
        <a routerLink="/admin/menu" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">🍽️</span>
          <span>Menu</span>
        </a>
        <a routerLink="/admin/tables" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">🪑</span>
          <span>Tables</span>
        </a>
        <a routerLink="/admin/orders" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">📋</span>
          <span>Orders</span>
        </a>
        <a routerLink="/admin/performance" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">📈</span>
          <span>Performance</span>
        </a>
        <a routerLink="/admin/reports" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">📑</span>
          <span>Reports</span>
        </a>
        <a routerLink="/admin/settings" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">⚙️</span>
          <span>Settings</span>
        </a>
      </nav>
      <div class="sidebar-footer">
        <div class="user-info">
          <span class="user-icon">👤</span>
          <div class="user-details">
            <div class="user-name">{{ adminName() }}</div>
            <div class="user-role">{{ adminRole() }}</div>
          </div>
        </div>
        <button class="btn-logout" (click)="logout()">Logout</button>
      </div>
    </aside>
    <main class="main-content">
      <router-outlet></router-outlet>
    </main>
  </div>
  `,
  styleUrls: ['./admin-layout.component.css']
})
export class AdminLayoutComponent {
  private adminService = inject(AdminService);
  private router = inject(Router);

  adminName = computed(() => this.adminService.admin()?.name || 'Admin');
  adminRole = computed(() => {
    const role = this.adminService.admin()?.role || 'admin';
    return role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  });

  ngOnInit() {
    this.adminService.initFromStorage();
  }

  logout() {
    this.adminService.setAdmin(null);
    this.router.navigate(['/admin/login']);
  }
}
