import { Component, input, output } from '@angular/core';
import { MealSummary } from '../meals/meals';
import { Chips } from './chips';
import { FavoriteButton } from './favorite-button';

@Component({
  selector: 'li[appRecipeCard]',
  imports: [Chips, FavoriteButton],
  host: {
    'data-testid': 'recipe-card',
    class: 'group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200 transition hover:-translate-y-0.5 hover:shadow-md',
  },
  template: `
    <div class="relative aspect-[4/3] overflow-hidden bg-stone-100">
      @if (meal().thumbnail) {
        <img [src]="meal().thumbnail + '/medium'" alt="" loading="lazy" class="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
      }
      <div class="absolute right-3 top-3">
        <app-favorite-button [name]="meal().name" [active]="favorite()" (toggled)="toggleFavorite.emit(meal())" />
      </div>
    </div>
    <div class="flex flex-1 flex-col gap-3 p-4">
      <h3 class="font-semibold leading-snug text-stone-900">{{ meal().name }}</h3>
      <app-chips [category]="meal().category" [area]="meal().area" />
      <button
        type="button"
        (click)="open.emit(meal())"
        class="mt-auto rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
      >
        Ver receita<span class="sr-only">: {{ meal().name }}</span>
      </button>
    </div>
  `,
})
export class RecipeCard {
  readonly meal = input.required<MealSummary>();
  readonly favorite = input(false);
  readonly open = output<MealSummary>();
  readonly toggleFavorite = output<MealSummary>();
}
