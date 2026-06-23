import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { of, switchMap, map } from 'rxjs';
import { CashierService } from '../services/cashier.service';

export interface PerfResolved {
  summary: Array<{ cashier_id: number; cashier_name: string; total_vouchers: number }>;
  vouchers: Array<{ voucher_id: number; order_id: number; table_id: number; waiter_id: number | null; total: number; created_at: string }>;
}

export const cashierPerformanceResolver: ResolveFn<PerfResolved> = () => {
  const cs = inject(CashierService);
  return cs.getPerformance().pipe(
    switchMap((res) => {
      const summary = res.summary || [];
      if (summary.length) {
        const firstId = summary[0].cashier_id;
        return cs.getPerformance(firstId).pipe(
          map((v) => ({ summary, vouchers: v.vouchers || [] }))
        );
      }
      return of({ summary, vouchers: [] });
    })
  );
};
