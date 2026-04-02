import { Component, computed, signal } from '@angular/core';
import { Button } from '../../components/button/button';

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
}

@Component({
  selector: 'app-customers',
  imports: [Button],
  templateUrl: './customers.html',
  styleUrl: './customers.css',
})
export class Customers {
  protected readonly customers = signal<Customer[]>([
    { id: 'cst_001', name: 'Sophie Turner', phone: '+1 (555) 210-4823', email: 's.turner@email.com' },
    { id: 'cst_002', name: 'Liam Johnson', phone: '+1 (555) 348-7621', email: 'l.johnson@email.com' },
    { id: 'cst_003', name: 'Emma Davis', phone: '+44 20 7946 0858', email: 'e.davis@email.com' },
    { id: 'cst_004', name: 'Noah Williams', phone: '+1 (555) 183-5510', email: 'n.williams@email.com' },
    { id: 'cst_005', name: 'Olivia Brown', phone: '+1 (555) 721-9087', email: 'o.brown@email.com' },
    { id: 'cst_006', name: 'James Wilson', phone: '+61 2 9876 5432', email: 'j.wilson@email.com' },
    { id: 'cst_007', name: 'Ava Martinez', phone: '+34 91 542 3890', email: 'a.martinez@email.com' },
    { id: 'cst_008', name: 'William Taylor', phone: '+1 (555) 914-2256', email: 'w.taylor@email.com' },
    { id: 'cst_009', name: 'Isabella Anderson', phone: '+1 (555) 603-8814', email: 'i.anderson@email.com' },
    { id: 'cst_010', name: 'Benjamin Thomas', phone: '+1 (555) 240-7781', email: 'b.thomas@email.com' },
  ]);

  protected readonly searchTerm = signal('');
  protected readonly activeTier = signal<'All' | 'Platinum' | 'Gold' | 'Silver' | 'Bronze'>('All');

  protected readonly totalCustomers = computed(() => this.customers().length);
  protected readonly totalRevenue = computed(() => '$39,986');
  protected readonly avgOrderValue = computed(() => '$207.18');
  protected readonly premiumCustomers = computed(() => 2);

  protected readonly filteredCustomers = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    return this.customers().filter((customer) => {
      if (!query) {
        return true;
      }
      return (
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        customer.phone.toLowerCase().includes(query) ||
        customer.id.toLowerCase().includes(query)
      );
    });
  });

  protected onSearch(event: Event) {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected setTier(tier: 'All' | 'Platinum' | 'Gold' | 'Silver' | 'Bronze') {
    this.activeTier.set(tier);
  }

  protected initials(name: string): string {
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return 'CU';
  }
}
