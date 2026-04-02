import { Component, computed, signal } from '@angular/core';
import { Button } from '../../components/button/button';

type InventoryStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

interface InventoryItem {
  id: number;
  name: string;
  category: string;
  sku: string;
  price: number;
  stock: number;
  supplier: string;
  updatedAt: string;
  status: InventoryStatus;
}

@Component({
  selector: 'app-inventory',
  imports: [Button],
  templateUrl: './inventory.html',
  styleUrl: './inventory.css',
})
export class Inventory {
  protected readonly products = signal<InventoryItem[]>([
    { id: 1, name: 'Wireless Headphones Pro', category: 'Electronics', sku: 'WHP-001', price: 89.99, stock: 124, supplier: 'TechWave Inc.', updatedAt: 'Mar 22', status: 'In Stock' },
    { id: 2, name: 'Smart Watch Series X', category: 'Electronics', sku: 'SWX-203', price: 199.99, stock: 58, supplier: 'TechWave Inc.', updatedAt: 'Mar 21', status: 'In Stock' },
    { id: 3, name: 'Ergonomic Office Chair', category: 'Furniture', sku: 'EOC-115', price: 149.99, stock: 32, supplier: 'ComfortPlus', updatedAt: 'Mar 20', status: 'Low Stock' },
    { id: 4, name: 'Running Shoes Elite', category: 'Sports', sku: 'RSE-440', price: 119.99, stock: 210, supplier: 'SportsFlex', updatedAt: 'Mar 22', status: 'In Stock' },
    { id: 5, name: '4K Gaming Monitor', category: 'Electronics', sku: 'GMS-830', price: 499.0, stock: 17, supplier: 'PixelEdge', updatedAt: 'Mar 19', status: 'Low Stock' },
    { id: 6, name: 'Coffee Maker Deluxe', category: 'Home & Garden', sku: 'CMD-221', price: 74.99, stock: 0, supplier: 'BrewMaster', updatedAt: 'Mar 18', status: 'Out of Stock' },
    { id: 7, name: 'Yoga Mat Premium', category: 'Sports', sku: 'YMP-305', price: 34.99, stock: 445, supplier: 'ZenLife', updatedAt: 'Mar 22', status: 'In Stock' },
    { id: 8, name: 'Bluetooth Speaker X', category: 'Electronics', sku: 'BSX-780', price: 59.99, stock: 88, supplier: 'SoundWave', updatedAt: 'Mar 21', status: 'In Stock' },
    { id: 9, name: 'Desk Lamp LED Pro', category: 'Home & Garden', sku: 'DLP-099', price: 44.99, stock: 7, supplier: 'BrightLife', updatedAt: 'Mar 20', status: 'Low Stock' },
    { id: 10, name: 'Winter Jacket Slim', category: 'Apparel', sku: 'WJS-512', price: 149.99, stock: 63, supplier: 'StyleCraft', updatedAt: 'Mar 17', status: 'In Stock' },
    { id: 11, name: 'Protein Powder Blend', category: 'Health', sku: 'PPB-311', price: 49.99, stock: 0, supplier: 'NutriCore', updatedAt: 'Mar 15', status: 'Out of Stock' },
    { id: 12, name: 'Mechanical Keyboard Z', category: 'Electronics', sku: 'MKZ-660', price: 129.99, stock: 204, supplier: 'TechWave Inc.', updatedAt: 'Mar 16', status: 'In Stock' },
  ]);

  protected readonly searchTerm = signal('');
  protected readonly selectedCategory = signal('All Categories');
  protected readonly selectedStatus = signal<'All' | InventoryStatus>('All');

  protected readonly totalProducts = computed(() => this.products().length);
  protected readonly inStockCount = computed(() => this.products().filter((p) => p.status === 'In Stock').length);
  protected readonly lowStockCount = computed(() => this.products().filter((p) => p.status === 'Low Stock').length);
  protected readonly outOfStockCount = computed(() => this.products().filter((p) => p.status === 'Out of Stock').length);
  protected readonly maxStock = computed(() => Math.max(...this.products().map((p) => p.stock), 1));

  protected readonly categories = computed(() => {
    const values = Array.from(new Set(this.products().map((p) => p.category)));
    return ['All Categories', ...values];
  });

  protected readonly filteredProducts = computed(() =>
    this.products().filter((product) => {
      const query = this.searchTerm().trim().toLowerCase();
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        product.supplier.toLowerCase().includes(query);

      const matchesCategory =
        this.selectedCategory() === 'All Categories' || product.category === this.selectedCategory();
      const matchesStatus = this.selectedStatus() === 'All' || product.status === this.selectedStatus();

      return matchesQuery && matchesCategory && matchesStatus;
    }),
  );

  protected onSearch(event: Event) {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected setCategory(category: string) {
    this.selectedCategory.set(category);
  }

  protected setStatus(status: 'All' | InventoryStatus) {
    this.selectedStatus.set(status);
  }

  protected stockBarWidth(stock: number): string {
    const percent = Math.min((stock / this.maxStock()) * 100, 100);
    return `${percent}%`;
  }

  protected formatPrice(value: number): string {
    return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
