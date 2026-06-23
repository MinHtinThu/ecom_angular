import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CashierService } from '../services/cashier.service';

@Component({
  selector: 'app-cash-handling',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="cash">
    <h3>Cash Handling</h3>
    <div class="row">
      <label>Total Due<input type="number" [(ngModel)]="amount_due" readonly /></label>
      <label>Payment Method
        <select [(ngModel)]="method">
          <option value="cash">Cash</option>
          <option value="card">Card</option>
          <option value="digital">Digital</option>
        </select>
      </label>
      <label>Amount Received<input type="number" [(ngModel)]="amount_received" min="0" step="0.01" /></label>
      <div class="change">Change: <b>{{ (amount_received - amount_due) | currency }}</b></div>
    </div>
    <div class="actions">
      <button (click)="confirm()">Confirm Payment</button>
    </div>
    <p class="ok" *ngIf="ok">Paid! Change {{ ok.change | currency }}</p>
    <p class="err" *ngIf="err">{{ err }}</p>
  </div>
  `,
  styleUrls: ['./cash-handling.component.css']
})
export class CashHandlingComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cs = inject(CashierService);

  voucher_id = 0;
  amount_due = 0;
  amount_received = 0;
  method: 'cash'|'card'|'digital' = 'cash';
  ok: any = null; err = '';

  ngOnInit() {
    this.voucher_id = Number(this.route.snapshot.paramMap.get('voucherId'));
    const total = Number(this.route.snapshot.queryParamMap.get('total'));
    if (!isNaN(total)) { this.amount_due = total; }
  }

  confirm() {
    const c = this.cs.cashier(); if (!c) return;
    this.err = ''; this.ok = null;
    this.cs.payVoucher({ voucher_id: this.voucher_id, method: this.method, amount_received: this.amount_received, cashier_id: c.id }).subscribe({
      next: res => { if (res.success) { this.ok = res; } else { this.err = res.message || 'Payment failed'; } },
      error: e => this.err = e?.error?.message || 'Payment failed'
    });
  }
}
