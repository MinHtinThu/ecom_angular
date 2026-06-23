import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, TableInfo } from '../services/api.service';
import { StateService } from '../services/state.service';

@Component({
  selector: 'app-waiter-tables',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule],
  
  templateUrl: './tables.component.html',
  styleUrl: './tables.component.css'
})
export class TablesComponent implements OnInit {
  get waiterIdSafe(): number { return this.waiterId ?? -1; }
  private api = inject(ApiService);
  private state = inject(StateService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  error: string | null = null;
  tables: (TableInfo & { assigned_to?: number | null })[] = [];
  mode: 'all' | 'assigned' = 'all';
  waiterId: number | null = null;

  ngOnInit() {
    const waiterJson = localStorage.getItem('waiter');
    const waiter = waiterJson ? JSON.parse(waiterJson) : null;
    this.waiterId = waiter?.id || null;
    console.log('Logged in waiter:', waiter, 'ID:', this.waiterId);
    this.load();
  }

  load() {
    this.loading = true;
    this.error = null;
    console.log('Loading tables, mode:', this.mode, 'waiterId:', this.waiterId);
    this.api.getTables(this.mode, this.waiterId || undefined).subscribe({
      next: (data) => { 
        console.log('Tables loaded:', data);
        this.tables = data as any; 
        this.loading = false;
        this.cdr.detectChanges();
        console.log('Tables load complete, loading =', this.loading);
      },
      error: (err) => { 
        console.error('Tables load error:', err);
        this.error = 'Failed to load tables: ' + (err.message || err.statusText || 'Unknown error'); 
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openTable(t: TableInfo) {
    this.state.setTable(t.id);
    this.router.navigate(['/waiter/table', t.id]);
  }

  assign(t: any) {
    console.log('assign() called for table:', t.id, 'waiter:', this.waiterId, 'current assigned_to:', t.assigned_to);
    if (!this.waiterId) return;
    
    // Optimistic UI update BEFORE the API call for instant feedback
    const previousAssignedTo = t.assigned_to;
    const previousAssignedName = t.assigned_waiter_name;
    const previousCount = t.assignment_count;
    
    t.assigned_to = this.waiterId;
    t.assigned_waiter_name = null; // Let template show "You"
    t.assignment_count = (t.assignment_count || 0) + 1;
    this.cdr.detectChanges();
    
    this.api.assignTable(t.id, this.waiterId).subscribe({ 
      next: () => { 
        console.log('Assign successful, syncing with backend...');
        // Reload to get accurate server state
        this.load(); 
      }, 
      error: (err) => { 
        console.error('Assign failed:', err);
        // Rollback optimistic update on error
        t.assigned_to = previousAssignedTo;
        t.assigned_waiter_name = previousAssignedName;
        t.assignment_count = previousCount;
        this.cdr.detectChanges();
        alert('Failed to assign: ' + (err.error?.message || err.message || 'Unknown error')); 
      }
    });
  }

  unassign(t: any) {
    if (!this.waiterId) return;
    
    // Optimistic UI update BEFORE the API call
    const previousAssignedTo = t.assigned_to;
    const previousAssignedName = t.assigned_waiter_name;
    
    t.assigned_to = null;
    t.assigned_waiter_name = null;
    this.cdr.detectChanges();
    
    this.api.unassignTable(t.id, this.waiterId).subscribe({ 
      next: () => {
        console.log('Unassign successful, syncing with backend...');
        this.load();
      }, 
      error: () => {
        // Rollback on error
        t.assigned_to = previousAssignedTo;
        t.assigned_waiter_name = previousAssignedName;
        this.cdr.detectChanges();
        alert('Failed to unassign');
      }
    });
  }
}
