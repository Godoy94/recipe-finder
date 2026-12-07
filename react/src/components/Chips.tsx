import { areaLabel, categoryLabel } from '../lib/meals'

export function Chips({ category, area }: { category?: string; area?: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {category && (
        <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-800">
          {categoryLabel(category)}
        </span>
      )}
      {area && (
        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
          {areaLabel(area)}
        </span>
      )}
    </div>
  )
}
