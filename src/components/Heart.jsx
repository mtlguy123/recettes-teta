import { useFavorites } from '../lib/hooks'

export default function Heart({ id, className = '', withLabel = false }) {
  const { favs, toggle } = useFavorites()
  const on = favs.has(id)
  return (
    <button
      type="button"
      className={`heart ${on ? 'on' : ''} ${className}`}
      aria-pressed={on}
      aria-label={on ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      title="Gardé dans ce navigateur, sur cet appareil"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(id) }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" />
      </svg>
      {withLabel && <span>{on ? 'Dans mes favoris' : 'Favori'}</span>}
    </button>
  )
}
