import { Component, input } from '@angular/core';

@Component({
  selector: 'app-card',
  templateUrl: 'card.html',
  styleUrl: 'card.css',
})
export class Card {
  icon = input.required<
    'customers' | 'revenue' | 'order' | 'star'
  >();
  value = input.required<string>();
  label = input.required<string>();
  color = input<'blue' | 'green' | 'orange' | 'yellow'>('blue');
}
