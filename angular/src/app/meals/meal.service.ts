import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map, of } from 'rxjs';
import {
  API_BASE,
  MealDetail,
  MealFilters,
  MealSummary,
  RawMeal,
  filterMeals,
  intersectById,
  toDetail,
  toSummary,
} from './meals';

interface MealsResponse {
  meals: RawMeal[] | null;
}

@Injectable({ providedIn: 'root' })
export class MealService {
  private readonly http = inject(HttpClient);

  private request(path: string, params: Record<string, string>): Observable<RawMeal[]> {
    return this.http
      .get<MealsResponse>(API_BASE + path, { params: new HttpParams({ fromObject: params }) })
      .pipe(map((response) => response.meals ?? []));
  }

  searchByName(query: string): Observable<MealSummary[]> {
    return this.request('search.php', { s: query }).pipe(map((meals) => meals.map(toSummary)));
  }

  filterByCategory(category: string): Observable<MealSummary[]> {
    return this.request('filter.php', { c: category }).pipe(
      map((meals) => meals.map((raw) => ({ ...toSummary(raw), category }))),
    );
  }

  filterByArea(area: string): Observable<MealSummary[]> {
    return this.request('filter.php', { a: area }).pipe(
      map((meals) => meals.map((raw) => ({ ...toSummary(raw), area }))),
    );
  }

  /**
   * Com nome, usa a busca e filtra no cliente. Sem nome, usa o filter.php da API,
   * que só aceita um filtro por vez; com os dois, cruza as duas listas.
   */
  findMeals({ query, category, area }: MealFilters): Observable<MealSummary[]> {
    const name = query.trim();
    if (name) {
      return this.searchByName(name).pipe(map((meals) => filterMeals(meals, category, area)));
    }
    if (category && area) {
      return forkJoin([this.filterByCategory(category), this.filterByArea(area)]).pipe(
        map(([byCategory, byArea]) => intersectById(byCategory, byArea)),
      );
    }
    if (category) return this.filterByCategory(category);
    if (area) return this.filterByArea(area);
    return of([]);
  }

  getMeal(id: string): Observable<MealDetail | null> {
    return this.request('lookup.php', { i: id }).pipe(map(([raw]) => (raw ? toDetail(raw) : null)));
  }

  listCategories(): Observable<string[]> {
    return this.request('list.php', { c: 'list' }).pipe(
      map((meals) => meals.map((m) => m['strCategory'] ?? '').filter(Boolean)),
    );
  }

  listAreas(): Observable<string[]> {
    return this.request('list.php', { a: 'list' }).pipe(
      map((meals) => meals.map((m) => m['strArea'] ?? '').filter(Boolean)),
    );
  }
}
