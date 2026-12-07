import { useEffect, useState } from 'react'
import Hand from './Hand'
import { CAHIERS, byId, pageSrc } from '../lib/data'

const EN_LETTRES = ['', 'son', 'ses deux', 'ses trois', 'ses quatre', 'ses cinq', 'ses six']

// deux pages du cahier posées derrière sa photo
const FAN = [
  { page: 'h1_p05', recipe: 'gateau-a-l-orange' },
  { page: 'h1_p07', recipe: 'barazek' },
].filter((f) => byId[f.recipe])

export default function Masthead() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const t = requestAnimationFrame(() => setOn(true))
    return () => cancelAnimationFrame(t)
  }, [])

  const cahiers = CAHIERS === 1 ? 'son cahier, recopié' : `${EN_LETTRES[CAHIERS] || `ses ${CAHIERS}`} cahiers, recopiés`

  return (
    <header className={`mast ${on ? 'on' : ''}`}>
      <div className="mast-in">
        <div className="mast-text">
          <h1 className="mast-h">
            <span className="line"><span>Les recettes</span></span>
            <span className="line line-teta">
              <span>
                de{' '}
                <em>
                  Teta
                  {/* le trait suit la largeur du mot, quelle que soit la taille d'écran */}
                  <svg className="mast-underline" viewBox="0 0 420 40" preserveAspectRatio="none" aria-hidden="true">
                    <path pathLength="1" d="M4 24 C 90 13 220 11 320 16 C 365 18 398 22 414 28" />
                  </svg>
                </em>
              </span>
            </span>
          </h1>
          {/* la couverture de son cahier, de sa main */}
          <div className="mast-sig" role="img" aria-label="Sur la couverture, de sa main : Recettes de gâteaux, Hend Mouracadé">
            <Hand src="couverture-recettes.png" ratio={4.009} className="sig-1 write" label="" />
            <Hand src="cover-nom.png" ratio={2.646} className="sig-2 write" label="" />
          </div>
          <p className="mast-note seq" style={{ '--d': '1400ms' }}>
            {cahiers[0].toUpperCase() + cahiers.slice(1)} page par page pour la famille qu’elle a tant aimée.
          </p>
        </div>

        <div className="mast-fan" aria-label="Quelques pages des cahiers">
          {FAN.map((f, i) => (
            <a
              key={f.page}
              href={`#/recette/${f.recipe}`}
              className={`fan-page fan-${i}`}
              aria-label={`Ouvrir ${byId[f.recipe].title}`}
            >
              <img src={pageSrc(f.page)} alt="" loading="eager" />
            </a>
          ))}
          <figure className="mast-photo">
            <img src="teta/fourchette.jpg" alt="Teta Hend, hilare, goûte une bouchée qu’on lui tend à la fourchette" />
            <figcaption>Teta Hend</figcaption>
          </figure>
        </div>
      </div>
    </header>
  )
}
