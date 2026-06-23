import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgIf, CurrencyPipe, NgFor, DatePipe } from '@angular/common';
import { ApiService } from '../services/api.service';
import { Location } from '@angular/common';

@Component({
  selector: 'app-order-status-bill',
  standalone: true,
  imports: [NgIf, CurrencyPipe, NgFor, DatePipe],
  template: `
  <div class="order-details-container">
    <div class="loading-state" *ngIf="loading">
      <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
      </svg>
      <p>Loading order details...</p>
    </div>
    
    <div class="order-content" *ngIf="!loading && order">
      <!-- Header -->
      <div class="order-header">
        <button class="back-btn" (click)="goBack()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Back
        </button>
        
        <div class="header-info">
          <div class="order-number">Order #{{ order.id }}</div>
          <div class="status-badge" [class]="getStatusClass(order.status)">
            {{ getStatusLabel(order.status) }}
          </div>
        </div>
      </div>
      
      <!-- Table & Time Info -->
      <div class="info-cards">
        <div class="info-card">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2"/>
          </svg>
          <div class="info-text">
            <div class="label">Table</div>
            <div class="value">{{ order.table_id }}</div>
          </div>
        </div>
        
        <div class="info-card">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <div class="info-text">
            <div class="label">Time</div>
            <div class="value">{{ order.created_at | date:'short' }}</div>
          </div>
        </div>
      </div>
      
      <!-- Order Items -->
      <div class="items-section">
        <h3 class="section-title">Order Items</h3>
        <div class="items-list">
          <div class="item-card" *ngFor="let it of order.items">
            <div class="item-main">
              <div class="item-name">{{ it.name }}</div>
              <div class="item-note" *ngIf="it.note">{{ it.note }}</div>
            </div>
            <div class="item-quantity">×{{ it.quantity }}</div>
            <div class="item-price">{{ it.line_total | currency }}</div>
          </div>
        </div>
      </div>
      
      <!-- Total -->
      <div class="total-section">
        <div class="total-label">Total Amount</div>
        <div class="total-amount">{{ order.total | currency }}</div>
      </div>
      
      <!-- Actions -->
      <div class="actions-section">
        <button 
          class="action-btn primary" 
          (click)="sendToKitchen()" 
          [disabled]="order.status!=='pending'"
          [class.disabled]="order.status!=='pending'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 19l7-7 3 3-7 7-3-3z"/>
            <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>
            <path d="M2 2l7.586 7.586"/>
            <circle cx="11" cy="11" r="2"/>
          </svg>
          Send to Kitchen
        </button>
        
        <button 
          class="action-btn success" 
          (click)="markServed()" 
          [disabled]="order.status!=='ready'"
          [class.disabled]="order.status!=='ready'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          Mark as Served
        </button>
      </div>
    </div>
    
    <div class="error-state" *ngIf="!loading && !order">
      <svg class="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <h3>{{ errorMessage || 'Order not found' }}</h3>
      <button class="back-btn-error" (click)="goBack()">Go Back</button>
    </div>
  </div>
  `,
  styles: [`
    .order-details-container {
      padding: 24px;
      max-width: 800px;
      margin: 0 auto;
      min-height: calc(100vh - 80px);
    }
    
    .loading-state, .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 80px 20px;
      color: #8b92b0;
    }
    
    .spinner {
      width: 60px;
      height: 60px;
      color: #6c5ce7;
      animation: spin 1s linear infinite;
      margin-bottom: 16px;
    }
    
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    
    .loading-state p {
      font-size: 16px;
      margin: 0;
    }
    
    .error-icon {
      width: 80px;
      height: 80px;
      color: #e74c3c;
      margin-bottom: 24px;
    }
    
    .error-state h3 {
      font-size: 24px;
      color: #eaeefb;
      margin: 0 0 24px 0;
    }
    
    .back-btn-error {
      padding: 12px 24px;
      background: rgba(108,92,231,0.15);
      border: 1px solid rgba(108,92,231,0.3);
      color: #a29bfe;
      border-radius: 10px;
      cursor: pointer;
      font-weight: 600;
      font-size: 14px;
      transition: all 0.2s ease;
    }
    
    .back-btn-error:hover {
      background: rgba(108,92,231,0.25);
      border-color: rgba(108,92,231,0.5);
    }
    
    .order-content {
      background: linear-gradient(135deg, rgba(108,92,231,0.08) 0%, rgba(46,204,113,0.04) 100%), #0f1429;
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 16px;
      overflow: hidden;
    }
    
    .order-header {
      padding: 24px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      background: linear-gradient(135deg, rgba(108,92,231,0.1) 0%, rgba(46,204,113,0.05) 100%);
    }
    
    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      color: #8b92b0;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s ease;
      margin-bottom: 16px;
    }
    
    .back-btn svg {
      width: 16px;
      height: 16px;
    }
    
    .back-btn:hover {
      background: rgba(255,255,255,0.1);
      border-color: rgba(255,255,255,0.2);
      color: #eaeefb;
    }
    
    .header-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .order-number {
      font-size: 28px;
      font-weight: 700;
      color: #eaeefb;
      letter-spacing: -0.5px;
    }
    
    .status-badge {
      padding: 8px 16px;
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
    
    .info-cards {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      padding: 24px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    
    .info-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background: rgba(255,255,255,0.02);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 12px;
    }
    
    .info-card .icon {
      width: 32px;
      height: 32px;
      color: #6c5ce7;
      flex-shrink: 0;
    }
    
    .info-text {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .info-text .label {
      font-size: 12px;
      color: #8b92b0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .info-text .value {
      font-size: 18px;
      font-weight: 700;
      color: #eaeefb;
    }
    
    .items-section {
      padding: 24px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    
    .section-title {
      font-size: 18px;
      font-weight: 700;
      color: #eaeefb;
      margin: 0 0 16px 0;
      letter-spacing: -0.3px;
    }
    
    .items-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    
    .item-card {
      display: grid;
      grid-template-columns: 1fr auto auto;
      gap: 16px;
      align-items: center;
      padding: 16px;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 12px;
      transition: all 0.2s ease;
    }
    
    .item-card:hover {
      background: rgba(255,255,255,0.05);
      border-color: rgba(108,92,231,0.2);
    }
    
    .item-main {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .item-name {
      font-size: 16px;
      font-weight: 600;
      color: #eaeefb;
    }
    
    .item-note {
      font-size: 13px;
      color: #8b92b0;
      font-style: italic;
    }
    
    .item-quantity {
      font-size: 14px;
      font-weight: 600;
      color: #8b92b0;
      padding: 4px 12px;
      background: rgba(108,92,231,0.1);
      border-radius: 8px;
    }
    
    .item-price {
      font-size: 18px;
      font-weight: 700;
      color: #2ecc71;
      min-width: 80px;
      text-align: right;
    }
    
    .total-section {
      padding: 24px;
      background: linear-gradient(135deg, rgba(46,204,113,0.1) 0%, rgba(108,92,231,0.05) 100%);
      border-bottom: 1px solid rgba(255,255,255,0.08);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .total-label {
      font-size: 18px;
      font-weight: 600;
      color: #8b92b0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .total-amount {
      font-size: 36px;
      font-weight: 700;
      color: #2ecc71;
      letter-spacing: -1px;
    }
    
    .actions-section {
      padding: 24px;
      display: flex;
      gap: 12px;
    }
    
    .action-btn {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 16px 24px;
      border-radius: 12px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      border: none;
    }
    
    .action-btn svg {
      width: 20px;
      height: 20px;
    }
    
    .action-btn.primary {
      background: linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%);
      color: #fff;
      box-shadow: 0 4px 20px rgba(108,92,231,0.3);
    }
    
    .action-btn.primary:hover:not(.disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 30px rgba(108,92,231,0.4);
    }
    
    .action-btn.success {
      background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);
      color: #fff;
      box-shadow: 0 4px 20px rgba(46,204,113,0.3);
    }
    
    .action-btn.success:hover:not(.disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 30px rgba(46,204,113,0.4);
    }
    
    .action-btn.disabled {
      opacity: 0.4;
      cursor: not-allowed;
      transform: none !important;
      box-shadow: none !important;
    }
    
    @media (max-width: 768px) {
      .order-details-container {
        padding: 16px;
      }
      
      .info-cards {
        grid-template-columns: 1fr;
      }
      
      .actions-section {
        flex-direction: column;
      }
      
      .item-card {
        grid-template-columns: 1fr auto;
      }
      
      .item-price {
        grid-column: 1 / -1;
        text-align: left;
        margin-top: 8px;
      }
    }
  `]
})
export class OrderStatusBillComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  private location = inject(Location);
  order: any;
  loading = true;
  errorMessage: string | null = null;

  ngOnInit() {
    // Listen to route parameter changes to reload data when navigating between different orders
    this.route.paramMap.subscribe(params => {
      const tableId = params.get('tableId');
      const orderId = params.get('orderId');
      
      if (orderId) {
        console.log('OrderStatusBillComponent: Route params changed, loading order by ID:', orderId);
        this.loadOrderById(Number(orderId));
      } else if (tableId) {
        console.log('OrderStatusBillComponent: Route params changed, loading order for table ID:', tableId);
        this.loadOrderByTable(Number(tableId));
      } else {
        console.error('OrderStatusBillComponent: No tableId or orderId in route params');
        this.errorMessage = 'Invalid route parameters';
        this.loading = false;
      }
    });
  }
  
  private loadOrderById(orderId: number) {
    // Reset state
    this.order = null;
    this.errorMessage = null;
    this.loading = true;
    
    const startTime = performance.now();
    console.log('OrderStatusBillComponent: Loading order by ID:', orderId);
    
    if (orderId && !isNaN(orderId)) {
      const timeoutWarning = setTimeout(() => {
        console.warn('API call taking longer than 2 seconds...');
      }, 2000);
      
      // Fetch order by ID directly - need to add this API method
      this.api.getOrderById(orderId).subscribe({
        next: (response) => {
          clearTimeout(timeoutWarning);
          const loadTime = performance.now() - startTime;
          console.log(`OrderStatusBillComponent: API response received in ${loadTime.toFixed(0)}ms`);
          
          if ((response as any).id) {
            this.order = response;
            console.log('Order loaded successfully:', this.order.id, 'Total:', this.order.total);
          } else if ((response as any).message) {
            this.errorMessage = (response as any).message;
            console.log('No order found:', this.errorMessage);
          } else {
            this.errorMessage = 'Unexpected response format';
            console.error('Unexpected response:', response);
          }
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          clearTimeout(timeoutWarning);
          const loadTime = performance.now() - startTime;
          console.error(`OrderStatusBillComponent: Error after ${loadTime.toFixed(0)}ms:`, err);
          this.errorMessage = 'Failed to load order. Check console for details.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      console.error('OrderStatusBillComponent: Invalid order ID:', orderId);
      this.errorMessage = 'Invalid order ID: ' + orderId;
      this.loading = false;
    }
  }
  
  private loadOrderByTable(tableId: number) {
    // Reset state
    this.order = null;
    this.errorMessage = null;
    this.loading = true;
    
    // Start timing
    const startTime = performance.now();
    
    console.log('OrderStatusBillComponent: Loading order for table ID:', tableId);
    
    if (tableId && !isNaN(tableId)) {
      // Set a timeout to show a warning if it takes too long
      const timeoutWarning = setTimeout(() => {
        console.warn('API call taking longer than 2 seconds...');
      }, 2000);
      
      console.log('OrderStatusBillComponent: About to subscribe to getOrderByTable observable...');
      
      const subscription = this.api.getOrderByTable(tableId).subscribe({
        next: (response) => {
          clearTimeout(timeoutWarning);
          const loadTime = performance.now() - startTime;
          console.log(`OrderStatusBillComponent: API response received in ${loadTime.toFixed(0)}ms`);
          console.log('OrderStatusBillComponent: Raw response:', response);
          
          // Check if response has 'id' field (actual order) or 'message' field (no order)
          if ((response as any).id) {
            this.order = response;
            console.log('Order loaded successfully:', this.order.id, 'Total:', this.order.total);
          } else if ((response as any).message) {
            this.errorMessage = (response as any).message;
            console.log('No order found:', this.errorMessage);
          } else {
            this.errorMessage = 'Unexpected response format';
            console.error('Unexpected response:', response);
          }
          this.loading = false;
          this.cdr.detectChanges();
          console.log('OrderStatusBillComponent: Loading complete, loading flag set to false');
        },
        error: (err) => {
          clearTimeout(timeoutWarning);
          const loadTime = performance.now() - startTime;
          console.error(`OrderStatusBillComponent: Error after ${loadTime.toFixed(0)}ms:`, err);
          this.errorMessage = 'Failed to load order. Check console for details.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
      
      console.log('OrderStatusBillComponent: Subscription created:', subscription);
    } else {
      console.error('OrderStatusBillComponent: Invalid table ID:', tableId);
      this.errorMessage = 'Invalid table ID: ' + tableId;
      this.loading = false;
    }
  }

  sendToKitchen() { 
    if(!this.order) return; 
    this.api.updateOrderStatus(this.order.id, 'sent' as any).subscribe(() => {
      this.order.status='sent';
      this.cdr.detectChanges();
    }); 
  }
  
  markServed() { 
    if(!this.order) return; 
    this.api.updateOrderStatus(this.order.id, 'served' as any).subscribe(() => {
      this.order.status='served';
      this.cdr.detectChanges();
    }); 
  }
  
  goBack() {
    this.location.back();
  }
  
  getStatusClass(status: string): string {
    return `status-${status.toLowerCase()}`;
  }
  
  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'pending': 'Pending',
      'sent': 'Sent to Kitchen',
      'preparing': 'Preparing',
      'ready': 'Ready',
      'served': 'Served',
      'completed': 'Completed',
      'cancelled': 'Cancelled'
    };
    return labels[status.toLowerCase()] || status;
  }
}
