import { useEffect, useRef } from 'react'
import { CATEGORIES, RECIPES } from '../lib/data'

const counts = RECIPES.reduce((a, r) => ((a[r.category] = (a[r.category] || 0) + 1), a), {})

export default function Toolbar({ q, cat, fav, favCount, onChange, onRandom, onGlossary }) {
  const input = useRef(null)
  // « / » pour aller dans la recherche, comme sur bien des sites
  useEffect(() => {
    const k = (e) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); input.current?.focus() }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  return (
    <div className="toolbar">
      <div className="toolbar-in">
        <label className="search">
          <span className="sr-only">Chercher une recette</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          <input
            ref={input}
            type="search"
            value={q}
            placeholder="Chercher : sfouf, oranges, Hilda, amandes…"
            onChange={(e) => onChange({ q: e.target.value })}
          />
          {q && (
            <button type="button" className="search-x" aria-label="Effacer la recherche" onClick={() => onChange({ q: '' })}>
              ×
            </button>
          )}
        </label>
        <div className="toolbar-actions">
          <button type="button" className="sticker" onClick={onRandom}>
            Une recette au hasard
          </button>
          <button type="button" className="btn-texte" onClick={onGlossary}>
            Les mesures de Teta
          </button>
        </div>
      </div>
      <nav className="chips toolbar-in" aria-label="Catégories">
        <button type="button" className="chip chip-hasard" onClick={onRandom}>Au hasard ↻</button>
        <button type="button" className="chip" aria-pressed={!cat && !fav} onClick={() => onChange({ cat: '', fav: '' })}>
          Tout <span>{RECIPES.length}</span>
        </button>
        {CATEGORIES.filter((c) => counts[c.id]).map((c) => (
          <button
            key={c.id}
            type="button"
            className="chip"
            aria-pressed={cat === c.id}
            onClick={() => onChange({ cat: cat === c.id ? '' : c.id, fav: '' })}
          >
            {c.label} <span>{counts[c.id]}</span>
          </button>
        ))}
        <button
          type="button"
          className="chip chip-fav"
          aria-pressed={!!fav}
          onClick={() => onChange({ fav: fav ? '' : '1', cat: '' })}
        >
          ♥ Mes favoris <span>{favCount}</span>
        </button>
      </nav>
    </div>
  )
}
