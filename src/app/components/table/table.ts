import { Component, computed, input, output, signal } from '@angular/core';

export type ColumnType =
  | 'text'
  | 'number'
  | 'currency'
  | 'avatar'
  | 'contact'
  | 'location'
  | 'actions';

export interface TableColumn {
  key: string;
  header: string;
  type?: ColumnType;
  align?: 'left' | 'center' | 'right';
  /** For 'avatar': data key holding the initials string */
  initialsKey?: string;
  /** For 'avatar': data key holding the background color */
  colorKey?: string;
  /** For 'avatar': data key holding the subtitle text */
  subtitleKey?: string;
  /** For 'avatar': prefix shown before the subtitle value */
  subtitlePrefix?: string;
  /** For 'contact': data key for the secondary line (e.g. phone) */
  secondaryKey?: string;
}

@Component({
  selector: 'app-table',
  templateUrl: './table.html',
  styleUrl: './table.css',
})
export class Table {
  columns = input.required<TableColumn[]>();
  data = input.required<Record<string, unknown>[]>();
  trackBy = input<string>('id');
  searchPlaceholder = input('Search...');
  searchKeys = input<string[]>([]);
  filters = input<string[]>([]);

  actionClick = output<Record<string, unknown>>();

  protected readonly activeFilter = signal<string>('All');
  protected readonly searchQuery = signal('');

  protected readonly filteredData = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const rows = this.data();
    if (!query) return rows;

    const keys = this.searchKeys();
    if (!keys.length) return rows;

    return rows.filter((row) =>
      keys.some((k) => String(row[k] ?? '').toLowerCase().includes(query)),
    );
  });

  protected setFilter(filter: string) {
    this.activeFilter.set(filter);
  }

  protected onSearch(event: Event) {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  protected cellValue(row: Record<string, unknown>, key: string): string {
    return String(row[key] ?? '');
  }

  protected formatCurrency(row: Record<string, unknown>, key: string): string {
    const val = Number(row[key] ?? 0);
    return (
      '$' +
      val.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }

  protected onActionClick(row: Record<string, unknown>) {
    this.actionClick.emit(row);
  }
}
