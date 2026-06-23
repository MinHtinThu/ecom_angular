import { Routes } from '@angular/router';
import { WaiterLayoutComponent } from './waiter/waiter-layout.component';
import { TablesComponent } from './waiter/tables.component';
import { OrderComponent } from './waiter/order.component';
import { OrderStatusBillComponent } from './waiter/order-status-bill.component';
import { WaiterOverviewComponent } from './waiter/waiter-overview.component';
import { LoginComponent } from './waiter/login.component';
import { RegisterComponent } from './waiter/register.component';
import { cashierPerformanceResolver } from './cashier/cashier-performance.resolver';
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: 'waiter',
    component: WaiterLayoutComponent,
    children: [
      { path: 'tables', component: TablesComponent },
      { path: 'table/:tableId', component: OrderComponent },
      { path: 'status/:tableId', component: OrderStatusBillComponent },
      { path: 'order/:orderId', component: OrderStatusBillComponent },
      { path: 'overview', component: WaiterOverviewComponent },
    ]
  },
  {
    path: 'cashier',
    children: [
      { path: 'login', loadComponent: () => import('./cashier/cashier-login.component').then(m => m.CashierLoginComponent) },
      { path: 'register', loadComponent: () => import('./cashier/cashier-register.component').then(m => m.CashierRegisterComponent) },
      { path: '', pathMatch: 'full', redirectTo: 'login' },
      { path: '', loadComponent: () => import('./cashier/cashier-layout.component').then(m => m.CashierLayoutComponent), children: [
          { path: 'orders', loadComponent: () => import('./cashier/orders-list.component').then(m => m.OrdersListComponent) },
          { path: 'voucher/:orderId', loadComponent: () => import('./cashier/voucher.component').then(m => m.VoucherComponent) },
          { path: 'cash/:voucherId', loadComponent: () => import('./cashier/cash-handling.component').then(m => m.CashHandlingComponent) },
          { path: 'performance', loadComponent: () => import('./cashier/performance.component').then(m => m.PerformanceComponent),
            resolve: { perf: cashierPerformanceResolver },
            runGuardsAndResolvers: 'always'
          },
      ]}
    ]
  },
  {
    path: 'admin',
    children: [
      { path: 'login', loadComponent: () => import('./admin/admin-login.component').then(m => m.AdminLoginComponent) },
      { path: '', pathMatch: 'full', redirectTo: 'login' },
      { path: '', loadComponent: () => import('./admin/admin-layout.component').then(m => m.AdminLayoutComponent), children: [
          { path: 'dashboard', loadComponent: () => import('./admin/admin-dashboard.component').then(m => m.AdminDashboardComponent) },
          { path: 'employees', loadComponent: () => import('./admin/admin-employees.component').then(m => m.AdminEmployeesComponent) },
          { path: 'menu', loadComponent: () => import('./admin/admin-menu.component').then(m => m.AdminMenuComponent) },
          { path: 'tables', loadComponent: () => import('./admin/admin-tables.component').then(m => m.AdminTablesComponent) },
          { path: 'orders', loadComponent: () => import('./admin/admin-orders.component').then(m => m.AdminOrdersComponent) },
          { path: 'performance', loadComponent: () => import('./admin/admin-performance.component').then(m => m.AdminPerformanceComponent) },
          { path: 'reports', loadComponent: () => import('./admin/admin-reports.component').then(m => m.AdminReportsComponent) },
          { path: 'settings', loadComponent: () => import('./admin/admin-settings.component').then(m => m.AdminSettingsComponent) },
      ]}
    ]
  },
  { path: '**', redirectTo: 'login' }
];
