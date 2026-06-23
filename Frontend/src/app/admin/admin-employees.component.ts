import { Component, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, Employee } from '../services/admin.service';

@Component({
  selector: 'app-admin-employees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="employees">
    <div class="header">
      <h1>Employee Management</h1>
      <button class="btn-primary" (click)="showAddForm()">➕ Add Employee</button>
    </div>

    <div class="filters">
      <label>
        <input type="radio" name="roleFilter" value="all" [(ngModel)]="roleFilter" (change)="loadEmployees()" /> All
      </label>
      <label>
        <input type="radio" name="roleFilter" value="waiter" [(ngModel)]="roleFilter" (change)="loadEmployees()" /> Waiters
      </label>
      <label>
        <input type="radio" name="roleFilter" value="cashier" [(ngModel)]="roleFilter" (change)="loadEmployees()" /> Cashiers
      </label>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Username</th>
            <th>Role</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Working Hours</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let emp of employees()">
            <td>{{ emp.name }}</td>
            <td>{{ emp.username }}</td>
            <td><span class="badge" [class]="'role-' + emp.role">{{ emp.role }}</span></td>
            <td>{{ emp.email || '-' }}</td>
            <td>{{ emp.phone || '-' }}</td>
            <td>{{ emp.working_hours || '-' }}</td>
            <td><span class="status" [class]="'status-' + emp.status">{{ emp.status }}</span></td>
            <td>
              <button class="btn-sm btn-edit" (click)="editEmployee(emp)">Edit</button>
              <button class="btn-sm btn-delete" (click)="deleteEmployee(emp)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Add/Edit Modal -->
    <div class="modal" *ngIf="showModal()" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2>{{ isEditMode ? 'Edit Employee' : 'Add New Employee' }}</h2>
        <form (ngSubmit)="saveEmployee()">
          <div class="form-group">
            <label>Role *</label>
            <select [(ngModel)]="form.role" name="role" required [disabled]="isEditMode">
              <option value="waiter">Waiter</option>
              <option value="cashier">Cashier</option>
            </select>
          </div>
          <div class="form-group">
            <label>Username *</label>
            <input [(ngModel)]="form.username" name="username" required [disabled]="isEditMode" />
          </div>
          <div class="form-group" *ngIf="!isEditMode">
            <label>Password *</label>
            <input [(ngModel)]="form.password" name="password" type="password" required />
          </div>
          <div class="form-group">
            <label>Full Name *</label>
            <input [(ngModel)]="form.name" name="name" required />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input [(ngModel)]="form.email" name="email" type="email" />
          </div>
          <div class="form-group">
            <label>Phone</label>
            <input [(ngModel)]="form.phone" name="phone" />
          </div>
          <div class="form-group">
            <label>Working Hours</label>
            <input [(ngModel)]="form.working_hours" name="working_hours" placeholder="e.g., 9AM-5PM" />
          </div>
          <div class="form-group" *ngIf="isEditMode">
            <label>Status</label>
            <select [(ngModel)]="form.status" name="status">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
          <div class="form-actions">
            <button type="button" class="btn-secondary" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn-primary">{{ isEditMode ? 'Update' : 'Create' }}</button>
          </div>
          <p class="error" *ngIf="formError()">{{ formError() }}</p>
        </form>
      </div>
    </div>
  </div>
  `,
  styles: [`
  .employees { max-width: 1400px; }
  .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  h1 { margin: 0; color: #333; font-size: 32px; font-weight: 700; }
  .btn-primary { padding: 12px 24px; border: none; border-radius: 10px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; font-weight: 600; cursor: pointer; transition: transform .2s; }
  .btn-primary:hover { transform: translateY(-2px); }
  
  .filters { display: flex; gap: 20px; margin-bottom: 24px; background: white; padding: 16px 24px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  .filters label { display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 500; color: #000; }
  
  .table-container { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 16px; text-align: left; border-bottom: 1px solid #f0f0f0; color: #000 !important; }
  th { background: #f8f9fa; font-weight: 600; color: #000 !important; text-transform: uppercase; font-size: 13px; letter-spacing: 0.5px; }
  tbody td { color: #000 !important; font-size: 14px; }
  tbody td * { color: #000 !important; }
  tr:hover { background: #f8f9ff; }
  
  .badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
  .role-waiter { background: #e3f2fd; color: #1976d2; }
  .role-cashier { background: #fff3e0; color: #f57c00; }
  
  .status { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
  .status-active { background: #e8f5e9; color: #2e7d32; }
  .status-inactive { background: #f5f5f5; color: #616161; }
  .status-suspended { background: #ffebee; color: #c62828; }
  
  .btn-sm { padding: 6px 12px; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; margin-right: 8px; transition: transform .2s; }
  .btn-sm:hover { transform: scale(1.05); }
  .btn-edit { background: #e3f2fd; color: #1976d2; }
  .btn-delete { background: #ffebee; color: #c62828; }
  
  .modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
  .modal-content { background: white; border-radius: 16px; padding: 32px; width: 500px; max-width: 90vw; max-height: 90vh; overflow-y: auto; }
  .modal-content h2 { margin: 0 0 24px; color: #667eea; }
  .form-group { margin-bottom: 20px; }
  .form-group label { display: block; margin-bottom: 8px; font-weight: 600; color: #333; }
  .form-group input, .form-group select { width: 100%; padding: 10px 14px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 14px; }
  .form-group input:focus, .form-group select:focus { outline: none; border-color: #667eea; }
  .form-actions { display: flex; gap: 12px; margin-top: 24px; }
  .btn-secondary { flex: 1; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; background: white; font-weight: 600; cursor: pointer; }
  .btn-secondary:hover { background: #f5f5f5; }
  .error { color: #c62828; margin-top: 12px; font-size: 14px; }
  `]
})
export class AdminEmployeesComponent {
  private adminService = inject(AdminService);
  private cdr = inject(ChangeDetectorRef);

  employees = signal<Employee[]>([]);
  roleFilter: 'all' | 'waiter' | 'cashier' = 'all';
  showModal = signal(false);
  isEditMode = false;
  formError = signal('');

  form: any = {
    id: null,
    role: 'waiter',
    username: '',
    password: '',
    name: '',
    email: '',
    phone: '',
    working_hours: '',
    status: 'active'
  };

  ngOnInit() {
    this.loadEmployees();
  }

  loadEmployees() {
    this.adminService.getEmployees(this.roleFilter).subscribe({
      next: (data) => {
        this.employees.set(data);
        this.cdr.detectChanges();
      }
    });
  }

  showAddForm() {
    this.isEditMode = false;
    this.form = { role: 'waiter', username: '', password: '', name: '', email: '', phone: '', working_hours: '', status: 'active' };
    this.formError.set('');
    this.showModal.set(true);
  }

  editEmployee(emp: Employee) {
    this.isEditMode = true;
    this.form = { ...emp };
    this.formError.set('');
    this.showModal.set(true);
  }

  saveEmployee() {
    this.formError.set('');
    if (this.isEditMode) {
      this.adminService.updateEmployee(this.form).subscribe({
        next: (res) => {
          if (res.success) {
            this.closeModal();
            this.loadEmployees();
          } else {
            this.formError.set(res.message || 'Update failed');
          }
        },
        error: (err) => this.formError.set(err?.error?.message || 'Update failed')
      });
    } else {
      this.adminService.addEmployee(this.form).subscribe({
        next: (res) => {
          if (res.success) {
            this.closeModal();
            this.loadEmployees();
          } else {
            this.formError.set(res.message || 'Failed to add employee');
          }
        },
        error: (err) => this.formError.set(err?.error?.message || 'Failed to add employee')
      });
    }
  }

  deleteEmployee(emp: Employee) {
    if (confirm(`Delete employee ${emp.name}?`)) {
      this.adminService.deleteEmployee(emp.id, emp.role).subscribe({
        next: (res) => {
          if (res.success) this.loadEmployees();
          else alert(res.message || 'Delete failed');
        },
        error: (err) => alert(err?.error?.message || 'Delete failed')
      });
    }
  }

  closeModal() {
    this.showModal.set(false);
  }
}
