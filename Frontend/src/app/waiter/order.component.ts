import { Component, OnInit, inject, signal, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgFor, NgIf, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, MenuItem } from '../services/api.service';
import { StateService } from '../services/state.service';

@Component({
  selector: 'app-waiter-order',
  standalone: true,
  imports: [NgFor, NgIf, CurrencyPipe, FormsModule],
  templateUrl: './order.component.html',
  styleUrl: './order.component.css'
})
export class OrderComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  state = inject(StateService);
  private cdr = inject(ChangeDetectorRef);

  categories: { id: number; name: string }[] = [];
  items: MenuItem[] = [];
  filteredItems = signal<MenuItem[]>([]);
  search = signal('');
  activeCategory = signal<number | 'all'>('all');
  loading = true;

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('tableId'));
    if (!Number.isNaN(id)) this.state.setTable(id);

    console.log('Loading menu...');
    this.loading = true;
    this.api.getMenu().subscribe({
      next: (res) => {
        console.log('Menu loaded:', res);
        this.categories = res.categories;
        this.items = res.items;
        this.filteredItems.set(this.items);
        this.loading = false;
        this.cdr.detectChanges();
        console.log('Menu load complete, loading =', this.loading);
      },
      error: (err) => {
        console.error('Menu load error:', err);
        this.loading = false;
        this.cdr.detectChanges();
        alert('Failed to load menu: ' + (err.message || err.statusText || 'Unknown error'));
      }
    });
  }

  applyFilter() {
    const q = this.search().toLowerCase();
    const cat = this.activeCategory();
    const filtered = this.items.filter(i => {
      const inCat = cat === 'all' || i.category_id === cat;
      const matches = !q || i.name.toLowerCase().includes(q) || (i.description || '').toLowerCase().includes(q);
      return inCat && matches;
    });
    this.filteredItems.set(filtered);
  }

  add(i: MenuItem) {
    this.state.addToCart({ item_id: i.id, name: i.name, price: i.price, quantity: 1 });
  }

  cancel() { this.state.clearCart(); }

  submit() {
    const tableId = this.state.currentTableId();
    if (!tableId) return;
    const payload = this.state.cart().map(l => ({ item_id: l.item_id, quantity: l.quantity, note: l.note }));
    const waiter = JSON.parse(localStorage.getItem('waiter') || 'null');
    const waiter_id = waiter?.id || null;
    this.api.createOrder(tableId, waiter_id, payload).subscribe({
      next: (res) => { if (res.success) { alert('Order sent! #' + res.order_id); this.state.clearCart(); } else { alert(res.message || 'Failed to submit'); } },
      error: (err) => { console.error(err); alert('Failed to submit order'); }
    });
  }
}
