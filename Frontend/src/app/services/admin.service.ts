import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface AdminProfile {
  id: number;
  username: string;
  name: string;
  email?: string;
  role: 'super_admin' | 'admin' | 'manager';
}

export interface Employee {
  id: number;
  username: string;
  name: string;
  email?: string;
  phone?: string;
  status: 'active' | 'inactive' | 'suspended';
  working_hours?: string;
  created_at: string;
  role: 'waiter' | 'cashier';
}

export interface MenuItemAdmin {
  id: number;
  category_id: number;
  name: string;
  price: number;
  description?: string;
  is_active: boolean;
  discount_percent: number;
  image_url?: string;
  created_at: string;
}

export interface TableInfo {
  id: number;
  name: string;
  status: 'available' | 'occupied' | 'cleaning';
  assigned_to?: number;
  assigned_waiter_name?: string;
  assignment_count: number;
  active_orders: number;
}

export interface Reservation {
  id: number;
  table_id: number;
  table_name: string;
  customer_name: string;
  customer_phone?: string;
  party_size: number;
  reservation_date: string;
  reservation_time: string;
  status: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled';
  notes?: string;
  created_at: string;
}

export interface OrderAdmin {
  order_id: number;
  table_id: number;
  table_name: string;
  waiter_id?: number;
  waiter_name?: string;
  cashier_id?: number;
  cashier_name?: string;
  status: string;
  total: number;
  created_at: string;
  item_count: number;
}

export interface SystemSetting {
  setting_key: string;
  setting_value: string;
  description?: string;
  updated_at: string;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private readonly BASE_URL = (localStorage.getItem('apiBaseUrl') || 'http://localhost/Backend_php');

  admin = signal<AdminProfile | null>(null);

  initFromStorage() {
    const raw = localStorage.getItem('admin');
    if (raw) {
      try { this.admin.set(JSON.parse(raw)); } catch {}
    }
  }

  setAdmin(a: AdminProfile | null) {
    this.admin.set(a);
    if (a) localStorage.setItem('admin', JSON.stringify(a)); 
    else localStorage.removeItem('admin');
  }

  login(username: string, password: string) {
    return this.http.post<{ success: boolean; admin?: AdminProfile; message?: string }>(`${this.BASE_URL}/admin_auth.php`, { username, password });
  }

  // Employee Management
  getEmployees(role: 'waiter' | 'cashier' | 'all' = 'all') {
    return this.http.get<Employee[]>(`${this.BASE_URL}/admin_employees.php`, { params: { role } });
  }

  addEmployee(payload: any) {
    return this.http.post<{ success: boolean; id?: number; message?: string }>(`${this.BASE_URL}/admin_employees.php`, { action: 'add', ...payload });
  }

  updateEmployee(payload: any) {
    return this.http.post<{ success: boolean; message?: string }>(`${this.BASE_URL}/admin_employees.php`, { action: 'update', ...payload });
  }

  deleteEmployee(id: number, role: 'waiter' | 'cashier') {
    return this.http.post<{ success: boolean; message?: string }>(`${this.BASE_URL}/admin_employees.php`, { action: 'delete', id, role });
  }

  // Menu Management
  getMenu() {
    return this.http.get<{ categories: any[]; items: MenuItemAdmin[] }>(`${this.BASE_URL}/admin_menu.php`);
  }

  addMenuItem(payload: any) {
    return this.http.post<{ success: boolean; id?: number; message?: string }>(`${this.BASE_URL}/admin_menu.php`, { action: 'add_item', ...payload });
  }

  updateMenuItem(payload: any) {
    return this.http.post<{ success: boolean; message?: string }>(`${this.BASE_URL}/admin_menu.php`, { action: 'update_item', ...payload });
  }

  deleteMenuItem(id: number) {
    return this.http.post<{ success: boolean; message?: string }>(`${this.BASE_URL}/admin_menu.php`, { action: 'delete_item', id });
  }

  addCategory(name: string) {
    return this.http.post<{ success: boolean; id?: number; message?: string }>(`${this.BASE_URL}/admin_menu.php`, { action: 'add_category', name });
  }

  // Table Management
  getTables() {
    return this.http.get<{ tables: TableInfo[]; reservations: Reservation[] }>(`${this.BASE_URL}/admin_tables.php`);
  }

  updateTableStatus(table_id: number, status: string) {
    return this.http.post<{ success: boolean; message?: string }>(`${this.BASE_URL}/admin_tables.php`, { action: 'update_status', table_id, status });
  }

  addTable(name: string, status: string = 'available') {
    return this.http.post<{ success: boolean; id?: number; message?: string }>(`${this.BASE_URL}/admin_tables.php`, { action: 'add_table', name, status });
  }

  addReservation(payload: any) {
    return this.http.post<{ success: boolean; id?: number; message?: string }>(`${this.BASE_URL}/admin_tables.php`, { action: 'add_reservation', ...payload });
  }

  updateReservation(id: number, status: string) {
    return this.http.post<{ success: boolean; message?: string }>(`${this.BASE_URL}/admin_tables.php`, { action: 'update_reservation', id, status });
  }

  // Order Monitoring
  getOrders(status?: string, date?: string) {
    const params: any = {};
    if (status) params.status = status;
    if (date) params.date = date;
    return this.http.get<OrderAdmin[]>(`${this.BASE_URL}/admin_orders.php`, { params });
  }

  // Performance
  getPerformance(date_from?: string, date_to?: string) {
    const params: any = {};
    if (date_from) params.date_from = date_from;
    if (date_to) params.date_to = date_to;
    return this.http.get<{ waiters: any[]; cashiers: any[]; date_from: string; date_to: string }>(`${this.BASE_URL}/admin_performance.php`, { params });
  }

  // Reports
  getReports(type: string, date_from: string, date_to: string) {
    return this.http.get<{ type: string; date_from: string; date_to: string; data: any[] }>(`${this.BASE_URL}/admin_reports.php`, { params: { type, date_from, date_to } });
  }

  // Settings
  getSettings() {
    return this.http.get<SystemSetting[]>(`${this.BASE_URL}/admin_settings.php`);
  }

  updateSetting(setting_key: string, setting_value: string) {
    return this.http.post<{ success: boolean; message?: string }>(`${this.BASE_URL}/admin_settings.php`, { action: 'update', setting_key, setting_value });
  }

  addSetting(payload: any) {
    return this.http.post<{ success: boolean; id?: number; message?: string }>(`${this.BASE_URL}/admin_settings.php`, { action: 'add', ...payload });
  }
}
