import { Injectable, signal, computed } from '@angular/core';

export interface CartLine {
  item_id: number;
  name: string;
  price: number;
  quantity: number;
  note?: string;
}

@Injectable({ providedIn: 'root' })
export class StateService {
  currentTableId = signal<number | null>(null);
  cart = signal<CartLine[]>([]);

  cartCount = computed(() => this.cart().reduce((sum, l) => sum + l.quantity, 0));
  cartTotal = computed(() => this.cart().reduce((sum, l) => sum + l.price * l.quantity, 0));

  setTable(id: number) {
    this.currentTableId.set(id);
    this.cart.set([]);
  }

  addToCart(line: CartLine) {
    const existing = this.cart().find(l => l.item_id === line.item_id && l.note === line.note);
    if (existing) {
      existing.quantity += line.quantity;
      this.cart.set([...this.cart()]);
    } else {
      this.cart.set([...this.cart(), line]);
    }
  }

  updateQty(item_id: number, delta: number) {
    const next = this.cart().map(l => (l.item_id === item_id ? { ...l, quantity: Math.max(1, l.quantity + delta) } : l));
    this.cart.set(next);
  }

  removeFromCart(item_id: number) {
    this.cart.set(this.cart().filter(l => l.item_id !== item_id));
  }

  clearCart() {
    this.cart.set([]);
  }
}
