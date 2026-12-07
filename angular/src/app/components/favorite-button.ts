import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-favorite-button',
  template: `
    <button
      type="button"
      (click)="toggled.emit()"
      [attr.aria-pressed]="active()"
      [attr.aria-label]="active() ? 'Remover ' + name() + ' dos favoritos' : 'Favoritar ' + name()"
      class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
      [class]="active() ? 'bg-rose-100 text-rose-700 hover:bg-rose-200' : 'bg-white/90 text-stone-700 hover:bg-orange-50'"
    >
      <span aria-hidden="true">{{ active() ? '♥' : '♡' }}</span>
      @if (withText()) {
        <span>{{ active() ? 'Favorita' : 'Favoritar' }}</span>
      }
    </button>
  `,
})
export class FavoriteButton {
  readonly name = input.required<string>();
  readonly active = input(false);
  readonly withText = input(false);
  readonly toggled = output<void>();
}
