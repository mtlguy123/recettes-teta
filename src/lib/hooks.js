import { useEffect, useRef, useState, useCallback } from 'react'
import { flushSync } from 'react-dom'

/* ── Routage par le hash (#/recette/sfouf) : marche tel quel sur GitHub Pages ── */
const parse = () => {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  const [path, qs = ''] = raw.split('?')
  return { path, params: Object.fromEntries(new URLSearchParams(qs)) }
}

export function useRoute() {
  const [route, setRoute] = useState(parse)
  const current = useRef(route.path)
  useEffect(() => {
    const on = () => {
      const next = parse()
      const pageChanges = next.path !== current.current
      current.current = next.path
      const apply = () => flushSync(() => setRoute(next))
      // transition de vue entre la fiche et la recette (pas à chaque lettre tapée dans la recherche)
      if (pageChanges && !document.hidden && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const t = document.startViewTransition(apply)
        t.ready.catch(() => {}) // transition abandonnée (onglet caché…) : la page change quand même
        t.finished.catch(() => {})
      } else apply()
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export const go = (path) => { window.location.hash = path }

/** Met à jour les paramètres de l'accueil sans créer d'entrée d'historique à chaque lettre. */
export function setHomeParams(params) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString()
  const url = `#/${qs ? `?${qs}` : ''}`
  history.replaceState(null, '', url)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

/* ── Apparition au défilement : ajoute .in quand l'élément entre à l'écran ── */
export function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
      }),
      { rootMargin: '0px 0px -8% 0px' },
    )
    el.querySelectorAll('.reveal').forEach((n) => io.observe(n))
    if (el.classList.contains('reveal')) io.observe(el)
    return () => io.disconnect()
  })
  return ref
}

/* ── Favoris, gardés dans le navigateur ── */
const KEY = 'teta:favoris'
const read = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')) } catch { return new Set() } }
const listeners = new Set()
let favs = read()

export function useFavorites() {
  const [, force] = useState(0)
  useEffect(() => {
    const l = () => force((n) => n + 1)
    listeners.add(l)
    return () => listeners.delete(l)
  }, [])
  const toggle = useCallback((id) => {
    favs = new Set(favs)
    favs.has(id) ? favs.delete(id) : favs.add(id)
    localStorage.setItem(KEY, JSON.stringify([...favs]))
    listeners.forEach((l) => l())
  }, [])
  return { favs, toggle }
}

/* ── Garder l'écran allumé en mode cuisine ── */
export function useWakeLock(on) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return
    let lock
    const get = () => navigator.wakeLock.request('screen').then((l) => { lock = l }).catch(() => {})
    get()
    const vis = () => document.visibilityState === 'visible' && get()
    document.addEventListener('visibilitychange', vis)
    return () => { document.removeEventListener('visibilitychange', vis); lock?.release() }
  }, [on])
}
