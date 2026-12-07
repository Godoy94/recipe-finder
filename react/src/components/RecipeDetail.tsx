import { useEffect, useRef } from 'react'
import type { MealDetail } from '../lib/meals'
import { Chips } from './Chips'
import { FavoriteButton } from './FavoriteButton'

interface Props {
  meal: MealDetail
  favorite: boolean
  onToggleFavorite: () => void
  onBack: () => void
}

export function RecipeDetail({ meal, favorite, onToggleFavorite, onBack }: Props) {
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    titleRef.current?.focus()
  }, [meal.id])

  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200" aria-labelledby="titulo-receita">
      <div className="grid md:grid-cols-[2fr_3fr]">
        <img src={meal.thumbnail} alt={`Foto do prato ${meal.name}`} className="h-64 w-full object-cover md:h-full" />
        <div className="flex flex-col gap-4 p-6">
          <button type="button" onClick={onBack} className="self-start rounded-lg px-2 py-1 text-sm font-semibold text-orange-700 hover:bg-orange-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300">
            ← Voltar para a lista
          </button>
          <h2 id="titulo-receita" ref={titleRef} tabIndex={-1} className="text-3xl font-bold text-stone-900 focus:outline-none">{meal.name}</h2>
          <Chips category={meal.category} area={meal.area} />
          {meal.tags.length > 0 && (
            <p className="text-sm text-stone-500">Tags: {meal.tags.join(', ')}</p>
          )}
          <div className="flex flex-wrap gap-2">
            <FavoriteButton name={meal.name} active={favorite} onToggle={onToggleFavorite} withText />
            {meal.youtube && (
              <a href={meal.youtube} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300">
                ▶ Ver vídeo
              </a>
            )}
            {meal.source && (
              <a href={meal.source} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-full bg-stone-100 px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-300">
                Fonte original
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="grid gap-8 border-t border-stone-100 p-6 md:grid-cols-[2fr_3fr]">
        <section aria-labelledby="titulo-ingredientes">
          <h3 id="titulo-ingredientes" className="mb-3 text-lg font-semibold text-stone-900">Ingredientes ({meal.ingredients.length})</h3>
          <ul className="divide-y divide-stone-100" data-testid="ingredients">
            {meal.ingredients.map((item, index) => (
              <li key={`${item.name}-${index}`} className="flex justify-between gap-4 py-2 text-sm">
                <span className="font-medium text-stone-800">{item.name}</span>
                <span className="text-right text-stone-500">{item.measure}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="titulo-preparo">
          <h3 id="titulo-preparo" className="mb-3 text-lg font-semibold text-stone-900">Modo de preparo</h3>
          <ol className="flex flex-col gap-3" data-testid="steps">
            {meal.instructions.map((step, index) => (
              <li key={index} className="flex gap-3 text-sm leading-relaxed text-stone-700">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700" aria-hidden="true">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  )
}
