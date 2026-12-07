import type { MealSummary } from './meals';

export const FAVORITES_KEY = 'receitas-a-mao:favoritos';

type ReadableStorage = Pick<Storage, 'getItem'>;
type WritableStorage = Pick<Storage, 'setItem'>;

function isMeal(value: unknown): value is MealSummary {
  if (!value || typeof value !== 'object') return false;
  const meal = value as Record<string, unknown>;
  return typeof meal['id'] === 'string' && typeof meal['name'] === 'string';
}

export function readFavorites(storage: ReadableStorage): MealSummary[] {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(FAVORITES_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isMeal) : [];
  } catch {
    return [];
  }
}

export function writeFavorites(storage: WritableStorage, favorites: MealSummary[]): void {
  try {
    storage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch {
    // modo privado ou storage cheio: os favoritos ficam só na memória
  }
}

export function isFavorite(favorites: MealSummary[], id: string): boolean {
  return favorites.some((meal) => meal.id === id);
}

export function toggleFavorite(favorites: MealSummary[], meal: MealSummary): MealSummary[] {
  if (isFavorite(favorites, meal.id)) {
    return favorites.filter((item) => item.id !== meal.id);
  }
  const { id, name, thumbnail, category, area } = meal;
  const saved: MealSummary = { id, name, thumbnail };
  if (category) saved.category = category;
  if (area) saved.area = area;
  return [saved, ...favorites];
}
