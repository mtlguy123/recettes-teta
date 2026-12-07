/**
 * Découpe son texte en étapes, aux fins de phrases seulement.
 * Les mots ne changent pas : chaque étape est un morceau exact de ce qu'elle a écrit.
 * On ne coupe pas après une abréviation (« B.P. », « cuil. », « gr. »…).
 */
const ABBR = new Set(['b.p', 'bp', 'cuil', 'cuill', 'c', 's', 'gr', 'grs', 'dcl', 'dl', 'cl', 'kg', 'env', 'qq', 'p', 'pet', 'gde', 'mme', 'm', 'st', 'choc', 'etc'])

export const ROMAN = /^(I{1,4}|IV|VI{0,3}|IX|X)\s+/

export function splitSteps(paragraphs) {
  const out = []
  for (const para of paragraphs) {
    // elle a numéroté elle-même (I, II, III…) : on garde ses étapes telles quelles
    if (ROMAN.test(para)) { out.push(para.trim()); continue }
    let start = 0
    const re = /[.!?]+\s+(?=\S)/g
    let m
    while ((m = re.exec(para))) {
      const before = para.slice(start, m.index).match(/(\S+)$/)?.[1] ?? ''
      const word = before.replace(/^[({[«"']+/, '').toLowerCase()
      const isAbbr = ABBR.has(word) || /^[a-z]$/i.test(word) || /^([a-z]\.)+[a-z]$/i.test(word) || /^\d+[a-z]{1,3}$/i.test(word)
      if (isAbbr) continue
      out.push(para.slice(start, m.index + m[0].trimEnd().length).trim())
      start = m.index + m[0].length
    }
    const rest = para.slice(start).trim()
    if (rest) out.push(rest)
  }
  return out.filter(Boolean)
}
