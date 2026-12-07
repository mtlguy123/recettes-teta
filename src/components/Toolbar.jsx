import { useEffect, useRef } from 'react'
import { CATEGORIES, RECIPES, PEOPLE, SOURCES, cleanCredit, publication } from '../lib/data'

const counts = RECIPES.reduce((a, r) => ((a[r.category] = (a[r.category] || 0) + 1), a), {})
// dans le menu « De qui ? », les noms par ordre alphabétique : on y cherche quelqu'un
const NOMS = [...PEOPLE].sort((a, b) => a[0].localeCompare(b[0], 'fr'))
const PAR_SOURCE = SOURCES.map((s) => [s, RECIPES.filter((r) => publication(cleanCredit(r.credit)) === s).length])

export default function Toolbar({ q, cat, de, fav, favCount, onChange, onRandom, onGlossary }) {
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
        {/* « De qui ? » est une autre façon de chercher (par personne), pas une catégorie :
            il se range à côté de la recherche, avec la même allure de champ */}
        {PEOPLE.length > 0 && (
          <label className={`de-qui ${de ? 'de-qui-actif' : ''}`}>
            <span className="sr-only">Recettes données par</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6" /><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6" /></svg>
            <select value={de} onChange={(e) => onChange({ de: e.target.value })}>
              <option value="">De qui ?</option>
              <optgroup label="Les noms dans la marge">
                {NOMS.map(([n, c]) => <option key={n} value={n}>{n} ({c})</option>)}
              </optgroup>
              {PAR_SOURCE.length > 0 && (
                <optgroup label="Découpées dans">
                  {PAR_SOURCE.map(([n, c]) => <option key={n} value={n}>{n} ({c})</option>)}
                </optgroup>
              )}
            </select>
            <span className="de-qui-fleche" aria-hidden="true">▾</span>
          </label>
        )}
        <div className="toolbar-actions">
          <button type="button" className="sticker" onClick={onRandom}>
            Une recette au hasard
          </button>
          <button type="button" className="btn-texte" onClick={onGlossary}>
            Ses mesures : verre, tasse…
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
        {/* les favoris n'apparaissent qu'avec le premier cœur */}
        {(favCount > 0 || fav) && (
          <button
            type="button"
            className="chip chip-fav"
            aria-pressed={!!fav}
            onClick={() => onChange({ fav: fav ? '' : '1', cat: '' })}
          >
            ♥ Mes favoris <span>{favCount}</span>
          </button>
        )}
      </nav>
    </div>
  )
}
