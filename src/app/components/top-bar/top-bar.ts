import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-top-bar',
  templateUrl: './top-bar.html',
  styleUrl: './top-bar.css',
})
export class TopBar {
  userName = input('James Admin');
  userInitials = input('JA');
  searchPlaceholder = input('Search products, orders, customers...');

  menuToggle = output<void>();
  logout = output<void>();
}
