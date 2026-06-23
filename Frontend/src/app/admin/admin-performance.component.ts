import { Component, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';

@Component({
  selector: 'app-admin-performance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="performance">
    <h1>Employee Performance Overview</h1>

    <div class="date-filters">
      <div class="filter-group">
        <label>From:</label>
        <input type="date" [(ngModel)]="dateFrom" (change)="loadData()" />
      </div>
      <div class="filter-group">
        <label>To:</label>
        <input type="date" [(ngModel)]="dateTo" (change)="loadData()" />
      </div>
    </div>

    <div class="section">
      <h2>Waiter Performance</h2>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Waiter</th>
              <th>Tables Handled</th>
              <th>Orders Handled</th>
              <th>Total Revenue</th>
              <th>Avg per Order</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let w of waiters()">
              <td><strong>{{ w.waiter_name }}</strong></td>
              <td>{{ w.tables_handled }}</td>
              <td>{{ w.orders_handled }}</td>
              <td>\${{ w.total_revenue.toFixed(2) }}</td>
              <td>\${{ (w.orders_handled > 0 ? w.total_revenue / w.orders_handled : 0).toFixed(2) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="section">
      <h2>Cashier Performance</h2>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Cashier</th>
              <th>Vouchers Generated</th>
              <th>Days Worked</th>
              <th>Total Revenue</th>
              <th>Avg per Voucher</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of cashiers()">
              <td><strong>{{ c.cashier_name }}</strong></td>
              <td>{{ c.vouchers_generated }}</td>
              <td>{{ c.days_worked }}</td>
              <td>\${{ c.total_revenue.toFixed(2) }}</td>
              <td>\${{ (c.vouchers_generated > 0 ? c.total_revenue / c.vouchers_generated : 0).toFixed(2) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  `,
  styles: [`
  .performance { max-width: 1400px; }
  h1 { margin: 0 0 24px; color: #333; font-size: 32px; font-weight: 700; }
  h2 { margin: 24px 0 16px; color: #333; font-size: 24px; font-weight: 600; }
  
  .date-filters { display: flex; gap: 16px; margin-bottom: 32px; background: white; padding: 20px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  .filter-group { display: flex; flex-direction: column; gap: 8px; }
  .filter-group label { font-weight: 600; font-size: 14px; color: #333; }
  .filter-group input { padding: 10px 14px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 14px; }
  
  .section { background: white; border-radius: 12px; padding: 24px; margin-bottom: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  .table-container { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 12px; text-align: left; border-bottom: 1px solid #f0f0f0; color: #000 !important; }
  th { background: #f8f9fa; font-weight: 600; color: #000 !important; text-transform: uppercase; font-size: 13px; }
  tbody td { color: #000 !important; font-size: 14px; }
  tbody td strong { color: #000 !important; }
  tbody td * { color: #000 !important; }
  tr:hover { background: #f8f9ff; }
  `]
})
export class AdminPerformanceComponent {
  private adminService = inject(AdminService);
  private cdr = inject(ChangeDetectorRef);

  waiters = signal<any[]>([]);
  cashiers = signal<any[]>([]);
  dateFrom = '';
  dateTo = '';

  ngOnInit() {
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    this.dateFrom = thirtyDaysAgo.toISOString().split('T')[0];
    this.dateTo = today.toISOString().split('T')[0];
    this.loadData();
  }

  loadData() {
    this.adminService.getPerformance(this.dateFrom, this.dateTo).subscribe({
      next: (data) => {
        this.waiters.set(data.waiters);
        this.cashiers.set(data.cashiers);
        this.cdr.detectChanges();
      }
    });
  }
}
