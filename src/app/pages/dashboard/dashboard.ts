import { Component, computed, inject, signal } from '@angular/core';
import { Button } from '../../components/button/button';
import { Card } from '../../components/card/card';
import { AuthSessionService } from '../../shared/services/auth-session-service';

interface StatCard {
  icon: 'revenue' | 'order' | 'customers' | 'star';
  color: 'blue' | 'green' | 'orange' | 'yellow';
  value: string;
  label: string;
  trend: number;
}

interface TopProduct {
  rank: number;
  name: string;
  sku: string;
  revenue: number;
  sold: number;
}

interface RecentOrder {
  id: string;
  customer: string;
  date: string;
  amount: number;
  status: 'Completed' | 'Processing' | 'Shipped';
}

interface CategorySlice {
  label: string;
  percent: number;
  color: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [Card, Button],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly authSession = inject(AuthSessionService);

  protected readonly stats = signal<StatCard[]>([
    { icon: 'revenue', color: 'blue', value: '$839,420', label: 'Total Revenue', trend: 12.4 },
    { icon: 'order', color: 'green', value: '5,195', label: 'Total Orders', trend: 8.7 },
    { icon: 'star', color: 'orange', value: '1,284', label: 'Active Products', trend: 3.2 },
    { icon: 'customers', color: 'yellow', value: '9,361', label: 'Total Customers', trend: -1.5 },
  ]);

  protected readonly categories = signal<CategorySlice[]>([
    { label: 'Electronics', percent: 38, color: '#6366f1' },
    { label: 'Apparel', percent: 24, color: '#a855f7' },
    { label: 'Home & Garden', percent: 18, color: '#10b981' },
    { label: 'Sports', percent: 12, color: '#c4b5fd' },
    { label: 'Others', percent: 8, color: '#e2e8f0' },
  ]);

  protected readonly topProducts = signal<TopProduct[]>([
    { rank: 1, name: 'Wireless Headphones Pro', sku: 'WHP-001', revenue: 75780, sold: 842 },
    { rank: 2, name: 'Smart Watch Series X', sku: 'SWX-203', revenue: 126200, sold: 631 },
    { rank: 3, name: 'Ergonomic Office Chair', sku: 'EOC-115', revenue: 83000, sold: 415 },
  ]);

  protected readonly recentOrders = signal<RecentOrder[]>([
    { id: 'ORD-8821', customer: 'Sophie Turner', date: 'Mar 22, 2026', amount: 340.0, status: 'Completed' },
    { id: 'ORD-8820', customer: 'Liam Johnson', date: 'Mar 22, 2026', amount: 1240.5, status: 'Processing' },
    { id: 'ORD-8819', customer: 'Emma Davis', date: 'Mar 21, 2026', amount: 89.99, status: 'Completed' },
  ]);

  protected readonly activeTimeFilter = signal('1Y');
  protected readonly timeFilters = ['1W', '1M', '3M', '1Y'];

  protected readonly chartPoints = '30,65 80,60 140,55 200,50 260,52 320,40 380,35 440,38 500,42 540,30 580,25 620,20';
  protected readonly dashboardUserName = computed(() => {
    const name = this.authSession.user().name;
    const firstToken = name.split(/\s+/).filter(Boolean)[0];
    return firstToken || 'there';
  });

  protected donutGradient(): string {
    const slices = this.categories();
    let cumulative = 0;
    const stops = slices.map((s) => {
      const start = cumulative;
      cumulative += s.percent;
      return `${s.color} ${start}% ${cumulative}%`;
    });
    return `conic-gradient(${stops.join(', ')})`;
  }

  protected formatCurrency(value: number): string {
    return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }
}
