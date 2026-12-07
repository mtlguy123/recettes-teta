import { useEffect, useState } from 'react'
import Hand from './Hand'
import { RECIPES, PAGE_COUNT, CAHIERS, PEOPLE, byId, pageSrc } from '../lib/data'

// trois pages du cahier, éventail posé à droite
const FAN = [
  { page: 'h1_p05', recipe: 'gateau-a-l-orange' },
  { page: 'h1_p07', recipe: 'barazek' },
  { page: 'h1_p23', recipe: 'fraises-romanoff' },
].filter((f) => byId[f.recipe])

export default function Masthead() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const t = requestAnimationFrame(() => setOn(true))
    return () => cancelAnimationFrame(t)
  }, [])

  const stats = [
    [RECIPES.length, 'recettes'],
    [PAGE_COUNT, 'pages scannées'],
    [CAHIERS, CAHIERS > 1 ? 'cahiers' : 'cahier'],
    [PEOPLE.length, 'noms en marge'],
  ]

  return (
    <header className={`mast ${on ? 'on' : ''}`}>
      <div className="mast-in">
        <div className="mast-text">
          <p className="mast-eyebrow seq" style={{ '--d': '0ms' }}>De la main de</p>
          <div className="mast-sig" aria-label="Recettes de gâteaux — Hend Mouracadé, écrit de sa main">
            <Hand src="cover-recettes.png" ratio={5.401} className="sig-1 write" label="" />
            <Hand src="cover-nom.png" ratio={2.646} className="sig-2 write" label="" />
          </div>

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
          <span className="mast-ar" lang="ar" aria-hidden="true">تيتا</span>

          <p className="mast-note seq" style={{ '--d': '1500ms' }}>
            ses cahiers, page par page, pour toute la famille
          </p>

          <dl className="mast-stats">
            {stats.map(([n, l], i) => (
              <div key={l} className="seq" style={{ '--d': `${900 + i * 90}ms` }}>
                <dt>{l}</dt>
                <dd>{n}</dd>
              </div>
            ))}
          </dl>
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
          <span className="fan-tag">Cahier 1</span>
        </div>
      </div>
    </header>
  )
}
