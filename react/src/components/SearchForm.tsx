import type { FormEvent } from 'react'
import { areaLabel, categoryLabel, hasAnyFilter, type MealFilters } from '../lib/meals'

interface Props {
  filters: MealFilters
  categories: string[]
  areas: string[]
  loading: boolean
  onChange: (filters: MealFilters) => void
  onSubmit: () => void
}

const fieldClass =
  'w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-800 placeholder:text-stone-400 focus:border-orange-400 focus:outline-none focus:ring-4 focus:ring-orange-200'

export function SearchForm({ filters, categories, areas, loading, onChange, onSubmit }: Props) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (hasAnyFilter(filters)) onSubmit()
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] lg:items-end">
      <div className="sm:col-span-2 lg:col-span-1">
        <label htmlFor="busca" className="mb-1 block text-sm font-medium text-stone-700">Nome da receita</label>
        <input
          id="busca"
          type="search"
          autoComplete="off"
          placeholder="Ex.: frango, bolo, lasanha (em inglês)"
          className={fieldClass}
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
        />
      </div>
      <div>
        <label htmlFor="categoria" className="mb-1 block text-sm font-medium text-stone-700">Categoria</label>
        <select id="categoria" className={fieldClass} value={filters.category} onChange={(e) => onChange({ ...filters, category: e.target.value })}>
          <option value="">Todas</option>
          {categories.map((c) => <option key={c} value={c}>{categoryLabel(c)}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="origem" className="mb-1 block text-sm font-medium text-stone-700">Origem</label>
        <select id="origem" className={fieldClass} value={filters.area} onChange={(e) => onChange({ ...filters, area: e.target.value })}>
          <option value="">Todas</option>
          {areas.map((a) => <option key={a} value={a}>{areaLabel(a)}</option>)}
        </select>
      </div>
      <button
        type="submit"
        disabled={!hasAnyFilter(filters) || loading}
        className="rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-orange-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2 lg:col-span-1"
      >
        Buscar
      </button>
    </form>
  )
}
