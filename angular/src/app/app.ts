import { Component, inject, signal } from '@angular/core';
import { RecipeCard } from './components/recipe-card';
import { RecipeDetail } from './components/recipe-detail';
import { FavoritesStore } from './meals/favorites.store';
import { MealService } from './meals/meal.service';
import {
  MealDetail,
  MealFilters,
  MealSummary,
  areaLabel,
  categoryLabel,
  hasAnyFilter,
  resultsLabel,
} from './meals/meals';

type Tab = 'search' | 'favorites';
type SearchStatus = 'idle' | 'loading' | 'ready' | 'error';
type DetailState =
  | { status: 'closed' }
  | { status: 'loading'; summary: MealSummary }
  | { status: 'ready'; meal: MealDetail }
  | { status: 'error'; summary: MealSummary };

@Component({
  selector: 'app-root',
  imports: [RecipeCard, RecipeDetail],
  templateUrl: './app.html',
})
export class App {
  private readonly meals = inject(MealService);
  protected readonly favoritesStore = inject(FavoritesStore);

  protected readonly tab = signal<Tab>('search');
  protected readonly filters = signal<MealFilters>({ query: '', category: '', area: '' });
  protected readonly categories = signal<string[]>([]);
  protected readonly areas = signal<string[]>([]);
  protected readonly status = signal<SearchStatus>('idle');
  protected readonly results = signal<MealSummary[]>([]);
  protected readonly detail = signal<DetailState>({ status: 'closed' });

  protected readonly hasAnyFilter = hasAnyFilter;
  protected readonly resultsLabel = resultsLabel;
  protected readonly categoryLabel = categoryLabel;
  protected readonly areaLabel = areaLabel;

  constructor() {
    // Se as listas falharem, os selects ficam só com "Todas" e a busca por nome continua funcionando.
    this.meals.listCategories().subscribe({ next: (list) => this.categories.set(list), error: () => this.categories.set([]) });
    this.meals.listAreas().subscribe({ next: (list) => this.areas.set(list), error: () => this.areas.set([]) });
  }

  protected updateFilter(field: keyof MealFilters, event: Event): void {
    const value = (event.target as HTMLInputElement | HTMLSelectElement).value;
    this.filters.update((current) => ({ ...current, [field]: value }));
  }

  protected showTab(tab: Tab): void {
    this.tab.set(tab);
    this.detail.set({ status: 'closed' });
  }

  protected search(event?: Event): void {
    event?.preventDefault();
    if (!hasAnyFilter(this.filters())) return;

    this.status.set('loading');
    this.detail.set({ status: 'closed' });
    this.meals.findMeals(this.filters()).subscribe({
      next: (list) => {
        this.results.set(list);
        this.status.set('ready');
      },
      error: () => this.status.set('error'),
    });
  }

  protected openMeal(summary: MealSummary): void {
    this.detail.set({ status: 'loading', summary });
    this.meals.getMeal(summary.id).subscribe({
      next: (meal) => this.detail.set(meal ? { status: 'ready', meal } : { status: 'error', summary }),
      error: () => this.detail.set({ status: 'error', summary }),
    });
  }

  protected closeDetail(): void {
    this.detail.set({ status: 'closed' });
  }

  protected visibleList(): MealSummary[] {
    return this.tab() === 'search' ? this.results() : this.favoritesStore.favorites();
  }
}
