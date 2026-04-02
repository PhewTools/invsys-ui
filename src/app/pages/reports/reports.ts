import { Component, signal } from '@angular/core';
import { Button } from '../../components/button/button';

interface ReportMetric {
  label: string;
  value: string;
  hint: string;
  trend: string;
  trendDirection: 'up' | 'down';
}

interface RegionRevenue {
  region: string;
  value: number;
  color: string;
}

@Component({
  selector: 'app-reports',
  imports: [Button],
  templateUrl: './reports.html',
  styleUrl: './reports.css',
})
export class Reports {
  protected readonly metrics = signal<ReportMetric[]>([
    { label: 'Total Revenue', value: '$15.8M', hint: 'Order Value', trend: '+7.3%', trendDirection: 'up' },
    { label: 'Return Rate', value: '2.4%', hint: 'Return Rate', trend: '-0.8%', trendDirection: 'up' },
    { label: 'Inventory Turnover', value: '8.2x', hint: 'Inventory Turnover', trend: '+1.1x', trendDirection: 'up' },
    { label: 'Gross Margin', value: '38.7%', hint: 'Gross Margin', trend: '-0.5%', trendDirection: 'down' },
    { label: 'Customer LTV', value: '$548', hint: 'Customer LTV', trend: '+$12', trendDirection: 'up' },
    { label: 'Fulfillment Rate', value: '97.1%', hint: 'Fulfillment Rate', trend: '+0.35%', trendDirection: 'up' },
  ]);

  protected readonly regions = signal<RegionRevenue[]>([
    { region: 'North America', value: 42, color: '#5b62ff' },
    { region: 'Europe', value: 28, color: '#8a5bff' },
    { region: 'Asia Pacific', value: 18, color: '#00b8d4' },
    { region: 'Latin America', value: 8, color: '#10b981' },
    { region: 'Middle East', value: 4, color: '#f59e0b' },
  ]);

  protected readonly months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  protected readonly revenueLine =
    '20,132 100,116 180,108 260,126 340,121 420,142 500,138 580,150 660,158 740,166 820,162 900,172';
  protected readonly costLine =
    '20,146 100,132 180,130 260,141 340,137 420,148 500,144 580,151 660,156 740,160 820,157 900,164';
  protected readonly profitLine =
    '20,154 100,140 180,136 260,146 340,143 420,153 500,149 580,157 660,162 740,167 820,163 900,170';

  protected readonly conversionLine =
    '20,146 100,140 180,144 260,136 340,138 420,128 500,132 580,126 660,121 740,117 820,123 900,112';

  protected regionRingGradient(): string {
    const values = this.regions();
    let cursor = 0;
    const stops = values.map((r) => {
      const start = cursor;
      cursor += r.value;
      return `${r.color} ${start}% ${cursor}%`;
    });
    return `conic-gradient(${stops.join(', ')})`;
  }
}
