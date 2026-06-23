import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface WaiterProfile { id: number; username: string; name: string; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  waiter = signal<WaiterProfile | null>(null);
  private readonly BASE_URL = (localStorage.getItem('apiBaseUrl') || 'http://localhost/Backend_php');

  initFromStorage() {
    const raw = localStorage.getItem('waiter');
    if (raw) {
      try { this.waiter.set(JSON.parse(raw)); } catch {}
    }
  }

  login(username: string, password: string) {
    return this.http.post<{ success: boolean; waiter?: WaiterProfile; message?: string }>(`${this.BASE_URL}/auth.php`, { username, password });
  }

  register(username: string, name: string, password: string) {
    return this.http.post<{ success: boolean; waiter?: WaiterProfile; message?: string }>(`${this.BASE_URL}/register.php`, { username, name, password });
  }

  setWaiter(w: WaiterProfile | null) {
    this.waiter.set(w);
    if (w) localStorage.setItem('waiter', JSON.stringify(w)); else localStorage.removeItem('waiter');
  }

  isLoggedIn() { return !!this.waiter(); }
}
