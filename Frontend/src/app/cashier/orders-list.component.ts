import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CashierService, ReadyOrder } from '../services/cashier.service';

@Component({
  selector: 'app-cashier-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="panel">
    <h3>Tables ready for payment</h3>
    <p *ngIf="ready.length === 0" class="empty">No orders ready for payment</p>
    <div class="grid" *ngIf="ready.length > 0">
      <div class="card" *ngFor="let r of ready" (click)="openVoucher(r)" tabindex="0">
        <div class="title">{{ r.table_name }} <span class="badge">#{{ r.order_id }}</span></div>
        <div class="meta">Waiter: {{ r.waiter_id || '-' }} · Status: {{ r.status }}</div>
        <div class="total">Total: {{ r.total | currency }}</div>
      </div>
    </div>
  </div>
  `,
  styleUrls: ['./orders-list.component.css']
})
export class OrdersListComponent {
  private cs = inject(CashierService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  ready: ReadyOrder[] = [];
  loading = false;

  ngOnInit() {
    this.cs.initFromStorage();
    this.load();
  }

  load() {
    console.log('OrdersListComponent: Loading ready orders...');
    this.cs.getReadyOrders().subscribe({
      next: res => {
        console.log('OrdersListComponent: Received ready orders:', res);
        this.ready = res || [];
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('OrdersListComponent: Failed to load ready orders', err);
        this.ready = [];
        this.cdr.detectChanges();
      }
    });
  }
  openVoucher(r: ReadyOrder) { this.router.navigate(['/cashier/voucher', r.order_id]); }
}
