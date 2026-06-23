import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { of, switchMap, tap } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { CashierService } from '../services/cashier.service';

@Component({
  selector: 'app-cashier-performance',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="perf">
    <h3>Cashier Performance</h3>
    <div class="grid">
      <button class="card"
              type="button"
              *ngFor="let s of summary"
              (click)="onSelect(s.cashier_id)"
              (keydown.enter)="onSelect(s.cashier_id)">
        <div class="name">{{ s.cashier_name }}</div>
        <div class="stat">Total Vouchers: {{ s.total_vouchers }}</div>
        <div class="info">ℹ️ Click for voucher list</div>
      </button>
    </div>

    <div *ngIf="vouchers.length" class="vouchers">
      <h4>Vouchers</h4>
      <table>
        <thead><tr><th>ID</th><th>Order</th><th>Table</th><th>Waiter</th><th>Total</th><th>Date</th></tr></thead>
        <tbody>
          <tr *ngFor="let v of vouchers">
            <td>{{ v.voucher_id }}</td>
            <td>{{ v.order_id }}</td>
            <td>{{ v.table_id }}</td>
            <td>{{ v.waiter_id || '-' }}</td>
            <td>{{ v.total | currency }}</td>
            <td>{{ v.created_at }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  `,
  styleUrls: ['./performance.component.css']
})
export class PerformanceComponent {
  private cs = inject(CashierService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  summary: Array<{ cashier_id: number; cashier_name: string; total_vouchers: number }> = [];
  vouchers: Array<{ voucher_id: number; order_id: number; table_id: number; waiter_id: number | null; total: number; created_at: string }> = [];

  ngOnInit() {
    // Prefer resolver data if available, otherwise fetch immediately
    this.route.data
      .pipe(
        switchMap((data: any) => {
          const perf = data?.perf;
          if (perf && perf.summary) {
            this.summary = perf.summary;
            this.vouchers = perf.vouchers || [];
            return of(null);
          }
          return this.cs.getPerformance().pipe(
            tap(res => this.summary = res.summary || []),
            switchMap(() => this.summary.length ? this.cs.getPerformance(this.summary[0].cashier_id) : of({ vouchers: [] })),
            tap(v => this.vouchers = v.vouchers || [])
          );
        })
      )
      .subscribe();
  }

  onSelect(id: number) {
    this.cs.getPerformance(id).subscribe({
      next: (res) => {
        this.vouchers = res.vouchers || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load vouchers for cashier', id, err);
      }
    });
  }
}
