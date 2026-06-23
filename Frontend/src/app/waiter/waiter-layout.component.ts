import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink, RouterOutlet, Router } from '@angular/router';
import { NgIf, DecimalPipe } from '@angular/common';
import { StateService } from '../services/state.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-waiter-layout',
  standalone: true,
  imports: [RouterLink, RouterOutlet, NgIf, DecimalPipe],
  templateUrl: './waiter-layout.component.html',
  styleUrl: './waiter-layout.component.css'
})
export class WaiterLayoutComponent implements OnInit {
  private state = inject(StateService);
  private auth = inject(AuthService);
  private router = inject(Router);
  tableId = this.state.currentTableId;
  cartCount = this.state.cartCount;
  cartTotal = this.state.cartTotal;
  isMenuOpen = signal(true);

  ngOnInit(){ this.auth.initFromStorage(); }

  get waiterName(){ return this.auth.waiter()?.name || 'Waiter'; }
  logout(){ this.auth.setWaiter(null); this.state.clearCart(); this.router.navigate(['/login']); }
}
