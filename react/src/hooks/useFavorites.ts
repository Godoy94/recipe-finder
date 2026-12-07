import { useCallback, useState } from 'react'
import { isFavorite, readFavorites, toggleFavorite, writeFavorites } from '../lib/favorites'
import type { MealSummary } from '../lib/meals'

export function useFavorites() {
  const [favorites, setFavorites] = useState<MealSummary[]>(() => readFavorites(localStorage))

  const toggle = useCallback((meal: MealSummary) => {
    setFavorites((current) => {
      const next = toggleFavorite(current, meal)
      writeFavorites(localStorage, next)
      return next
    })
  }, [])

  const has = useCallback((id: string) => isFavorite(favorites, id), [favorites])

  return { favorites, toggle, has }
}
