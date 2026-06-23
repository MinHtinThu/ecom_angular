import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, NgIf],
  template: `
  <div class="login-card">
    <h2>New Waiter Registration</h2>
    <form (ngSubmit)="submit()">
      <input placeholder="Full name" [(ngModel)]="name" name="name" required />
      <input placeholder="Username" [(ngModel)]="username" name="username" required />
      <input placeholder="Password" [(ngModel)]="password" name="password" type="password" required />
      <button type="submit" [disabled]="loading">Register</button>
      <div class="error" *ngIf="error">{{ error }}</div>
      <div class="success" *ngIf="success">Registered! Redirecting to login...</div>
    </form>
  </div>
  `,
  styles: [`.login-card{max-width:360px;margin:80px auto;padding:20px;border:1px solid #444;border-radius:12px;background:#151a2d;color:#eaeefb} input{display:block;width:100%;margin:8px 0;padding:10px;border-radius:8px;border:1px solid #333;background:#0f1429;color:#eaeefb} button{padding:10px 14px;border-radius:10px;border:none;background:#00d2d3;color:#0a0d18;font-weight:700;cursor:pointer}`]
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  name = '';
  username = '';
  password = '';
  loading = false;
  error: string | null = null;
  success = false;

  submit() {
    this.loading = true; this.error = null; this.success = false;
    this.auth.register(this.username, this.name, this.password).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.waiter) { this.success = true; setTimeout(()=> this.router.navigate(['/login']), 1000); }
        else { this.error = res.message || 'Registration failed'; }
      },
      error: (err) => { console.error(err); this.loading = false; this.error = err?.error?.message || 'Registration failed'; }
    });
  }
}
