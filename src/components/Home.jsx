import { useEffect, useMemo } from 'react'
import Masthead from './Masthead'
import Toolbar from './Toolbar'
import RecipeCard from './RecipeCard'
import { CATEGORIES, RECIPES, PEOPLE, cleanCredit, catLabel } from '../lib/data'
import { search } from '../lib/search'
import { setHomeParams, useFavorites, useReveal, go } from '../lib/hooks'

export default function Home({ params, onGlossary }) {
  const { q = '', cat = '', de = '', fav = '' } = params
  const { favs } = useFavorites()
  const ref = useReveal()

  const list = useMemo(() => {
    let l = search(RECIPES, q)
    if (cat) l = l.filter((r) => r.category === cat)
    if (de) l = l.filter((r) => cleanCredit(r.credit) === de)
    if (fav) l = l.filter((r) => favs.has(r.id))
    return l
  }, [q, cat, de, fav, favs])

  const change = (patch) => setHomeParams({ q, cat, de, fav, ...patch })
  const filtered = q || cat || de || fav

  // dès qu'on cherche ou filtre, remonter la barre en haut pour voir les résultats
  const isFiltered = !!filtered
  useEffect(() => {
    if (!isFiltered) return
    const mast = document.querySelector('.mast')
    if (mast && window.scrollY < mast.offsetHeight - 2) window.scrollTo({ top: mast.offsetHeight, behavior: 'smooth' })
  }, [isFiltered])

  const random = () => {
    const pool = list.length ? list : RECIPES
    go(`/recette/${pool[Math.floor(Math.random() * pool.length)].id}`)
  }

  return (
    <>
      <Masthead />
      <Toolbar q={q} cat={cat} fav={fav} favCount={favs.size} onChange={change} onRandom={random} onGlossary={onGlossary} />

      <main className="home" ref={ref} id="contenu" tabIndex={-1}>
        {!filtered && PEOPLE.length > 0 && (
          <section className="people reveal" aria-labelledby="people-h">
            <h2 id="people-h" className="people-h">
              Les noms dans la marge
              <span className="hand-note">celles et ceux qui lui ont donné une recette</span>
            </h2>
            <ul>
              {PEOPLE.map(([name, n]) => (
                <li key={name}>
                  <button type="button" className="tag-nom" onClick={() => change({ de: name })}>
                    {name} <span>{n}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {filtered ? (
          <section className="results">
            <div className="results-h">
              <h2>
                {list.length} {list.length > 1 ? 'recettes' : 'recette'}
                {cat && <> · {catLabel(cat)}</>}
                {de && <> · de {de}</>}
                {fav && <> · mes favoris</>}
                {q && <> pour « {q} »</>}
              </h2>
              <button type="button" className="btn-texte" onClick={() => setHomeParams({})}>
                Tout effacer
              </button>
            </div>
            {fav && (
              <p className="note-favoris">
                Vos favoris sont gardés dans ce navigateur, sur cet appareil : pas besoin de compte.
                Ils ne suivent pas d'un téléphone à un ordinateur, et partent si on efface les données du navigateur.
              </p>
            )}
            {list.length ? (
              <div className="grille">
                {list.map((r, i) => <RecipeCard key={r.id} r={r} index={i} />)}
              </div>
            ) : (
              <div className="vide">
                <p className="vide-main">
                  {fav ? 'Pas encore de favoris : touchez le cœur d\'une recette.' : 'Rien dans les cahiers pour cette recherche.'}
                </p>
                <p>Essayez un ingrédient (« amandes », « oranges ») ou un nom dans la marge.</p>
              </div>
            )}
          </section>
        ) : (
          CATEGORIES.map((c) => {
            const items = list.filter((r) => r.category === c.id)
            if (!items.length) return null
            return (
              <section key={c.id} className="rayon" aria-labelledby={`h-${c.id}`}>
                <header className="rayon-h reveal">
                  <h2 id={`h-${c.id}`}>
                    <span className="line"><span>{c.label}</span></span>
                  </h2>
                  <span className="rayon-n">{items.length}</span>
                  {c.note && <span className="hand-note">{c.note}</span>}
                </header>
                <div className="grille">
                  {items.map((r, i) => <RecipeCard key={r.id} r={r} index={i} />)}
                </div>
              </section>
            )
          })
        )}
      </main>
    </>
  )
}
