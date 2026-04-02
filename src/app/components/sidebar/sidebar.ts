import { Component, input, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
  host: { '[class.collapsed]': 'collapsed()' },
})
export class Sidebar {
  collapsed = input(false);
  userName = input('James Admin');
  userEmail = input('admin@stockpulse.io');
  userInitials = input('JA');

  protected readonly navItems = signal<NavItem[]>([
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Inventory', icon: 'inventory', route: '/inventory' },
    { label: 'Sales', icon: 'sales', route: '/sales' },
    { label: 'Reports', icon: 'reports', route: '/reports' },
    { label: 'Customers', icon: 'customers', route: '/customers' },
    { label: 'Settings', icon: 'settings', route: '/settings' },
  ]);

}
