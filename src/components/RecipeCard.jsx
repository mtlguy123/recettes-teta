import Hand from './Hand'
import Heart from './Heart'
import Transcript from './Transcript'
import { cleanCredit, deNom, tiltOf, pageShort, pageSrc } from '../lib/data'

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
          r.region && r.region.page === r.pages[0] ? (
            // marge en % = part de la largeur ; les pages font 1400 × 1877
            <span className="carte-bandeau">
              <img src={pageSrc(r.pages[0])} alt="" loading="lazy" style={{ marginTop: `${-r.region.top * 134.07}%` }} />
            </span>
          ) : (
            <span className="carte-hand-none">{r.fragment ? 'page sans titre' : '…'}</span>
          )
        )}
      </span>
      <h3 className="carte-titre">
        <a href={`#/recette/${r.id}`} className="carte-lien"><Transcript text={r.title} /></a>
      </h3>
      {/* deux lignes de hauteur fixe : les titres restent alignés d'une fiche à l'autre */}
      <p className="carte-meta">{credit ? <span className="carte-de">{deNom(credit)}</span> : null}</p>
      <p className="carte-flag-ligne">
        <span>{pageShort(r.pages[0])}</span>
        {r.method.length === 0 && !r.fragment ? <span className="carte-flag">{r.groups.length ? 'ingrédients seuls' : 'titre seul'}</span> : null}
      </p>
      <Heart id={r.id} className="carte-heart" />
    </article>
  )
}

/** Version liste : une ligne par recette */
export function RecipeRow({ r }) {
  const credit = cleanCredit(r.credit)
  return (
    <li className="ligne-recette">
      <a href={`#/recette/${r.id}`} className="ligne-lien">
        <span className="ligne-titre"><Transcript text={r.title} /></span>
        {credit && <span className="carte-de">{deNom(credit)}</span>}
      </a>
      <span className="ligne-meta">
        {r.method.length === 0 && !r.fragment && <span className="carte-flag">{r.groups.length ? 'ingrédients seuls' : 'titre seul'}</span>}
        <span>{pageShort(r.pages[0])}</span>
      </span>
      <Heart id={r.id} className="ligne-heart" />
    </li>
  )
}
