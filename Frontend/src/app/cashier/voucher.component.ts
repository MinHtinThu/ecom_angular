import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CashierService } from '../services/cashier.service';
import { ApiService, Order } from '../services/api.service';

@Component({
  selector: 'app-cashier-voucher',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="voucher">
    <h3>Voucher / Receipt</h3>
    <div *ngIf="order() as o; else loading">
      <div class="head">Table #{{ o.table_id }} · Waiter: {{ o.waiter_id || '-' }} · Order #{{ o.id }}</div>
      <div class="items">
        <div class="row h"><span>Item</span><span>Qty</span><span>Price</span><span>Total</span></div>
        <div class="row" *ngFor="let it of o.items">
          <span>{{ it.name }}</span>
          <span><input type="number" min="0" [ngModel]="selectedQty[it.id]" (ngModelChange)="setQty(it.id, $event)"/></span>
          <span>{{ it.price | currency }}</span>
          <span>{{ (it.price * (selectedQty[it.id]||0)) | currency }}</span>
        </div>
      </div>
      <div class="calc">
        <label>Tax % <input type="number" [(ngModel)]="tax" min="0" step="0.5"/></label>
        <label>Service % <input type="number" [(ngModel)]="service" min="0" step="0.5"/></label>
        <div class="sum">
          <div>Subtotal <b>{{ subTotal() | currency }}</b></div>
          <div>Tax <b>{{ taxAmount() | currency }}</b></div>
          <div>Service <b>{{ serviceAmount() | currency }}</b></div>
          <div class="total">Total <b>{{ grandTotal() | currency }}</b></div>
        </div>
      </div>
      <div class="actions">
        <button (click)="generate(false)">Generate Voucher</button>
        <button class="alt" (click)="generate(true)">Split Bill</button>
      </div>
    </div>
    <ng-template #loading>Loading...</ng-template>
  </div>
  `,
  styleUrls: ['./voucher.component.css']
})
export class VoucherComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(ApiService);
  private cs = inject(CashierService);

  order = signal<Order & { waiter_id?: number | null } | null>(null);
  selectedQty: Record<number, number> = {};
  tax = 5; service = 5;

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('orderId'));
    this.api.getOrderById(id).subscribe(o => {
      if ((o as any).message) return;
      const ord = o as any;
      this.order.set(ord);
      ord.items.forEach((it: any) => this.selectedQty[it.id] = it.quantity);
    });
  }

  setQty(orderItemId: number, v: number) { this.selectedQty[orderItemId] = Math.max(0, Math.floor(Number(v)||0)); }

  subTotal = computed(() => {
    const o = this.order(); if (!o) return 0;
    return o.items.reduce((s, it) => s + it.price * (this.selectedQty[it.id] || 0), 0);
  });
  taxAmount = computed(() => +(this.subTotal() * (this.tax/100)).toFixed(2));
  serviceAmount = computed(() => +(this.subTotal() * (this.service/100)).toFixed(2));
  grandTotal = computed(() => +(this.subTotal() + this.taxAmount() + this.serviceAmount()).toFixed(2));

  generate(split: boolean) {
    const o = this.order(); const c = this.cs.cashier();
    if (!o || !c) return;
    const items = o.items
      .map(it => ({ order_item_id: it.id, quantity: this.selectedQty[it.id] || 0 }))
      .filter(x => x.quantity > 0);
    this.cs.generateVoucher({ order_id: o.id, cashier_id: c.id, tax_rate: this.tax, service_rate: this.service, items: split ? items : undefined }).subscribe(res => {
      if (res.success && res.voucher_id) {
        this.router.navigate(['/cashier/cash', res.voucher_id], { queryParams: { total: this.grandTotal() } });
      }
    });
  }
}
