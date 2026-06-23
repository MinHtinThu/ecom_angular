import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { NgFor, NgIf, CurrencyPipe, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-waiter-overview',
  standalone: true,
  imports: [NgFor, NgIf, CurrencyPipe, DatePipe],
  template: `
    <section class="orders-section">
      <div class="header">
        <h2 class="title">My Orders</h2>
        <div class="subtitle">Hello, {{ waiterName }}! Here are your active orders.</div>
      </div>
      
      <div class="orders-grid" *ngIf="!loading && orders.length > 0">
        <div class="order-card" *ngFor="let o of orders" (click)="viewOrder(o.order_id)">
          <div class="card-header">
            <div class="order-badge">
              <span class="order-id">#{{ o.order_id }}</span>
            </div>
            <div class="status-badge" [class]="getStatusClass(o.status)">
              {{ getStatusLabel(o.status) }}
            </div>
          </div>
          
          <div class="card-body">
            <div class="table-info">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
              </svg>
              <span class="table-name">{{ o.table_name }}</span>
            </div>
            
            <div class="order-meta">
              <div class="meta-item">
                <svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
                <span>{{ o.created_at | date:'short' }}</span>
              </div>
            </div>
          </div>
          
          <div class="card-footer">
            <div class="total-amount">
              <span class="label">Total</span>
              <span class="amount">{{ o.total | currency }}</span>
            </div>
            <button class="view-btn" (click)="viewOrder(o.order_id); $event.stopPropagation()">
              View Details
              <svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
      
      <div class="empty-state" *ngIf="loading">
        <svg class="empty-icon spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
        </svg>
        <h3>Loading orders...</h3>
      </div>
      
      <div class="empty-state" *ngIf="!loading && orders.length === 0">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <h3>No orders yet</h3>
        <p>Orders assigned to you will appear here</p>
      </div>
    </section>
  `,
  styles: [`
    .orders-section {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;
    }
    
    .header {
      margin-bottom: 32px;
    }
    
    .title {
      font-size: 32px;
      font-weight: 700;
      color: #eaeefb;
      margin: 0 0 8px 0;
      letter-spacing: -0.5px;
    }
    
    .subtitle {
      font-size: 16px;
      color: #8b92b0;
    }
    
    .orders-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
      gap: 24px;
    }
    
    .order-card {
      background: linear-gradient(135deg, rgba(108,92,231,0.08) 0%, rgba(46,204,113,0.04) 100%), #0f1429;
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 16px;
      padding: 20px;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }
    
    .order-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, #6c5ce7, #a29bfe);
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    
    .order-card:hover {
      transform: translateY(-4px);
      border-color: rgba(108,92,231,0.3);
      box-shadow: 0 12px 40px rgba(108,92,231,0.25);
    }
    
    .order-card:hover::before {
      opacity: 1;
    }
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }
    
    .order-badge {
      background: rgba(108,92,231,0.15);
      border: 1px solid rgba(108,92,231,0.3);
      padding: 6px 12px;
      border-radius: 8px;
    }
    
    .order-id {
      font-weight: 700;
      color: #a29bfe;
      font-size: 14px;
      letter-spacing: 0.5px;
    }
    
    .status-badge {
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .status-pending {
      background: rgba(243,156,18,0.15);
      color: #f39c12;
      border: 1px solid rgba(243,156,18,0.3);
    }
    
    .status-sent, .status-preparing {
      background: rgba(52,152,219,0.15);
      color: #3498db;
      border: 1px solid rgba(52,152,219,0.3);
    }
    
    .status-ready {
      background: rgba(155,89,182,0.15);
      color: #9b59b6;
      border: 1px solid rgba(155,89,182,0.3);
    }
    
    .status-served, .status-completed {
      background: rgba(46,204,113,0.15);
      color: #2ecc71;
      border: 1px solid rgba(46,204,113,0.3);
    }
    
    .status-cancelled {
      background: rgba(231,76,60,0.15);
      color: #e74c3c;
      border: 1px solid rgba(231,76,60,0.3);
    }
    
    .card-body {
      margin-bottom: 16px;
    }
    
    .table-info {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }
    
    .icon {
      width: 24px;
      height: 24px;
      color: #6c5ce7;
    }
    
    .table-name {
      font-size: 20px;
      font-weight: 700;
      color: #eaeefb;
    }
    
    .order-meta {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .meta-item {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #8b92b0;
      font-size: 14px;
    }
    
    .icon-small {
      width: 16px;
      height: 16px;
      color: #8b92b0;
    }
    
    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 16px;
      border-top: 1px solid rgba(255,255,255,0.06);
    }
    
    .total-amount {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .total-amount .label {
      font-size: 12px;
      color: #8b92b0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .total-amount .amount {
      font-size: 24px;
      font-weight: 700;
      color: #2ecc71;
    }
    
    .view-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 10px 18px;
      background: rgba(108,92,231,0.15);
      border: 1px solid rgba(108,92,231,0.3);
      color: #a29bfe;
      border-radius: 10px;
      cursor: pointer;
      font-weight: 600;
      font-size: 14px;
      transition: all 0.2s ease;
    }
    
    .view-btn:hover {
      background: rgba(108,92,231,0.25);
      border-color: rgba(108,92,231,0.5);
      transform: translateX(2px);
    }
    
    .arrow-icon {
      width: 16px;
      height: 16px;
      transition: transform 0.2s ease;
    }
    
    .view-btn:hover .arrow-icon {
      transform: translateX(3px);
    }
    
    .empty-state {
      text-align: center;
      padding: 80px 20px;
      color: #8b92b0;
    }
    
    .empty-icon {
      width: 80px;
      height: 80px;
      margin: 0 auto 24px;
      color: rgba(108,92,231,0.3);
    }
    
    .empty-state h3 {
      font-size: 24px;
      color: #eaeefb;
      margin: 0 0 8px 0;
    }
    
    .empty-state p {
      font-size: 16px;
      margin: 0;
    }
    
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    
    .spin {
      animation: spin 1s linear infinite;
    }
    
    @media (max-width: 768px) {
      .orders-grid {
        grid-template-columns: 1fr;
      }
      
      .title {
        font-size: 24px;
      }
    }
  `]
})
export class WaiterOverviewComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  orders: any[] = [];
  loading = true;
  get waiterName() { return this.auth.waiter()?.name || 'Waiter'; }

  ngOnInit() {
    console.log('WaiterOverviewComponent ngOnInit called');
    this.loadOrders();
  }
  
  loadOrders() {
    this.loading = true;
    // Ensure waiter is loaded from storage if not in memory
    this.auth.initFromStorage();
    const w = this.auth.waiter();
    console.log('Loading orders for waiter:', w);
    
    if (w) {
      this.api.getWaiterOrders(w.id).subscribe({
        next: (list) => {
          console.log('Orders loaded:', list);
          this.orders = list;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to load orders:', err);
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      console.warn('No waiter found in auth service');
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  viewOrder(orderId: number) { 
    console.log('Navigating to order details for order ID:', orderId);
    this.router.navigate(['/waiter/order', orderId]); 
  }
  
  getStatusClass(status: string): string {
    return `status-${status.toLowerCase()}`;
  }
  
  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'pending': 'Pending',
      'sent': 'Sent',
      'preparing': 'Preparing',
      'ready': 'Ready',
      'served': 'Served',
      'completed': 'Completed',
      'cancelled': 'Cancelled'
    };
    return labels[status.toLowerCase()] || status;
  }
}
