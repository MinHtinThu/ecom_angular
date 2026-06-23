import { Component, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, MenuItemAdmin } from '../services/admin.service';

@Component({
  selector: 'app-admin-menu',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="menu-mgmt">
    <div class="header">
      <h1>Menu Management</h1>
      <div class="header-actions">
        <button class="btn-secondary" (click)="showCategoryModal()">➕ Add Category</button>
        <button class="btn-primary" (click)="showAddItemForm()">➕ Add Menu Item</button>
      </div>
    </div>

    <div class="filters">
      <label>
        <input type="radio" name="catFilter" value="all" [checked]="categoryFilter === 'all'" (change)="setFilter('all')" /> All
      </label>
      <label *ngFor="let cat of categories()">
        <input type="radio" name="catFilter" [value]="cat.id" [checked]="categoryFilter === cat.id" (change)="setFilter(cat.id)" /> {{ cat.name }}
      </label>
    </div>

    <div class="items-grid">
      <div class="item-card" *ngFor="let item of filteredItems()" [class.inactive]="!item.is_active">
        <div class="item-header">
          <h3>{{ item.name }}</h3>
          <span class="item-price">\${{ item.price }}</span>
        </div>
        <p class="item-desc">{{ item.description || 'No description' }}</p>
        <div class="item-meta">
          <span class="badge">{{ getCategoryName(item.category_id) }}</span>
          <span class="status" [class.active]="item.is_active">{{ item.is_active ? 'Active' : 'Inactive' }}</span>
          <span class="discount" *ngIf="item.discount_percent > 0">{{ item.discount_percent }}% OFF</span>
        </div>
        <div class="item-actions">
          <button class="btn-sm btn-edit" (click)="editItem(item)">Edit</button>
          <button class="btn-sm btn-delete" (click)="deleteItem(item)">Delete</button>
        </div>
      </div>
    </div>

    <!-- Add/Edit Item Modal -->
    <div class="modal" *ngIf="showItemModal()" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2>{{ isEditMode ? 'Edit Menu Item' : 'Add Menu Item' }}</h2>
        <form (ngSubmit)="saveItem()">
          <div class="form-group">
            <label>Category *</label>
            <select [(ngModel)]="itemForm.category_id" name="category_id" required>
              <option *ngFor="let cat of categories()" [value]="cat.id">{{ cat.name }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Name *</label>
            <input [(ngModel)]="itemForm.name" name="name" required />
          </div>
          <div class="form-group">
            <label>Price *</label>
            <input [(ngModel)]="itemForm.price" name="price" type="number" step="0.01" required />
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea [(ngModel)]="itemForm.description" name="description" rows="3"></textarea>
          </div>
          <div class="form-group">
            <label>Discount %</label>
            <input [(ngModel)]="itemForm.discount_percent" name="discount_percent" type="number" step="0.1" min="0" max="100" />
          </div>
          <div class="form-group">
            <label>Image URL</label>
            <input [(ngModel)]="itemForm.image_url" name="image_url" />
          </div>
          <div class="form-group">
            <label>
              <input type="checkbox" [(ngModel)]="itemForm.is_active" name="is_active" />
              Active
            </label>
          </div>
          <div class="form-actions">
            <button type="button" class="btn-secondary" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn-primary">{{ isEditMode ? 'Update' : 'Create' }}</button>
          </div>
          <p class="error" *ngIf="formError()">{{ formError() }}</p>
        </form>
      </div>
    </div>

    <!-- Add Category Modal -->
    <div class="modal" *ngIf="showCatModal()" (click)="closeCategoryModal()">
      <div class="modal-content small" (click)="$event.stopPropagation()">
        <h2>Add Category</h2>
        <form (ngSubmit)="saveCategory()">
          <div class="form-group">
            <label>Category Name *</label>
            <input [(ngModel)]="categoryName" name="categoryName" required />
          </div>
          <div class="form-actions">
            <button type="button" class="btn-secondary" (click)="closeCategoryModal()">Cancel</button>
            <button type="submit" class="btn-primary">Create</button>
          </div>
          <p class="error" *ngIf="formError()">{{ formError() }}</p>
        </form>
      </div>
    </div>
  </div>
  `,
  styles: [`
  .menu-mgmt { max-width: 1400px; }
  .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  h1 { margin: 0; color: #333; font-size: 32px; font-weight: 700; }
  .header-actions { display: flex; gap: 12px; }
  .btn-primary, .btn-secondary { padding: 12px 24px; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: transform .2s; }
  .btn-primary { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
  .btn-primary:hover { transform: translateY(-2px); }
  .btn-secondary { background: white; border: 2px solid #667eea; color: #667eea; }
  .btn-secondary:hover { background: #f8f9ff; }
  
  .filters { display: flex; gap: 20px; flex-wrap: wrap; margin-bottom: 24px; background: white; padding: 16px 24px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  .filters label { display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 500; color: #000; }
  
  .items-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; }
  .item-card { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); transition: transform .2s, box-shadow .2s; }
  .item-card:hover { transform: translateY(-4px); box-shadow: 0 8px 20px rgba(102,126,234,0.2); }
  .item-card.inactive { opacity: 0.6; }
  .item-header { display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px; }
  .item-header h3 { margin: 0; font-size: 18px; color: #333; }
  .item-price { font-size: 20px; font-weight: 700; color: #667eea; }
  .item-desc { color: #000; font-size: 14px; margin-bottom: 12px; }
  .item-meta { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
  .badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; background: #e3f2fd; color: #1976d2; }
  .status { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; }
  .status.active { background: #e8f5e9; color: #2e7d32; }
  .status:not(.active) { background: #ffebee; color: #c62828; }
  .discount { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; background: #fff3e0; color: #f57c00; }
  .item-actions { display: flex; gap: 8px; }
  .btn-sm { flex: 1; padding: 8px 12px; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; transition: transform .2s; }
  .btn-sm:hover { transform: scale(1.05); }
  .btn-edit { background: #e3f2fd; color: #1976d2; }
  .btn-delete { background: #ffebee; color: #c62828; }
  
  .modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
  .modal-content { background: white; border-radius: 16px; padding: 32px; width: 600px; max-width: 90vw; max-height: 90vh; overflow-y: auto; }
  .modal-content.small { width: 400px; }
  .modal-content h2 { margin: 0 0 24px; color: #667eea; }
  .form-group { margin-bottom: 20px; }
  .form-group label { display: block; margin-bottom: 8px; font-weight: 600; color: #333; }
  .form-group input[type="checkbox"] { width: auto; margin-right: 8px; }
  .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 10px 14px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 14px; font-family: inherit; }
  .form-group input:focus, .form-group select:focus, .form-group textarea:focus { outline: none; border-color: #667eea; }
  .form-actions { display: flex; gap: 12px; margin-top: 24px; }
  .form-actions .btn-secondary, .form-actions .btn-primary { flex: 1; }
  .error { color: #c62828; margin-top: 12px; font-size: 14px; }
  `]
})
export class AdminMenuComponent {
  private adminService = inject(AdminService);
  private cdr = inject(ChangeDetectorRef);

  categories = signal<any[]>([]);
  items = signal<MenuItemAdmin[]>([]);
  filteredItems = signal<MenuItemAdmin[]>([]);
  categoryFilter: string | number = 'all';
  
  showItemModal = signal(false);
  showCatModal = signal(false);
  isEditMode = false;
  formError = signal('');
  categoryName = '';

  itemForm: any = {
    id: null,
    category_id: null,
    name: '',
    price: 0,
    description: '',
    is_active: true,
    discount_percent: 0,
    image_url: ''
  };

  ngOnInit() {
    this.loadMenu();
  }

  loadMenu() {
    this.adminService.getMenu().subscribe({
      next: (data) => {
        console.log('Loaded menu data:', data);
        console.log('Categories:', data.categories);
        console.log('Items with category_id:', data.items.map(i => ({ name: i.name, category_id: i.category_id, type: typeof i.category_id })));
        this.categories.set(data.categories);
        this.items.set(data.items);
        this.applyFilter();
        this.cdr.detectChanges();
      }
    });
  }

  setFilter(categoryId: number | string) {
    console.log('=== SET FILTER CALLED ===');
    console.log('Setting filter to:', categoryId, 'type:', typeof categoryId);
    this.categoryFilter = categoryId;
    this.applyFilter();
  }

  applyFilter() {
    console.log('=== APPLY FILTER ===');
    console.log('categoryFilter:', this.categoryFilter, 'type:', typeof this.categoryFilter);
    console.log('Total items:', this.items().length);
    
    if (this.categoryFilter === 'all') {
      console.log('Showing ALL items');
      this.filteredItems.set(this.items());
    } else {
      // Convert both to numbers for comparison
      const filterValue = Number(this.categoryFilter);
      console.log('Filtering by category ID:', filterValue);
      
      const filtered = this.items().filter(i => {
        const itemCategoryId = Number(i.category_id);
        const matches = itemCategoryId === filterValue;
        console.log(`Item: ${i.name}, cat_id: ${i.category_id} (${typeof i.category_id}) -> ${itemCategoryId} === ${filterValue}? ${matches}`);
        return matches;
      });
      
      console.log('Found', filtered.length, 'items out of', this.items().length);
      this.filteredItems.set(filtered);
    }
    this.cdr.detectChanges();
  }

  getCategoryName(id: number) {
    return this.categories().find(c => c.id === id)?.name || '';
  }

  showAddItemForm() {
    this.isEditMode = false;
    this.itemForm = { category_id: this.categories()[0]?.id, name: '', price: 0, description: '', is_active: true, discount_percent: 0, image_url: '' };
    this.formError.set('');
    this.showItemModal.set(true);
  }

  editItem(item: MenuItemAdmin) {
    this.isEditMode = true;
    this.itemForm = { ...item };
    this.formError.set('');
    this.showItemModal.set(true);
  }

  saveItem() {
    this.formError.set('');
    if (this.isEditMode) {
      this.adminService.updateMenuItem(this.itemForm).subscribe({
        next: (res) => {
          if (res.success) {
            this.closeModal();
            this.loadMenu();
          } else {
            this.formError.set(res.message || 'Update failed');
          }
        },
        error: (err) => this.formError.set(err?.error?.message || 'Update failed')
      });
    } else {
      this.adminService.addMenuItem(this.itemForm).subscribe({
        next: (res) => {
          if (res.success) {
            this.closeModal();
            this.loadMenu();
          } else {
            this.formError.set(res.message || 'Failed to add item');
          }
        },
        error: (err) => this.formError.set(err?.error?.message || 'Failed to add item')
      });
    }
  }

  deleteItem(item: MenuItemAdmin) {
    if (confirm(`Delete menu item "${item.name}"?`)) {
      this.adminService.deleteMenuItem(item.id).subscribe({
        next: (res) => {
          if (res.success) this.loadMenu();
          else alert(res.message || 'Delete failed');
        },
        error: (err) => alert(err?.error?.message || 'Delete failed')
      });
    }
  }

  showCategoryModal() {
    this.categoryName = '';
    this.formError.set('');
    this.showCatModal.set(true);
  }

  saveCategory() {
    this.formError.set('');
    this.adminService.addCategory(this.categoryName).subscribe({
      next: (res) => {
        if (res.success) {
          this.closeCategoryModal();
          this.loadMenu();
        } else {
          this.formError.set(res.message || 'Failed to add category');
        }
      },
      error: (err) => this.formError.set(err?.error?.message || 'Failed to add category')
    });
  }

  closeModal() {
    this.showItemModal.set(false);
  }

  closeCategoryModal() {
    this.showCatModal.set(false);
  }
}
