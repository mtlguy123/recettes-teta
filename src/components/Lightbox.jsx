import { useEffect, useRef, useState } from 'react'
import { pageLabel, pageSrc } from '../lib/data'

/** Page originale en grand : molette ou boutons pour zoomer, glisser pour se déplacer, clic à côté pour fermer. */
export default function Lightbox({ pages, start = 0, onClose }) {
  const [i, setI] = useState(start)
  const [z, setZ] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const drag = useRef(null)
  const moved = useRef(false)
  const closeBtn = useRef(null)

  const zoomBy = (f) => setZ((v) => Math.min(5, Math.max(1, +(v * f).toFixed(2))))
  useEffect(() => { setZ(1); setPos({ x: 0, y: 0 }) }, [i])
  useEffect(() => { if (z === 1) setPos({ x: 0, y: 0 }) }, [z])

  useEffect(() => {
    const before = document.activeElement
    closeBtn.current?.focus()
    document.body.style.overflow = 'hidden'
    const k = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === '+' || e.key === '=') zoomBy(1.4)
      if (e.key === '-') zoomBy(1 / 1.4)
      if (e.key === 'ArrowRight') setI((n) => Math.min(pages.length - 1, n + 1))
      if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1))
    }
    window.addEventListener('keydown', k)
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; before?.focus?.() }
  }, [onClose, pages.length])

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`Page originale, ${pageLabel(pages[i])}`}>
      <div
        className="lightbox-scene"
        onWheel={(e) => zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15)}
        onPointerDown={(e) => {
          moved.current = false
          if (z > 1) { drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }; e.currentTarget.setPointerCapture(e.pointerId) }
        }}
        onPointerMove={(e) => {
          if (!drag.current) return
          moved.current = true
          setPos({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y })
        }}
        onPointerUp={() => { drag.current = null }}
        // un clic sur le fond (pas sur la page, et pas à la fin d'un glisser) ferme
        onClick={(e) => { if (e.target === e.currentTarget && !moved.current) onClose() }}
        onDoubleClick={(e) => { if (e.target !== e.currentTarget) zoomBy(z > 1 ? 0 : 2) }}
      >
        <img
          src={pageSrc(pages[i])}
          alt={`Page originale, ${pageLabel(pages[i])}`}
          draggable="false"
          style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${z})`, cursor: z > 1 ? 'grab' : 'zoom-in' }}
        />
      </div>
      <div className="lightbox-bar" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
        <span className="lightbox-label">{pageLabel(pages[i])}</span>
        {pages.length > 1 && (
          <>
            <button type="button" onClick={() => setI((n) => Math.max(0, n - 1))} disabled={i === 0} aria-label="Page précédente">←</button>
            <button type="button" onClick={() => setI((n) => Math.min(pages.length - 1, n + 1))} disabled={i === pages.length - 1} aria-label="Page suivante">→</button>
          </>
        )}
        <button type="button" onClick={() => zoomBy(1 / 1.4)} aria-label="Dézoomer">−</button>
        <button type="button" onClick={() => zoomBy(1.4)} aria-label="Zoomer">+</button>
        <button type="button" ref={closeBtn} onClick={onClose} className="lightbox-close">Fermer</button>
      </div>
    </div>
  )
}
