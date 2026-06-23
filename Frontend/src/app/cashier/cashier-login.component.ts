import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CashierService } from '../services/cashier.service';

@Component({
  selector: 'app-cashier-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
  <div class="login-card">
    <h2>Cashier Login</h2>
    <form (ngSubmit)="onLogin()">
      <label>Username<input [(ngModel)]="username" name="username" required /></label>
      <label>Password<input [(ngModel)]="password" name="password" type="password" required /></label>
      <button type="submit" [disabled]="loading">{{ loading ? 'Signing in...' : 'Login' }}</button>
      <p class="error" *ngIf="error()">{{ error() }}</p>
      <p class="hint">No account? <a routerLink="/cashier/register">Register</a></p>
    </form>
  </div>
  `,
  styleUrls: ['./cashier-login.component.css']
})
export class CashierLoginComponent {
  private cs = inject(CashierService);
  private router = inject(Router);
  username = '';
  password = '';
  loading = false;
  error = signal<string>('');

  onLogin() {
    this.loading = true; this.error.set('');
    this.cs.login(this.username, this.password).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.cashier) { this.cs.setCashier(res.cashier); this.router.navigateByUrl('/cashier/orders'); }
        else { this.error.set(res.message || 'Login failed'); }
      },
      error: (err) => { this.loading = false; this.error.set(err?.error?.message || 'Login failed'); }
    });
  }
}
