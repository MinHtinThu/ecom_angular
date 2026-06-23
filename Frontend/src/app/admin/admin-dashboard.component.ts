import { Component, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
  <div class="dashboard">
    <h1>Dashboard Overview</h1>
    
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">👥</div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.employees }}</div>
          <div class="stat-label">Total Employees</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🍽️</div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.menuItems }}</div>
          <div class="stat-label">Menu Items</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🪑</div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.tables }}</div>
          <div class="stat-label">Tables</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📋</div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.todayOrders }}</div>
          <div class="stat-label">Today's Orders</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💰</div>
        <div class="stat-content">
          <div class="stat-value">\${{ stats.todayRevenue.toFixed(2) }}</div>
          <div class="stat-label">Today's Revenue</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-content">
          <div class="stat-value">\${{ stats.avgOrderValue.toFixed(2) }}</div>
          <div class="stat-label">Avg Order Value</div>
        </div>
      </div>
    </div>

    <div class="quick-actions">
      <h2>Quick Actions</h2>
      <div class="actions-grid">
        <button class="action-btn" routerLink="/admin/employees">
          <span class="action-icon">➕</span>
          <span>Add Employee</span>
        </button>
        <button class="action-btn" routerLink="/admin/menu">
          <span class="action-icon">🍽️</span>
          <span>Add Menu Item</span>
        </button>
        <button class="action-btn" routerLink="/admin/tables">
          <span class="action-icon">📅</span>
          <span>Manage Reservations</span>
        </button>
        <button class="action-btn" routerLink="/admin/reports">
          <span class="action-icon">📑</span>
          <span>View Reports</span>
        </button>
      </div>
    </div>
  </div>
  `,
  styles: [`
  .dashboard { max-width: 1400px; }
  h1 { margin: 0 0 32px; color: #333; font-size: 32px; font-weight: 700; }
  h2 { margin: 32px 0 20px; color: #333; font-size: 24px; font-weight: 600; }
  
  .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 40px; }
  .stat-card { background: white; border-radius: 16px; padding: 24px; display: flex; align-items: center; gap: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); transition: transform .2s, box-shadow .2s; }
  .stat-card:hover { transform: translateY(-4px); box-shadow: 0 8px 20px rgba(102,126,234,0.2); }
  .stat-icon { font-size: 48px; }
  .stat-content { flex: 1; }
  .stat-value { font-size: 32px; font-weight: 700; color: #667eea; margin-bottom: 4px; }
  .stat-label { font-size: 14px; color: #000; text-transform: uppercase; letter-spacing: 0.5px; }
  
  .quick-actions { background: white; border-radius: 16px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  .actions-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
  .action-btn { padding: 20px; border: 2px solid #e0e0e0; border-radius: 12px; background: white; display: flex; align-items: center; gap: 12px; cursor: pointer; transition: all .2s; font-size: 15px; font-weight: 600; color: #333; }
  .action-btn:hover { border-color: #667eea; background: #f8f9ff; transform: translateY(-2px); }
  .action-icon { font-size: 24px; }
  `]
})
export class AdminDashboardComponent {
  private adminService = inject(AdminService);
  private cdr = inject(ChangeDetectorRef);
  
  stats = {
    employees: 0,
    menuItems: 0,
    tables: 0,
    todayOrders: 0,
    todayRevenue: 0,
    avgOrderValue: 0
  };

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    const today = new Date().toISOString().split('T')[0];
    
    // Load employees
    this.adminService.getEmployees('all').subscribe({
      next: (emp) => {
        this.stats.employees = emp.length;
        this.cdr.detectChanges();
      }
    });
    
    // Load menu items
    this.adminService.getMenu().subscribe({
      next: (menu) => {
        this.stats.menuItems = menu.items.length;
        this.cdr.detectChanges();
      }
    });
    
    // Load tables
    this.adminService.getTables().subscribe({
      next: (data) => {
        this.stats.tables = data.tables.length;
        this.cdr.detectChanges();
      }
    });
    
    // Load today's orders
    this.adminService.getOrders(undefined, today).subscribe({
      next: (orders) => {
        this.stats.todayOrders = orders.length;
        this.stats.todayRevenue = orders.reduce((sum, o) => sum + o.total, 0);
        this.stats.avgOrderValue = orders.length > 0 ? this.stats.todayRevenue / orders.length : 0;
        this.cdr.detectChanges();
      }
    });
  }
}
