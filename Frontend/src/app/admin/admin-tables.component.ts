import { Component, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, TableInfo, Reservation } from '../services/admin.service';

@Component({
  selector: 'app-admin-tables',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="tables-mgmt">
    <div class="header">
      <h1>Table & Reservation Management</h1>
      <div class="header-actions">
        <button class="btn-secondary" (click)="showAddTableForm()">➕ Add Table</button>
        <button class="btn-primary" (click)="showAddReservationForm()">📅 Add Reservation</button>
      </div>
    </div>

    <div class="section">
      <h2>Tables</h2>
      <div class="tables-grid">
        <div class="table-card" *ngFor="let t of tables()" [class]="'status-' + t.status">
          <div class="table-name">{{ t.name }}</div>
          <div class="table-status">{{ t.status }}</div>
          <div class="table-info">
            <div>Waiter: {{ t.assigned_waiter_name || '-' }}</div>
            <div>Active Orders: {{ t.active_orders }}</div>
          </div>
          <select [(ngModel)]="t.status" (change)="updateTableStatus(t)" class="status-select">
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
            <option value="cleaning">Cleaning</option>
          </select>
        </div>
      </div>
    </div>

    <div class="section">
      <h2>Reservations</h2>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Table</th>
              <th>Date</th>
              <th>Time</th>
              <th>Party Size</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let r of reservations()">
              <td>{{ r.customer_name }}</td>
              <td>{{ r.table_name }}</td>
              <td>{{ r.reservation_date }}</td>
              <td>{{ r.reservation_time }}</td>
              <td>{{ r.party_size }}</td>
              <td>{{ r.customer_phone || '-' }}</td>
              <td><span class="status" [class]="'status-' + r.status">{{ r.status }}</span></td>
              <td>
                <select [(ngModel)]="r.status" (change)="updateReservation(r)" class="status-select-sm">
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="seated">Seated</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add Table Modal -->
    <div class="modal" *ngIf="showTableModal()" (click)="closeTableModal()">
      <div class="modal-content small" (click)="$event.stopPropagation()">
        <h2>Add Table</h2>
        <form (ngSubmit)="saveTable()">
          <div class="form-group">
            <label>Table Name *</label>
            <input [(ngModel)]="tableName" name="tableName" required placeholder="e.g., T5" />
          </div>
          <div class="form-actions">
            <button type="button" class="btn-secondary" (click)="closeTableModal()">Cancel</button>
            <button type="submit" class="btn-primary">Create</button>
          </div>
          <p class="error" *ngIf="formError()">{{ formError() }}</p>
        </form>
      </div>
    </div>

    <!-- Add Reservation Modal -->
    <div class="modal" *ngIf="showResModal()" (click)="closeResModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2>Add Reservation</h2>
        <form (ngSubmit)="saveReservation()">
          <div class="form-group">
            <label>Table *</label>
            <select [(ngModel)]="resForm.table_id" name="table_id" required>
              <option *ngFor="let t of tables()" [value]="t.id">{{ t.name }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Customer Name *</label>
            <input [(ngModel)]="resForm.customer_name" name="customer_name" required />
          </div>
          <div class="form-group">
            <label>Phone</label>
            <input [(ngModel)]="resForm.customer_phone" name="customer_phone" />
          </div>
          <div class="form-group">
            <label>Party Size *</label>
            <input [(ngModel)]="resForm.party_size" name="party_size" type="number" min="1" required />
          </div>
          <div class="form-group">
            <label>Date *</label>
            <input [(ngModel)]="resForm.reservation_date" name="reservation_date" type="date" required />
          </div>
          <div class="form-group">
            <label>Time *</label>
            <input [(ngModel)]="resForm.reservation_time" name="reservation_time" type="time" required />
          </div>
          <div class="form-group">
            <label>Notes</label>
            <textarea [(ngModel)]="resForm.notes" name="notes" rows="3"></textarea>
          </div>
          <div class="form-actions">
            <button type="button" class="btn-secondary" (click)="closeResModal()">Cancel</button>
            <button type="submit" class="btn-primary">Create</button>
          </div>
          <p class="error" *ngIf="formError()">{{ formError() }}</p>
        </form>
      </div>
    </div>
  </div>
  `,
  styles: [`
  .tables-mgmt { max-width: 1400px; }
  .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  h1 { margin: 0; color: #333; font-size: 32px; font-weight: 700; }
  h2 { margin: 32px 0 20px; color: #333; font-size: 24px; font-weight: 600; }
  .header-actions { display: flex; gap: 12px; }
  .btn-primary, .btn-secondary { padding: 12px 24px; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: transform .2s; }
  .btn-primary { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
  .btn-primary:hover { transform: translateY(-2px); }
  .btn-secondary { background: white; border: 2px solid #667eea; color: #667eea; }
  
  .section { background: white; border-radius: 12px; padding: 24px; margin-bottom: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  
  .tables-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; }
  .table-card { padding: 20px; border-radius: 12px; border: 2px solid #e0e0e0; transition: transform .2s; }
  .table-card:hover { transform: translateY(-2px); }
  .table-card.status-available { border-color: #4caf50; background: #e8f5e9; }
  .table-card.status-occupied { border-color: #f44336; background: #ffebee; }
  .table-card.status-cleaning { border-color: #ff9800; background: #fff3e0; }
  .table-name { font-size: 24px; font-weight: 700; margin-bottom: 8px; color: #000 !important; }
  .table-status { font-size: 14px; text-transform: uppercase; font-weight: 600; margin-bottom: 12px; color: #000 !important; }
  .table-info { font-size: 13px; color: #000 !important; margin-bottom: 12px; }
  .table-info div { color: #000 !important; }
  .status-select { width: 100%; padding: 8px; border: 2px solid #e0e0e0; border-radius: 6px; font-size: 13px; font-weight: 600; color: #000 !important; background: white; }
  
  .table-container { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 12px; text-align: left; border-bottom: 1px solid #f0f0f0; color: #000 !important; }
  th { background: #f8f9fa; font-weight: 600; color: #000 !important; text-transform: uppercase; font-size: 13px; }
  tbody td { color: #000 !important; font-size: 14px; }
  tbody td * { color: #000 !important; }
  .status { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
  .status-pending { background: #fff3e0; color: #f57c00; }
  .status-confirmed { background: #e3f2fd; color: #1976d2; }
  .status-seated { background: #e1f5fe; color: #0277bd; }
  .status-completed { background: #e8f5e9; color: #2e7d32; }
  .status-cancelled { background: #ffebee; color: #c62828; }
  .status-select-sm { padding: 6px 8px; border: 1px solid #e0e0e0; border-radius: 6px; font-size: 12px; }
  
  .modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
  .modal-content { background: white; border-radius: 16px; padding: 32px; width: 500px; max-width: 90vw; max-height: 90vh; overflow-y: auto; }
  .modal-content.small { width: 400px; }
  .modal-content h2 { margin: 0 0 24px; color: #667eea; }
  .form-group { margin-bottom: 20px; }
  .form-group label { display: block; margin-bottom: 8px; font-weight: 600; color: #333; }
  .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 10px 14px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 14px; font-family: inherit; }
  .form-group input:focus, .form-group select:focus, .form-group textarea:focus { outline: none; border-color: #667eea; }
  .form-actions { display: flex; gap: 12px; margin-top: 24px; }
  .form-actions .btn-secondary, .form-actions .btn-primary { flex: 1; }
  .error { color: #c62828; margin-top: 12px; font-size: 14px; }
  `]
})
export class AdminTablesComponent {
  private adminService = inject(AdminService);
  private cdr = inject(ChangeDetectorRef);

  tables = signal<TableInfo[]>([]);
  reservations = signal<Reservation[]>([]);
  showTableModal = signal(false);
  showResModal = signal(false);
  formError = signal('');
  tableName = '';

  resForm: any = {
    table_id: null,
    customer_name: '',
    customer_phone: '',
    party_size: 2,
    reservation_date: '',
    reservation_time: '',
    notes: ''
  };

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.adminService.getTables().subscribe({
      next: (data) => {
        this.tables.set(data.tables);
        this.reservations.set(data.reservations);
        this.cdr.detectChanges();
      }
    });
  }

  updateTableStatus(table: TableInfo) {
    this.adminService.updateTableStatus(table.id, table.status).subscribe({
      next: (res) => {
        if (!res.success) alert(res.message || 'Update failed');
      },
      error: (err) => alert(err?.error?.message || 'Update failed')
    });
  }

  showAddTableForm() {
    this.tableName = '';
    this.formError.set('');
    this.showTableModal.set(true);
  }

  saveTable() {
    this.formError.set('');
    this.adminService.addTable(this.tableName).subscribe({
      next: (res) => {
        if (res.success) {
          this.closeTableModal();
          this.loadData();
        } else {
          this.formError.set(res.message || 'Failed to add table');
        }
      },
      error: (err) => this.formError.set(err?.error?.message || 'Failed to add table')
    });
  }

  closeTableModal() {
    this.showTableModal.set(false);
  }

  showAddReservationForm() {
    this.resForm = { table_id: this.tables()[0]?.id, customer_name: '', customer_phone: '', party_size: 2, reservation_date: '', reservation_time: '', notes: '' };
    this.formError.set('');
    this.showResModal.set(true);
  }

  saveReservation() {
    this.formError.set('');
    this.adminService.addReservation(this.resForm).subscribe({
      next: (res) => {
        if (res.success) {
          this.closeResModal();
          this.loadData();
        } else {
          this.formError.set(res.message || 'Failed to add reservation');
        }
      },
      error: (err) => this.formError.set(err?.error?.message || 'Failed to add reservation')
    });
  }

  updateReservation(res: Reservation) {
    this.adminService.updateReservation(res.id, res.status).subscribe({
      next: (result) => {
        if (!result.success) alert(result.message || 'Update failed');
      },
      error: (err) => alert(err?.error?.message || 'Update failed')
    });
  }

  closeResModal() {
    this.showResModal.set(false);
  }
}
