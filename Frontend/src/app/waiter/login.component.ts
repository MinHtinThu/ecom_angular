import { Component, inject, signal, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, NgIf],
  template: `
  <div class="login-card">
    <h2>Waiter Login</h2>
    <form (ngSubmit)="submit()" class="form">
      <input placeholder="Username" [(ngModel)]="username" name="username" required />
      <input placeholder="Password" [(ngModel)]="password" name="password" type="password" required />
      <div class="actions">
        <button type="submit" class="btn primary" [disabled]="loading">Login</button>
        <button type="button" class="btn ghost" (click)="goRegister()">Register</button>
      </div>
      <div class="error" *ngIf="error">{{ error }}</div>
    </form>
  </div>
  `,
  styles: [`
  .login-card{max-width:420px;margin:100px auto;padding:28px;border:1px solid rgba(255,255,255,0.08);border-radius:16px;background:linear-gradient(180deg,#0f1429,#0a0f24);color:#eaeefb;box-shadow:0 10px 30px rgba(0,0,0,.35)}
  .login-card h2{margin:0 0 16px 0;font-weight:700;letter-spacing:.5px}
  .form input{display:block;width:100%;margin:10px 0;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,0.08);background:#0b1230;color:#eaeefb;outline:none;transition:.2s}
  .form input:focus{border-color:#6c5ce7;box-shadow:0 0 0 4px rgba(108,92,231,0.15)}
  .actions{display:flex;gap:12px;margin-top:6px}
  .btn{padding:12px 16px;border-radius:12px;border:1px solid transparent;cursor:pointer;font-weight:700;letter-spacing:.3px;transition:transform .08s ease, box-shadow .2s ease, background .2s ease, color .2s ease}
  .btn:active{transform:translateY(1px)}
  .btn.primary{background:#6c5ce7;color:#0a0d18;box-shadow:0 6px 18px rgba(108,92,231,.35)}
  .btn.primary:hover{box-shadow:0 10px 26px rgba(108,92,231,.45)}
  .btn.ghost{background:transparent;border-color:rgba(255,255,255,.16);color:#eaeefb}
  .btn.ghost:hover{background:rgba(255,255,255,.06)}
  .error{margin-top:10px;color:#ff6b6b}
  `]
})
export class LoginComponent {
  goRegister(){ this.router.navigate(['/register']); }
  private cdr = inject(ChangeDetectorRef);
  private auth = inject(AuthService);
  private api = inject(ApiService);
  private router = inject(Router);

  username = '';
  password = '';
  error: string | null = null;
  loading = false;

  ngOnInit(){ this.auth.initFromStorage(); if (this.auth.isLoggedIn()) this.router.navigate(['/waiter/tables']); }

  submit() {
    this.loading = true; this.error = null;
    this.auth.login(this.username, this.password).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.waiter) { this.auth.setWaiter(res.waiter); this.router.navigate(['/waiter/tables']); }
        else { this.error = res.message || 'Login failed'; }
        this.cdr.markForCheck();
      },
      error: (err) => { console.error(err); this.loading = false; this.error = 'Login failed'; this.cdr.markForCheck(); }
    });
  }
}
