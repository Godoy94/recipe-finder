interface Props {
  name: string
  active: boolean
  onToggle: () => void
  withText?: boolean
}

export function FavoriteButton({ name, active, onToggle, withText = false }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      aria-label={active ? `Remover ${name} dos favoritos` : `Favoritar ${name}`}
      className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 ${
        active ? 'bg-rose-100 text-rose-700 hover:bg-rose-200' : 'bg-white/90 text-stone-700 hover:bg-orange-50'
      }`}
    >
      <span aria-hidden="true">{active ? '♥' : '♡'}</span>
      {withText && <span>{active ? 'Favorita' : 'Favoritar'}</span>}
    </button>
  )
}
