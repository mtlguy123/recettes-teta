import { useEffect, useMemo, useState } from 'react'
import Hand from './Hand'
import Heart from './Heart'
import Transcript from './Transcript'
import Lightbox from './Lightbox'
import { RECIPES, catLabel, cleanCredit, deNom, pageLabel, pageSrc } from '../lib/data'
import { useReveal, useWakeLock } from '../lib/hooks'
import { splitSteps, ROMAN } from '../lib/steps'
import { convertir, enToutesLettres } from '../lib/mesures'

export default function RecipePage({ r }) {
  const [cuisine, setCuisine] = useState(false)
  const [zoom, setZoom] = useState(null) // index de page ouverte en grand
  const [coches, setCoches] = useState(() => new Set())
  const [vue, setVue] = useState(() => localStorage.getItem('teta:vue') || 'etapes')
  useEffect(() => { localStorage.setItem('teta:vue', vue) }, [vue])
  const [mesures, setMesures] = useState(() => localStorage.getItem('teta:mesures') || 'metrique')
  useEffect(() => { localStorage.setItem('teta:mesures', mesures) }, [mesures])
  // version relue (data/steps.json) ; sinon découpage automatique aux fins de phrases
  const steps = useMemo(() => r.steps || splitSteps(r.method).map((s) => {
    const roman = ROMAN.exec(s)
    return roman ? { n: roman[1], text: s.slice(roman[0].length) } : { text: s }
  }), [r])
  // la bascule n'apparaît que si la recette a quelque chose à convertir
  const convertible = useMemo(() => {
    const t = [...r.groups.flatMap((g) => g.items), ...steps.flatMap((s) => [s.text, ...(s.sub || [])])]
    return t.some((x) => convertir(x, 'imperial', r.id) !== x || convertir(x, 'metrique', r.id) !== x)
  }, [r, steps])
  // « gr. cuil. » écrit en toutes lettres, puis mesures converties si on l'a demandé
  const cv = (t) => {
    const lu = enToutesLettres(t)
    return convertible ? convertir(lu, mesures, r.id) : lu
  }
  const ref = useReveal()
  useWakeLock(cuisine)

  useEffect(() => {
    document.title = `${r.title.replace(/\s*\[\?\]/g, "")} — Les recettes de Teta`
    window.scrollTo({ top: 0 })
    setCoches(new Set())
    return () => { document.title = 'Les recettes de Teta' }
  }, [r.id])

  useEffect(() => {
    document.documentElement.classList.toggle('mode-cuisine', cuisine)
    return () => document.documentElement.classList.remove('mode-cuisine')
  }, [cuisine])

  const { prev, next } = useMemo(() => {
    const same = RECIPES.filter((x) => x.category === r.category)
    const i = same.findIndex((x) => x.id === r.id)
    return { prev: same[i - 1], next: same[i + 1] }
  }, [r])

  const credit = cleanCredit(r.credit)
  const unsure = /\[\?\]|\[illisible\]/.test(JSON.stringify([r.groups, r.method, r.title, r.credit]))
  const coche = (k) => setCoches((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n })
  const region = r.region && r.region.page === r.pages[0] ? r.region : null

  return (
    <main className="recette" ref={ref} id="contenu" tabIndex={-1}>
      <nav className="recette-nav">
        <a href="#/" className="retour">← Toutes les recettes</a>
        <div className="recette-actions">
          <Heart id={r.id} withLabel className="heart-btn" />
          <button type="button" className="btn-ligne" aria-pressed={cuisine} onClick={() => setCuisine((c) => !c)}>
            {cuisine ? 'Quitter le mode cuisine' : 'Mode cuisine'}
          </button>
          {cuisine && (
            <button type="button" className="btn-ligne btn-sa-page" onClick={() => setZoom(0)}>Voir sa page</button>
          )}
          <button type="button" className="btn-ligne" onClick={() => window.print()}>Imprimer</button>
        </div>
      </nav>

      <header className="recette-h">
        <a className="recette-cat" href={`#/?cat=${r.category}`}>{catLabel(r.category)}</a>
        {r.titleImg && (
          <Hand
            src={r.titleImg}
            ratio={r.titleRatio}
            label={`${r.title}, de la main de Teta`}
            className="recette-hand write in"
            style={{ viewTransitionName: `t-${r.id}` }}
          />
        )}
        <h1 className="recette-titre"><Transcript text={r.title} /></h1>
        <p className="recette-sous">
          {credit && <span className="recette-de">{`Recette ${deNom(credit)}`}{r.credit.includes('[?]') ? ' (nom à confirmer)' : ''}</span>}
          <span>{r.pages.map(pageLabel).join(' · ').replace(/^c/, 'C')}</span>
        </p>
      </header>

      <div className="recette-corps">
        <article className="fiche">
          {r.fragment && (
            <p className="encadre">
              Cette page commence au milieu d'une recette : son début est sur une autre page,
              qu'il reste à retrouver dans les cahiers.
            </p>
          )}

          {convertible && (
            <div className="mesures-h">
              <span className="mesures-label" id="mesures-label">Mesures</span>
              <div className="bascule" role="group" aria-labelledby="mesures-label">
                <button type="button" aria-pressed={mesures === 'metrique'} onClick={() => setMesures('metrique')}>Métrique</button>
                <button type="button" aria-pressed={mesures === 'imperial'} onClick={() => setMesures('imperial')}>Impérial</button>
              </div>
            </div>
          )}

          {r.groups.map((g, gi) => (
            <section key={gi} className="ingredients">
              <h2>{g.name || 'Ingrédients'}</h2>
              <ul>
                {g.items.map((it, ii) => {
                  const k = `${gi}-${ii}`
                  return (
                    <li key={k}>
                      <label className={coches.has(k) ? 'fait' : ''}>
                        <input type="checkbox" checked={coches.has(k)} onChange={() => coche(k)} />
                        <span><Transcript text={cv(it)} /></span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}

          {r.method.length > 0 ? (
            <section className="methode">
              <div className="methode-h">
                <h2>Ce qu'elle a écrit</h2>
                <div className="bascule" role="group" aria-label="Affichage de la méthode">
                  <button type="button" aria-pressed={vue === 'etapes'} onClick={() => setVue('etapes')}>En étapes</button>
                  <button type="button" aria-pressed={vue === 'texte'} onClick={() => setVue('texte')}>Son texte</button>
                </div>
              </div>
              {vue === 'etapes' ? (
                <>
                  <ol className="etapes">
                    {steps.map((s, i) => {
                      const k = `m-${i}`
                      return (
                        <li key={k}>
                          <label className={coches.has(k) ? 'fait' : ''}>
                            <input type="checkbox" checked={coches.has(k)} onChange={() => coche(k)} />
                            <span className="etape-n" aria-hidden="true">{s.n || i + 1}</span>
                            <span><Transcript text={cv(s.text)} /></span>
                          </label>
                          {s.sub?.length > 0 && (
                            <ul className="sous-etapes">
                              {s.sub.map((t, j) => {
                                const kk = `${k}-${j}`
                                return (
                                  <li key={kk}>
                                    <label className={coches.has(kk) ? 'fait' : ''}>
                                      <input type="checkbox" checked={coches.has(kk)} onChange={() => coche(kk)} />
                                      <span className="puce" aria-hidden="true" />
                                      <span><Transcript text={cv(t)} /></span>
                                    </label>
                                  </li>
                                )
                              })}
                            </ul>
                          )}
                        </li>
                      )
                    })}
                  </ol>
                  {r.steps && (
                    <p className="note-etapes">
                      {r.corrections?.length ? 'Ponctuation et petites fautes corrigées pour la lecture.' : 'Ponctuation ajoutée pour la lecture.'}
                      {' '}Ses mots exacts : <span className="nowrap">« Son texte »</span>.
                    </p>
                  )}
                  {r.corrections?.length > 0 && (
                    <details className="corrections">
                      <summary>Petites corrections ({r.corrections.length})</summary>
                      <ul>
                        {r.corrections.map(([avant, apres], i) => (
                          <li key={i}><s>{avant}</s> <span aria-hidden="true">→</span><span className="sr-only">corrigé en</span> {apres}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                </>
              ) : (
                r.method.map((p, i) => <p key={i}><Transcript text={p} /></p>)
              )}
            </section>
          ) : (
            !r.fragment && (r.groups.length > 0 ? (
              <p className="par-coeur">
                Teta n'a noté que les ingrédients.<br />Le reste, elle le savait par cœur.
              </p>
            ) : (
              <p className="par-coeur">
                Teta n'a écrit que le titre :<br />la page est restée blanche en dessous.
              </p>
            ))
          )}

          {r.notes.length > 0 && (
            <section className="notes">
              <h2>Dans la marge</h2>
              <ul>{r.notes.map((n, i) => <li key={i}><Transcript text={n} /></li>)}</ul>
            </section>
          )}

          {r.translation_fr && (
            <section className="traduction">
              <h2>Traduction de l'arabe</h2>
              <p>{r.translation_fr}</p>
            </section>
          )}

          {(unsure || r.comments) && (
            <details className="verifier">
              <summary>
                À vérifier sur la page {r.confidence === 'low' ? '· lecture difficile' : ''}
              </summary>
              {unsure && (
                <p>
                  Les mots marqués <abbr className="doute">?</abbr> sont des lectures incertaines.
                  Comparez avec la page originale.
                </p>
              )}
              {r.comments && <p className="verifier-note">{r.comments}</p>}
            </details>
          )}
        </article>

        <aside className="cote">
          <figure className="scan reveal">
            <button type="button" className="scan-btn" onClick={() => setZoom(0)} aria-label="Agrandir la page originale">
              <img src={pageSrc(r.pages[0])} alt={`Page originale : ${pageLabel(r.pages[0])}`} />
              {region && (
                <span
                  className="scan-zone"
                  style={{ top: `${region.top * 100}%`, height: `${(region.bottom - region.top) * 100}%` }}
                  aria-hidden="true"
                />
              )}
              <span className="scan-loupe" aria-hidden="true">Agrandir</span>
            </button>
            <figcaption>
              <span className="hand-note">sa page, telle qu'elle l'a écrite</span>
              {r.pages.length > 1 && (
                <span className="scan-plus">
                  {r.pages.slice(1).map((p, i) => (
                    <button key={p} type="button" className="btn-texte" onClick={() => setZoom(i + 1)}>
                      voir aussi la {pageLabel(p).replace(/cahier \d+, /, '')}
                    </button>
                  ))}
                </span>
              )}
            </figcaption>
          </figure>

          {r.photo && (
            <figure className="polaroid reveal">
              <img src={r.photo.src} alt={`Illustration : ${r.dish || r.title}`} loading="lazy" />
              <figcaption>
                <span className="polaroid-note">pour donner une idée, ce n'est pas le sien</span>
                <span className="credit">
                  Photo : {r.photo.author},{' '}
                  <a href={r.photo.page} target="_blank" rel="noreferrer">Wikimedia Commons</a>,{' '}
                  {r.photo.license_url ? <a href={r.photo.license_url} target="_blank" rel="noreferrer">{r.photo.license}</a> : r.photo.license}
                </span>
              </figcaption>
            </figure>
          )}
        </aside>
      </div>

      <nav className="voisins" aria-label="Autres recettes de la même catégorie">
        {prev ? <a href={`#/recette/${prev.id}`} className="voisin"><span>← précédente</span>{prev.title}</a> : <span />}
        {next ? <a href={`#/recette/${next.id}`} className="voisin voisin-next"><span>suivante →</span>{next.title}</a> : <span />}
      </nav>

      {zoom !== null && <Lightbox pages={r.pages} start={zoom} onClose={() => setZoom(null)} />}
    </main>
  )
}
