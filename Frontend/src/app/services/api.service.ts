import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface TableInfo {
  id: number;
  name: string;
  status: 'available' | 'occupied' | 'cleaning';
  assigned_to?: number | null;
  assigned_waiter_name?: string | null;
  assignment_count?: number;
}

export interface MenuCategory {
  id: number;
  name: string;
}

export interface MenuItem {
  id: number;
  category_id: number;
  name: string;
  price: number;
  description?: string;
}

export interface OrderItemInput {
  item_id: number;
  quantity: number;
  note?: string;
}

export interface Order {
  id: number;
  table_id: number;
  waiter_id?: number | null;
  status: 'pending' | 'sent' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled' | 'paid';
  total: number;
  created_at: string;
  items: Array<{
    id: number;
    item_id: number;
    name: string;
    price: number;
    quantity: number;
    note?: string;
    line_total: number;
  }>;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  // Adjust this base URL to where your PHP backend is served.
  // For PHP built-in server from Backend_php as docroot: php -S localhost:8000
  private readonly BASE_URL = (localStorage.getItem('apiBaseUrl') || 'http://localhost/Backend_php');

  getTables(mode: 'all' | 'assigned' = 'all', waiter_id?: number) {
    const params: any = { mode };
    if (waiter_id) params.waiter_id = waiter_id.toString();
    return this.http.get<TableInfo[]>(`${this.BASE_URL}/tables.php`, { params });
  }

  assignTable(table_id: number, waiter_id: number) {
    return this.http.post<{ success: boolean; message?: string }>(`${this.BASE_URL}/tables.php`, { action: 'assign', table_id, waiter_id });
  }

  unassignTable(table_id: number, waiter_id: number) {
    return this.http.post<{ success: boolean; message?: string }>(`${this.BASE_URL}/tables.php`, { action: 'unassign', table_id, waiter_id });
  }

  getMenu() {
    return this.http.get<{ categories: MenuCategory[]; items: MenuItem[] }>(`${this.BASE_URL}/menu.php`);
  }

  getOrderByTable(tableId: number) {
    const url = `${this.BASE_URL}/orders.php?table_id=${tableId}`;
    console.log('ApiService.getOrderByTable called with tableId:', tableId);
    console.log('ApiService: Making request to:', url);
    console.log('ApiService: BASE_URL is:', this.BASE_URL);
    const observable = this.http.get<Order | { message: string }>(`${this.BASE_URL}/orders.php`, { params: { table_id: tableId.toString() } });
    console.log('ApiService: Observable created, returning...');
    return observable;
  }
  
  getOrderById(orderId: number) {
    const url = `${this.BASE_URL}/orders.php?order_id=${orderId}`;
    console.log('ApiService.getOrderById called with orderId:', orderId);
    console.log('ApiService: Making request to:', url);
    const observable = this.http.get<Order | { message: string }>(`${this.BASE_URL}/orders.php`, { params: { order_id: orderId.toString() } });
    console.log('ApiService: Observable created, returning...');
    return observable;
  }

  createOrder(tableId: number, waiter_id: number | null, items: OrderItemInput[]) {
    return this.http.post<{ success: boolean; order_id?: number; message?: string }>(`${this.BASE_URL}/orders.php`, { action: 'create', table_id: tableId, waiter_id, items });
  }

  updateOrderStatus(order_id: number, status: Order['status']) {
    return this.http.post<{ success: boolean; message?: string }>(`${this.BASE_URL}/orders.php`, { action: 'status', order_id, status });
  }

  getWaiterOrders(waiter_id: number) {
    return this.http.get<Array<{ order_id: number; table_id: number; table_name: string; status: string; total: number; created_at: string }>>(`${this.BASE_URL}/waiter_orders.php`, { params: { waiter_id: waiter_id.toString() } });
  }
}
