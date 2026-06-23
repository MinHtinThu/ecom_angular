import { Component, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, OrderAdmin } from '../services/admin.service';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="orders-monitoring">
    <h1>Order Monitoring</h1>

    <div class="filters">
      <div class="filter-group">
        <label>Status:</label>
        <select [(ngModel)]="statusFilter" (change)="loadOrders()">
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="sent">Sent</option>
          <option value="preparing">Preparing</option>
          <option value="ready">Ready</option>
          <option value="served">Served</option>
          <option value="completed">Completed</option>
          <option value="paid">Paid</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      <div class="filter-group">
        <label>Date:</label>
        <input type="date" [(ngModel)]="dateFilter" (change)="loadOrders()" />
      </div>
      <button class="btn-secondary" (click)="clearFilters()">Clear Filters</button>
    </div>

    <div class="stats-row">
      <div class="stat-box">
        <div class="stat-value">{{ orders().length }}</div>
        <div class="stat-label">Total Orders</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">\${{ totalRevenue().toFixed(2) }}</div>
        <div class="stat-label">Total Revenue</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">\${{ avgOrderValue().toFixed(2) }}</div>
        <div class="stat-label">Avg Order Value</div>
      </div>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Table</th>
            <th>Waiter</th>
            <th>Cashier</th>
            <th>Status</th>
            <th>Items</th>
            <th>Total</th>
            <th>Created At</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let o of orders()">
            <td><strong>#{{ o.order_id }}</strong></td>
            <td>{{ o.table_name }}</td>
            <td>{{ o.waiter_name || '-' }}</td>
            <td>{{ o.cashier_name || '-' }}</td>
            <td><span class="status" [class]="'status-' + o.status">{{ o.status }}</span></td>
            <td>{{ o.item_count }}</td>
            <td>\${{ o.total.toFixed(2) }}</td>
            <td>{{ o.created_at | date:'short' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  `,
  styles: [`
  .orders-monitoring { max-width: 1400px; }
  h1 { margin: 0 0 24px; color: #333; font-size: 32px; font-weight: 700; }
  
  .filters { display: flex; gap: 16px; align-items: end; margin-bottom: 24px; background: white; padding: 20px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  .filter-group { display: flex; flex-direction: column; gap: 8px; }
  .filter-group label { font-weight: 600; font-size: 14px; color: #333; }
  .filter-group select, .filter-group input { padding: 10px 14px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 14px; }
  .btn-secondary { padding: 10px 20px; border: 2px solid #667eea; border-radius: 8px; background: white; color: #667eea; font-weight: 600; cursor: pointer; }
  .btn-secondary:hover { background: #f8f9ff; }
  
  .stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 24px; }
  .stat-box { background: white; border-radius: 12px; padding: 20px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  .stat-value { font-size: 32px; font-weight: 700; color: #667eea; margin-bottom: 8px; }
  .stat-label { font-size: 14px; color: #000; text-transform: uppercase; }
  
  .table-container { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 12px; text-align: left; border-bottom: 1px solid #f0f0f0; color: #000 !important; }
  th { background: #f8f9fa; font-weight: 600; color: #000 !important; text-transform: uppercase; font-size: 13px; }
  tbody td { color: #000 !important; font-size: 14px; }
  tbody td * { color: #000 !important; }
  tr:hover { background: #f8f9ff; }
  .status { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
  .status-pending { background: #fff9c4; color: #f57f17; }
  .status-sent { background: #e1f5fe; color: #0277bd; }
  .status-preparing { background: #f3e5f5; color: #6a1b9a; }
  .status-ready { background: #e8f5e9; color: #2e7d32; }
  .status-served { background: #e0f2f1; color: #00695c; }
  .status-completed { background: #c8e6c9; color: #1b5e20; }
  .status-paid { background: #b2dfdb; color: #004d40; }
  .status-cancelled { background: #ffcdd2; color: #b71c1c; }
  `]
})
export class AdminOrdersComponent {
  private adminService = inject(AdminService);
  private cdr = inject(ChangeDetectorRef);

  orders = signal<OrderAdmin[]>([]);
  statusFilter = '';
  dateFilter = '';

  totalRevenue = signal(0);
  avgOrderValue = signal(0);

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.adminService.getOrders(this.statusFilter || undefined, this.dateFilter || undefined).subscribe({
      next: (data) => {
        this.orders.set(data);
        this.totalRevenue.set(data.reduce((sum, o) => sum + o.total, 0));
        this.avgOrderValue.set(data.length > 0 ? this.totalRevenue() / data.length : 0);
        this.cdr.detectChanges();
      }
    });
  }

  clearFilters() {
    this.statusFilter = '';
    this.dateFilter = '';
    this.loadOrders();
  }
}
