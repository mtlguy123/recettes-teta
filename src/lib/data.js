import raw from '../data/recipes.json'

// titre affiché avec une majuscule ; l'orthographe reste la sienne
const recipes = raw.map((r) => ({ ...r, title: r.title.charAt(0).toUpperCase() + r.title.slice(1) }))

export const CATEGORIES = [
  { id: 'libanais', label: 'Douceurs libanaises', note: 'le goût de la maison' },
  { id: 'gateaux', label: 'Gâteaux', note: 'pour les dimanches' },
  { id: 'biscuits-petits-fours', label: 'Biscuits & petits fours', note: 'avec le café' },
  { id: 'cremes-desserts', label: 'Crèmes & desserts', note: 'à la cuillère' },
  { id: 'tartes', label: 'Tartes', note: '' },
  { id: 'pates-de-base', label: 'Pâtes & crèmes de base', note: 'les fondations' },
  { id: 'sales', label: 'Plats salés', note: 'pas que du sucre' },
  { id: 'boissons', label: 'Boissons', note: '' },
]

export const catLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id

export const RECIPES = recipes
export const byId = Object.fromEntries(recipes.map((r) => [r.id, r]))

/** Nom de la personne qui a donné la recette, sans le [?] de transcription. */
export const cleanCredit = (c) => (c ? c.replace(/\s*\[\?\]\s*/g, '').trim() : null)

/** Journaux et magazines d'où viennent certaines recettes (pas des personnes) */
const PUBLICATIONS = { elle: 'Elle', 'marie claire': 'Marie Claire', 'le jour': 'Le Jour' }
export const publication = (name) => PUBLICATIONS[(name || '').toLowerCase()] || null

/** « de Hilda », « d'Assia », « d'après Elle » */
export const deNom = (name) => {
  if (!name) return ''
  if (publication(name)) return `d'après ${publication(name)}`
  return /^[aeiouyhàâéèêîôûAEIOUYHÉÈ]/.test(name) ? `d'${name}` : `de ${name}`
}

export const SOURCES = [...new Set(recipes.map((r) => publication(cleanCredit(r.credit))).filter(Boolean))]

export const PEOPLE = Object.entries(
  recipes.reduce((acc, r) => {
    const n = cleanCredit(r.credit)
    if (n && !publication(n)) acc[n] = (acc[n] || 0) + 1
    return acc
  }, {}),
).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fr'))

export const PAGE_COUNT = new Set(recipes.flatMap((r) => r.pages)).size
export const CAHIERS = new Set(recipes.map((r) => r.cahier)).size

/** « h1_p05 » → « cahier 1, page 5 » */
export const pageLabel = (p) => {
  const m = /h(\d+)_p(\d+)/.exec(p)
  return m ? `cahier ${m[1]}, page ${Number(m[2])}` : p
}
/** « cahier 1 · p. 7 », pour les fiches */
export const pageShort = (p) => {
  const m = /h(\d+)_p(\d+)/.exec(p)
  return m ? `cahier ${m[1]} · p. ${Number(m[2])}` : p
}
export const pageSrc = (p) => `pages/${p}.jpg`

/** Petite inclinaison stable par recette, pour l'effet « fiches posées sur la table ». */
export const tiltOf = (id) => {
  let h = 0
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0
  return ((Math.abs(h) % 9) - 4) * 0.22
}
