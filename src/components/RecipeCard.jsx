import Hand from './Hand'
import Heart from './Heart'
import { cleanCredit, tiltOf, pageLabel } from '../lib/data'

// Le lien couvre toute la fiche (::after) ; le cœur est un bouton à côté, pas dedans.
export default function RecipeCard({ r, index = 0 }) {
  const credit = cleanCredit(r.credit)
  return (
    <article className="carte reveal" style={{ '--tilt': `${tiltOf(r.id)}deg`, '--i': index % 6 }}>
      {r.photo && (
        <span className="carte-photo" aria-hidden="true">
          <img src={r.photo.src} alt="" loading="lazy" />
        </span>
      )}
      <span className="carte-hand-wrap" aria-hidden="true">
        {r.titleImg ? (
          <Hand
            src={r.titleImg}
            ratio={r.titleRatio}
            label=""
            className="carte-hand write"
            style={{ viewTransitionName: `t-${r.id}` }}
          />
        ) : (
          <span className="carte-hand-none">{r.fragment ? 'page sans titre' : '…'}</span>
        )}
      </span>
      <h3 className="carte-titre">
        <a href={`#/recette/${r.id}`} className="carte-lien">{r.title}</a>
      </h3>
      <p className="carte-meta">
        {credit ? <span className="carte-de">de {credit}</span> : null}
        <span>{pageLabel(r.pages[0]).replace('cahier ', 'c.').replace(', page ', ' · p.')}</span>
        {r.method.length === 0 && !r.fragment ? <span className="carte-flag">ingrédients seuls</span> : null}
      </p>
      <Heart id={r.id} className="carte-heart" />
    </article>
  )
}
