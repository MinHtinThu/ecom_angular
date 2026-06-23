import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface CashierProfile { id: number; username: string; name: string; }
export interface ReadyOrder { order_id: number; table_id: number; table_name: string; waiter_id: number | null; total: number; status: string; created_at: string; }

@Injectable({ providedIn: 'root' })
export class CashierService {
  private http = inject(HttpClient);
  private readonly BASE_URL = (localStorage.getItem('apiBaseUrl') || 'http://localhost/Backend_php');

  cashier = signal<CashierProfile | null>(null);

  initFromStorage() {
    const raw = localStorage.getItem('cashier');
    if (raw) { try { this.cashier.set(JSON.parse(raw)); } catch {} }
  }

  setCashier(c: CashierProfile | null) {
    this.cashier.set(c);
    if (c) localStorage.setItem('cashier', JSON.stringify(c)); else localStorage.removeItem('cashier');
  }

  login(username: string, password: string) {
    return this.http.post<{ success: boolean; cashier?: CashierProfile; message?: string }>(`${this.BASE_URL}/cashier_auth.php`, { username, password });
  }

  register(payload: { username: string; password: string; name: string }) {
    return this.http.post<{ success: boolean; cashier?: CashierProfile; message?: string }>(`${this.BASE_URL}/cashier_register.php`, payload);
  }

  getReadyOrders() {
    return this.http.get<ReadyOrder[]>(`${this.BASE_URL}/cashier_ready.php`);
  }

  generateVoucher(payload: { order_id: number; cashier_id: number; tax_rate?: number; service_rate?: number; items?: Array<{order_item_id: number; quantity: number}>; split_group_id?: string; }) {
    return this.http.post<{ success: boolean; voucher_id?: number; total?: number; message?: string }>(`${this.BASE_URL}/voucher.php`, { action: 'generate', ...payload });
  }

  payVoucher(payload: { voucher_id: number; method: 'cash'|'card'|'digital'; amount_received: number; cashier_id: number; details?: any; }) {
    return this.http.post<{ success: boolean; payment_id?: number; change?: number; message?: string }>(`${this.BASE_URL}/payments.php`, { action: 'pay', ...payload });
  }

  getPerformance(cashier_id?: number) {
    const params: any = {};
    if (cashier_id) params.cashier_id = cashier_id.toString();
    return this.http.get<{ summary: Array<{ cashier_id: number; cashier_name: string; total_vouchers: number }>; vouchers: Array<{ voucher_id: number; order_id: number; table_id: number; waiter_id: number | null; total: number; created_at: string }>; }>(`${this.BASE_URL}/cashier_performance.php`, { params });
  }
}
