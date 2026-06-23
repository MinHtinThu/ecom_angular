import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService } from '../services/admin.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="login-container">
    <div class="login-card">
      <div class="logo">🛡️</div>
      <h2>Admin Portal</h2>
      <p class="subtitle">Restaurant Management System</p>
      <form (ngSubmit)="onLogin()">
        <div class="form-group">
          <label>Username</label>
          <input [(ngModel)]="username" name="username" required autocomplete="username" />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input [(ngModel)]="password" name="password" type="password" required autocomplete="current-password" />
        </div>
        <button type="submit" class="btn-primary" [disabled]="loading">
          {{ loading ? 'Signing in...' : 'Sign In' }}
        </button>
        <p class="error" *ngIf="error()">{{ error() }}</p>
      </form>
    </div>
  </div>
  `,
  styles: [`
  .login-container { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
  .login-card { width: 420px; padding: 40px; background: rgba(255,255,255,0.95); border-radius: 20px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
  .logo { font-size: 48px; text-align: center; margin-bottom: 16px; }
  h2 { margin: 0 0 8px; text-align: center; color: #667eea; font-weight: 700; }
  .subtitle { text-align: center; color: #666; margin-bottom: 32px; font-size: 14px; }
  .form-group { margin-bottom: 20px; }
  .form-group label { display: block; margin-bottom: 8px; font-weight: 600; color: #333; }
  .form-group input { width: 100%; padding: 12px 16px; border: 2px solid #e0e0e0; border-radius: 10px; font-size: 15px; transition: border-color .2s; }
  .form-group input:focus { outline: none; border-color: #667eea; }
  .btn-primary { width: 100%; padding: 14px; border: none; border-radius: 10px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; font-weight: 700; font-size: 16px; cursor: pointer; transition: transform .2s, box-shadow .2s; }
  .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 10px 25px rgba(102,126,234,0.4); }
  .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
  .error { margin-top: 16px; color: #e74c3c; text-align: center; font-size: 14px; }
  `]
})
export class AdminLoginComponent {
  private adminService = inject(AdminService);
  private router = inject(Router);

  username = '';
  password = '';
  loading = false;
  error = signal<string>('');

  onLogin() {
    this.loading = true;
    this.error.set('');
    this.adminService.login(this.username, this.password).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.admin) {
          this.adminService.setAdmin(res.admin);
          this.router.navigateByUrl('/admin/dashboard');
        } else {
          this.error.set(res.message || 'Login failed');
        }
      },
      error: (err) => {
        this.loading = false;
        this.error.set(err?.error?.message || 'Login failed');
      }
    });
  }
}
