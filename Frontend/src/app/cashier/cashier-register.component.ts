import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CashierService } from '../services/cashier.service';

@Component({
  selector: 'app-cashier-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
  <div class="card">
    <h2>Register Cashier</h2>
    <form (ngSubmit)="onRegister()">
      <label>Name<input [(ngModel)]="name" name="name" required /></label>
      <label>Username<input [(ngModel)]="username" name="username" required /></label>
      <label>Password<input [(ngModel)]="password" name="password" type="password" required minlength="6" /></label>
      <button type="submit" [disabled]="loading">{{ loading ? 'Creating...' : 'Create Cashier' }}</button>
      <p class="error" *ngIf="error">{{ error }}</p>
      <p class="hint">Already have an account? <a routerLink="/cashier/login">Login</a></p>
    </form>
  </div>
  `,
  styleUrls: ['./cashier-register.component.css']
})
export class CashierRegisterComponent {
  private cs = inject(CashierService);
  private router = inject(Router);

  name = '';
  username = '';
  password = '';
  loading = false;
  error = '';

  onRegister() {
    this.loading = true; this.error='';
    this.cs.register({ name: this.name, username: this.username, password: this.password }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.cashier) { this.cs.setCashier(res.cashier); this.router.navigateByUrl('/cashier/orders'); }
        else { this.error = res.message || 'Registration failed'; }
      },
      error: (err) => { this.loading = false; this.error = err?.error?.message || 'Registration failed'; }
    })
  }
}
