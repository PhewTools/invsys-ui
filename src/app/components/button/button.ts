import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-button',
  templateUrl: './button.html',
  styleUrl: './button.css',
})
export class Button {
  label = input.required<string>();
  icon = input<'none' | 'plus' | 'save' | 'download'>('none');
  type = input<'button' | 'submit' | 'reset'>('button');
  size = input<'sm' | 'md'>('md');
  disabled = input(false);

  pressed = output<void>();
}
