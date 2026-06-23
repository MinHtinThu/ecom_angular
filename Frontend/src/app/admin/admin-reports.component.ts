import { Component, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="reports">
    <h1>Reports & Analytics</h1>

    <div class="controls">
      <div class="filter-group">
        <label>Report Type:</label>
        <select [(ngModel)]="reportType" (change)="loadReport()">
          <option value="sales">Sales Report</option>
          <option value="popular_items">Popular Menu Items</option>
          <option value="peak_times">Peak Order Times</option>
          <option value="payment_methods">Payment Methods</option>
        </select>
      </div>
      <div class="filter-group">
        <label>From:</label>
        <input type="date" [(ngModel)]="dateFrom" (change)="loadReport()" />
      </div>
      <div class="filter-group">
        <label>To:</label>
        <input type="date" [(ngModel)]="dateTo" (change)="loadReport()" />
      </div>
      <button class="btn-primary" (click)="exportReport()">📥 Export</button>
    </div>

    <div class="report-section" *ngIf="reportType === 'sales'">
      <h2>Sales Report</h2>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Total Orders</th>
              <th>Total Revenue</th>
              <th>Avg Order Value</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let row of reportData()">
              <td>{{ row.date }}</td>
              <td>{{ row.total_orders }}</td>
              <td>\${{ row.total_revenue.toFixed(2) }}</td>
              <td>\${{ row.avg_order_value.toFixed(2) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="report-section" *ngIf="reportType === 'popular_items'">
      <h2>Popular Menu Items</h2>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th>Times Ordered</th>
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let row of reportData()">
              <td><strong>{{ row.name }}</strong></td>
              <td>{{ row.category_name }}</td>
              <td>{{ row.times_ordered }}</td>
              <td>\${{ row.revenue.toFixed(2) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="report-section" *ngIf="reportType === 'peak_times'">
      <h2>Peak Order Times</h2>
      <div class="chart-container">
        <div class="bar-chart">
          <div class="bar" *ngFor="let row of reportData()" [style.height.%]="getBarHeight(row)">
            <div class="bar-label">{{ row.hour }}:00</div>
            <div class="bar-value">{{ row.order_count }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="report-section" *ngIf="reportType === 'payment_methods'">
      <h2>Payment Methods</h2>
      <div class="payment-grid">
        <div class="payment-card" *ngFor="let row of reportData()">
          <div class="payment-method">{{ row.method | uppercase }}</div>
          <div class="payment-count">{{ row.transaction_count }} transactions</div>
          <div class="payment-amount">\${{ row.total_amount.toFixed(2) }}</div>
        </div>
      </div>
    </div>
  </div>
  `,
  styles: [`
  .reports { max-width: 1400px; }
  h1 { margin: 0 0 24px; color: #333; font-size: 32px; font-weight: 700; }
  h2 { margin: 0 0 20px; color: #333; font-size: 24px; font-weight: 600; }
  
  .controls { display: flex; gap: 16px; align-items: end; margin-bottom: 32px; background: white; padding: 20px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  .filter-group { display: flex; flex-direction: column; gap: 8px; }
  .filter-group label { font-weight: 600; font-size: 14px; color: #333; }
  .filter-group select, .filter-group input { padding: 10px 14px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 14px; }
  .btn-primary { padding: 10px 20px; border: none; border-radius: 8px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; font-weight: 600; cursor: pointer; }
  
  .report-section { background: white; border-radius: 12px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  .table-container { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 12px; text-align: left; border-bottom: 1px solid #f0f0f0; color: #000 !important; }
  th { background: #f8f9fa; font-weight: 600; color: #000 !important; text-transform: uppercase; font-size: 13px; }
  tbody td { color: #000 !important; font-size: 14px; }
  tbody td * { color: #000 !important; }
  tr:hover { background: #f8f9ff; }
  
  .chart-container { padding: 20px; }
  .bar-chart { display: flex; gap: 8px; align-items: flex-end; height: 300px; }
  .bar { flex: 1; background: linear-gradient(180deg, #667eea, #764ba2); border-radius: 8px 8px 0 0; position: relative; min-height: 40px; display: flex; flex-direction: column; justify-content: space-between; padding: 8px 4px; color: white; font-weight: 600; font-size: 12px; text-align: center; }
  .bar-label { font-size: 11px; }
  .bar-value { font-size: 14px; }
  
  .payment-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; }
  .payment-card { background: linear-gradient(135deg, #667eea, #764ba2); color: white; border-radius: 16px; padding: 32px; text-align: center; }
  .payment-method { font-size: 24px; font-weight: 700; margin-bottom: 12px; }
  .payment-count { font-size: 14px; opacity: 0.9; margin-bottom: 12px; }
  .payment-amount { font-size: 32px; font-weight: 700; }
  `]
})
export class AdminReportsComponent {
  private adminService = inject(AdminService);
  private cdr = inject(ChangeDetectorRef);

  reportType = 'sales';
  reportData = signal<any[]>([]);
  dateFrom = '';
  dateTo = '';

  ngOnInit() {
    const today = new Date();
    const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    this.dateFrom = sevenDaysAgo.toISOString().split('T')[0];
    this.dateTo = today.toISOString().split('T')[0];
    this.loadReport();
  }

  loadReport() {
    this.adminService.getReports(this.reportType, this.dateFrom, this.dateTo).subscribe({
      next: (data) => {
        this.reportData.set(data.data);
        this.cdr.detectChanges();
      }
    });
  }

  getBarHeight(row: any): number {
    const max = Math.max(...this.reportData().map(r => r.order_count));
    return max > 0 ? (row.order_count / max) * 100 : 0;
  }

  exportReport() {
    alert('Export functionality would generate PDF/Excel here');
    // Implementation for export would go here
  }
}
