import { Injectable, signal } from '@angular/core';
import { isFavorite, readFavorites, toggleFavorite, writeFavorites } from './favorites';
import { MealSummary } from './meals';

@Injectable({ providedIn: 'root' })
export class FavoritesStore {
  private readonly state = signal<MealSummary[]>(readFavorites(localStorage));
  readonly favorites = this.state.asReadonly();

  has(id: string): boolean {
    return isFavorite(this.state(), id);
  }

  toggle(meal: MealSummary): void {
    const next = toggleFavorite(this.state(), meal);
    this.state.set(next);
    writeFavorites(localStorage, next);
  }
}
