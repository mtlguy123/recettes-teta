import { useEffect, useRef } from 'react'
import { GLOSSARY } from '../lib/glossary'

export default function Glossary({ open, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog ref={ref} className="tiroir" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="gl-h">
      <div className="tiroir-in">
        <header>
          <h2 id="gl-h">Les mesures de Teta</h2>
          <button type="button" className="btn-texte" onClick={onClose}>Fermer</button>
        </header>
        <p className="tiroir-intro">
          Elle mesurait avec ce qu'elle avait sous la main. Voici des repères pour aujourd'hui :
          ce sont des approximations, pas ses mesures exactes.
        </p>
        <dl>
          {GLOSSARY.map((g) => (
            <div key={g.mot}>
              <dt>{g.mot}</dt>
              <dd>{g.sens}{g.repere && <strong> {g.repere}</strong>}</dd>
            </div>
          ))}
        </dl>
      </div>
    </dialog>
  )
}
