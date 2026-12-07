export const API_BASE = 'https://www.themealdb.com/api/json/v1/1/';

/** Formato cru que a TheMealDB devolve: tudo string ou null. */
export type RawMeal = Record<string, string | null | undefined>;

export interface MealSummary {
  id: string;
  name: string;
  thumbnail: string;
  category?: string;
  area?: string;
}

export interface Ingredient {
  name: string;
  measure: string;
}

export interface MealDetail {
  id: string;
  name: string;
  thumbnail: string;
  category: string;
  area: string;
  instructions: string[];
  ingredients: Ingredient[];
  tags: string[];
  youtube: string | null;
  source: string | null;
}

export interface MealFilters {
  query: string;
  category: string;
  area: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  Beef: 'Carne bovina',
  Breakfast: 'Café da manhã',
  Chicken: 'Frango',
  Dessert: 'Sobremesa',
  Goat: 'Cabrito',
  Lamb: 'Cordeiro',
  Miscellaneous: 'Diversos',
  Pasta: 'Massas',
  Pork: 'Porco',
  Seafood: 'Frutos do mar',
  Side: 'Acompanhamento',
  Starter: 'Entrada',
  Vegan: 'Vegana',
  Vegetarian: 'Vegetariana',
};

const AREA_LABELS: Record<string, string> = {
  American: 'Americana',
  British: 'Britânica',
  Canadian: 'Canadense',
  Chinese: 'Chinesa',
  Croatian: 'Croata',
  Dutch: 'Holandesa',
  Egyptian: 'Egípcia',
  Filipino: 'Filipina',
  French: 'Francesa',
  Greek: 'Grega',
  Indian: 'Indiana',
  Irish: 'Irlandesa',
  Italian: 'Italiana',
  Jamaican: 'Jamaicana',
  Japanese: 'Japonesa',
  Kenyan: 'Queniana',
  Malaysian: 'Malaia',
  Mexican: 'Mexicana',
  Moroccan: 'Marroquina',
  Polish: 'Polonesa',
  Portuguese: 'Portuguesa',
  Russian: 'Russa',
  Spanish: 'Espanhola',
  Thai: 'Tailandesa',
  Tunisian: 'Tunisiana',
  Turkish: 'Turca',
  Ukrainian: 'Ucraniana',
  Unknown: 'Desconhecida',
  Vietnamese: 'Vietnamita',
};

export function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? category;
}

export function areaLabel(area: string): string {
  return AREA_LABELS[area] ?? area;
}

function clean(value: string | null | undefined): string {
  return (value ?? '').trim();
}

export function toSummary(raw: RawMeal): MealSummary {
  const summary: MealSummary = {
    id: clean(raw['idMeal']),
    name: clean(raw['strMeal']),
    thumbnail: clean(raw['strMealThumb']),
  };
  const category = clean(raw['strCategory']);
  const area = clean(raw['strArea']);
  if (category) summary.category = category;
  if (area) summary.area = area;
  return summary;
}

/** A API manda strIngredient1..20 e strMeasure1..20, muitos vazios. */
export function extractIngredients(raw: RawMeal): Ingredient[] {
  const list: Ingredient[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = clean(raw[`strIngredient${i}`]);
    if (!name) continue;
    list.push({ name, measure: clean(raw[`strMeasure${i}`]) });
  }
  return list;
}

/** Quebra o texto em passos, ignorando linhas vazias e marcadores tipo "STEP 1". */
export function splitInstructions(text: string | null | undefined): string[] {
  return clean(text)
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !/^(step\s*)?\d+[.)]?$/i.test(line));
}

export function toDetail(raw: RawMeal): MealDetail {
  const tags = clean(raw['strTags'])
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
  return {
    id: clean(raw['idMeal']),
    name: clean(raw['strMeal']),
    thumbnail: clean(raw['strMealThumb']),
    category: clean(raw['strCategory']),
    area: clean(raw['strArea']),
    instructions: splitInstructions(raw['strInstructions']),
    ingredients: extractIngredients(raw),
    tags,
    youtube: clean(raw['strYoutube']) || null,
    source: clean(raw['strSource']) || null,
  };
}

/** Filtra no cliente os resultados da busca por nome (eles já trazem categoria e origem). */
export function filterMeals(meals: MealSummary[], category: string, area: string): MealSummary[] {
  return meals.filter(
    (meal) => (!category || meal.category === category) && (!area || meal.area === area),
  );
}

/** Mantém só as receitas que aparecem nas duas listas, juntando os dados de cada uma. */
export function intersectById(a: MealSummary[], b: MealSummary[]): MealSummary[] {
  const byId = new Map(b.map((meal) => [meal.id, meal]));
  return a
    .filter((meal) => byId.has(meal.id))
    .map((meal) => ({ ...byId.get(meal.id), ...meal }));
}

export function hasAnyFilter(filters: MealFilters): boolean {
  return Boolean(filters.query.trim() || filters.category || filters.area);
}

export function resultsLabel(count: number): string {
  if (count === 0) return 'Nenhuma receita encontrada';
  return count === 1 ? '1 receita encontrada' : `${count} receitas encontradas`;
}
