import {
  API_BASE,
  filterMeals,
  intersectById,
  toDetail,
  toSummary,
  type MealDetail,
  type MealFilters,
  type MealSummary,
  type RawMeal,
} from '../lib/meals'

interface MealsResponse {
  meals: RawMeal[] | null
}

async function request(path: string, params: Record<string, string>): Promise<RawMeal[]> {
  const url = new URL(path, API_BASE)
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)

  const response = await fetch(url)
  if (!response.ok) throw new Error(`TheMealDB respondeu ${response.status}`)
  const data = (await response.json()) as MealsResponse
  return data.meals ?? []
}

export async function searchByName(query: string): Promise<MealSummary[]> {
  return (await request('search.php', { s: query })).map(toSummary)
}

export async function filterByCategory(category: string): Promise<MealSummary[]> {
  const meals = await request('filter.php', { c: category })
  return meals.map((raw) => ({ ...toSummary(raw), category }))
}

export async function filterByArea(area: string): Promise<MealSummary[]> {
  const meals = await request('filter.php', { a: area })
  return meals.map((raw) => ({ ...toSummary(raw), area }))
}

/**
 * Com nome, usa a busca e filtra no cliente. Sem nome, usa o filter.php da API,
 * que só aceita um filtro por vez; com os dois, cruza as duas listas.
 */
export async function findMeals({ query, category, area }: MealFilters): Promise<MealSummary[]> {
  const name = query.trim()
  if (name) return filterMeals(await searchByName(name), category, area)
  if (category && area) {
    const [byCategory, byArea] = await Promise.all([filterByCategory(category), filterByArea(area)])
    return intersectById(byCategory, byArea)
  }
  if (category) return filterByCategory(category)
  if (area) return filterByArea(area)
  return []
}

export async function getMeal(id: string): Promise<MealDetail | null> {
  const [raw] = await request('lookup.php', { i: id })
  return raw ? toDetail(raw) : null
}

export async function listCategories(): Promise<string[]> {
  return (await request('list.php', { c: 'list' })).map((m) => m['strCategory'] ?? '').filter(Boolean)
}

export async function listAreas(): Promise<string[]> {
  return (await request('list.php', { a: 'list' })).map((m) => m['strArea'] ?? '').filter(Boolean)
}
