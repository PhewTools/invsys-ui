import { Component, computed, signal } from '@angular/core';
import { Button } from '../../components/button/button';

type OrderStatus = 'Completed' | 'Processing' | 'Pending' | 'Shipped' | 'Cancelled' | 'Refunded';

interface SalesMetric {
  label: string;
  value: string;
  hint: string;
  tone: 'indigo' | 'green' | 'purple' | 'amber';
  icon: 'trend' | 'orders' | 'revenue' | 'clock';
}

interface WeeklyPoint {
  day: string;
  amount: number;
}

interface SalesOrder {
  id: string;
  customer: string;
  email: string;
  items: number;
  amount: number;
  payment: string;
  status: OrderStatus;
  date: string;
}

interface StatusSummary {
  status: OrderStatus;
  count: number;
}

@Component({
  selector: 'app-sales',
  imports: [Button],
  templateUrl: './sales.html',
  styleUrl: './sales.css',
})
export class Sales {
  protected readonly metrics = signal<SalesMetric[]>([
    { label: 'Weekly Revenue', value: '$14,800', hint: '+12% vs last week', tone: 'indigo', icon: 'trend' },
    { label: 'Total Orders', value: '10', hint: '4 completed', tone: 'green', icon: 'orders' },
    { label: 'Net Revenue', value: '$5,831.72', hint: 'After cancellations', tone: 'purple', icon: 'revenue' },
    { label: 'Pending Orders', value: '2', hint: 'Requires attention', tone: 'amber', icon: 'clock' },
  ]);

  protected readonly weeklySales = signal<WeeklyPoint[]>([
    { day: 'Mon', amount: 12000 },
    { day: 'Tue', amount: 17500 },
    { day: 'Wed', amount: 16000 },
    { day: 'Thu', amount: 22000 },
    { day: 'Fri', amount: 27000 },
    { day: 'Sat', amount: 30000 },
    { day: 'Sun', amount: 19000 },
  ]);

  protected readonly orders = signal<SalesOrder[]>([
    { id: 'ORD-8821', customer: 'Sophie Turner', email: 's.turner@mail.com', items: 3, amount: 340.0, payment: 'Credit Card', status: 'Completed', date: 'Mar 22, 2026 09:41' },
    { id: 'ORD-8820', customer: 'Liam Johnson', email: 'l.johnson@mail.com', items: 7, amount: 1240.5, payment: 'PayPal', status: 'Processing', date: 'Mar 22, 2026 08:15' },
    { id: 'ORD-8819', customer: 'Emma Davis', email: 'e.davis@mail.com', items: 1, amount: 89.99, payment: 'Debit Card', status: 'Completed', date: 'Mar 21, 2026 17:30' },
    { id: 'ORD-8818', customer: 'Noah Williams', email: 'n.williams@mail.com', items: 4, amount: 524.0, payment: 'Credit Card', status: 'Shipped', date: 'Mar 21, 2026 14:05' },
    { id: 'ORD-8817', customer: 'Ava Martin', email: 'a.martin@mail.com', items: 2, amount: 229.0, payment: 'Apple Pay', status: 'Pending', date: 'Mar 21, 2026 11:22' },
    { id: 'ORD-8816', customer: 'Lucas Brown', email: 'l.brown@mail.com', items: 5, amount: 618.75, payment: 'Credit Card', status: 'Cancelled', date: 'Mar 20, 2026 16:09' },
    { id: 'ORD-8815', customer: 'Mia Thompson', email: 'm.thompson@mail.com', items: 2, amount: 179.49, payment: 'PayPal', status: 'Refunded', date: 'Mar 20, 2026 10:56' },
    { id: 'ORD-8814', customer: 'Ethan Clark', email: 'e.clark@mail.com', items: 6, amount: 998.0, payment: 'Credit Card', status: 'Completed', date: 'Mar 19, 2026 15:14' },
    { id: 'ORD-8813', customer: 'Isabella Hall', email: 'i.hall@mail.com', items: 2, amount: 149.99, payment: 'Debit Card', status: 'Shipped', date: 'Mar 19, 2026 09:02' },
    { id: 'ORD-8812', customer: 'James Wilson', email: 'j.wilson@mail.com', items: 1, amount: 59.99, payment: 'Credit Card', status: 'Completed', date: 'Mar 18, 2026 19:33' },
  ]);

  protected readonly searchTerm = signal('');
  protected readonly selectedStatus = signal<'All' | OrderStatus>('All');

  protected readonly statusSummary = computed<StatusSummary[]>(() => {
    const bucket = new Map<OrderStatus, number>();
    for (const item of this.orders()) {
      bucket.set(item.status, (bucket.get(item.status) ?? 0) + 1);
    }

    const order: OrderStatus[] = ['Completed', 'Processing', 'Pending', 'Cancelled', 'Shipped', 'Refunded'];
    return order.map((status) => ({ status, count: bucket.get(status) ?? 0 }));
  });

  protected readonly maxWeeklyAmount = computed(() => Math.max(...this.weeklySales().map((point) => point.amount), 1));

  protected readonly filteredOrders = computed(() =>
    this.orders().filter((order) => {
      const query = this.searchTerm().trim().toLowerCase();
      const matchesQuery =
        !query ||
        order.id.toLowerCase().includes(query) ||
        order.customer.toLowerCase().includes(query) ||
        order.email.toLowerCase().includes(query);

      const matchesStatus = this.selectedStatus() === 'All' || order.status === this.selectedStatus();
      return matchesQuery && matchesStatus;
    }),
  );

  protected onSearch(event: Event) {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected setStatus(status: 'All' | OrderStatus) {
    this.selectedStatus.set(status);
  }

  protected barHeight(value: number): string {
    const minHeight = 24;
    const scaled = (value / this.maxWeeklyAmount()) * 100;
    return `${Math.max(minHeight, scaled)}%`;
  }

  protected summaryPercent(count: number): number {
    const total = this.orders().length || 1;
    return Math.round((count / total) * 100);
  }

  protected summaryBarWidth(count: number): string {
    return `${this.summaryPercent(count)}%`;
  }

  protected formatCurrency(value: number): string {
    return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
