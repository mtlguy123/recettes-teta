import { cleanCredit, catLabel } from './data'

/** minuscules, sans accents : « Gâteau » et « gateau » se trouvent pareil */
export const norm = (s) =>
  (s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[{}[\]?]/g, '')
    .toLowerCase()

const indexOf = (r) => ({
  title: norm(`${r.title} ${r.dish || ''}`),
  credit: norm(cleanCredit(r.credit)),
  cat: norm(catLabel(r.category)),
  body: norm(
    [
      ...r.groups.flatMap((g) => [g.name, ...g.items]),
      ...r.method,
      ...r.notes,
      r.translation_fr,
    ].join(' '),
  ),
})

const cache = new Map()

/** Toutes les recettes dont chaque mot cherché apparaît quelque part ; titre d'abord. */
export function search(recipes, query) {
  const words = norm(query).split(/\s+/).filter(Boolean)
  if (!words.length) return recipes
  const out = []
  for (const r of recipes) {
    if (!cache.has(r.id)) cache.set(r.id, indexOf(r))
    const ix = cache.get(r.id)
    let score = 0
    let ok = true
    for (const w of words) {
      const s = (ix.title.includes(w) ? 6 : 0) + (ix.credit.includes(w) ? 4 : 0) + (ix.cat.includes(w) ? 2 : 0) + (ix.body.includes(w) ? 1 : 0)
      if (!s) { ok = false; break }
      score += s
    }
    if (ok) out.push([score, r])
  }
  return out.sort((a, b) => b[0] - a[0]).map(([, r]) => r)
}
