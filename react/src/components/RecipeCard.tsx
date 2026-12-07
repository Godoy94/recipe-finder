import type { MealSummary } from '../lib/meals'
import { Chips } from './Chips'
import { FavoriteButton } from './FavoriteButton'

interface Props {
  meal: MealSummary
  favorite: boolean
  onOpen: (meal: MealSummary) => void
  onToggleFavorite: (meal: MealSummary) => void
}

export function RecipeCard({ meal, favorite, onOpen, onToggleFavorite }: Props) {
  return (
    <li data-testid="recipe-card" className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
        {meal.thumbnail && (
          <img src={`${meal.thumbnail}/medium`} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        )}
        <div className="absolute right-3 top-3">
          <FavoriteButton name={meal.name} active={favorite} onToggle={() => onToggleFavorite(meal)} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="font-semibold leading-snug text-stone-900">{meal.name}</h3>
        <Chips category={meal.category} area={meal.area} />
        <button
          type="button"
          onClick={() => onOpen(meal)}
          className="mt-auto rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
        >
          Ver receita<span className="sr-only">: {meal.name}</span>
        </button>
      </div>
    </li>
  )
}
