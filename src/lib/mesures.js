/**
 * Conversion des mesures, pour l'affichage seulement : le texte de Teta n'est jamais modifié.
 *
 *  - « impérial » : grammes, kilos, litres → tasses et cuillères (oz / lb pour ce qui ne se mesure pas
 *    à la tasse : chocolat, fruits, fromage, viande…) ; °C → °F.
 *  - « métrique » : onces, livres → grammes ; °F → °C.
 *
 * Ses tasses, verres et cuillères restent tels quels dans les deux modes.
 * Chaque mesure convertie est rendue « ⟦converti|original⟧ » : Transcript affiche les deux.
 */

// Grammes par tasse (240 ml). null = se pèse : on donne des onces / livres.
// L'ordre compte : le plus précis d'abord (« sucre glace » avant « sucre »).
const DENSITES = [
  [/sucre glace|sucre a glacer/, 120],
  [/cassonade|sucre roux|sucre brun/, 220],
  [/sucre/, 200], // « sucre en poudre » = sucre semoule, en France
  [/farine/, 125],
  [/maizena|fecule/, 128],
  [/semoule/, 170],
  [/beurre/, 227],
  [/crisco|graisse/, 190],
  [/huile/, 218],
  [/miel/, 340],
  [/dibs|melasse/, 330],
  [/gelee/, 320],
  [/cacao/, 100],
  [/chocolat/, null],
  [/poudre d.amande|amandes? (pilee|moulue|en poudre)/, 100],
  [/amandes? (emincee|effilee)/, 90],
  [/amande/, 145],
  [/noisette/, 135],
  [/noix/, 120],
  [/pistache/, 125],
  [/praline/, 150],
  [/sesame/, 145],
  [/raisin/, 150],
  [/riz/, 190],
  [/\bsel\b/, 288],
  [/bicarbonate|levure chimique|\bb\.? ?p\b|baking/, 220],
  [/levure/, null], // levure de boulanger fraîche : se pèse
  [/\b(lait|eau|creme|cognac|rhum|kirsch|curacao|liqueur|vin|jus|sirop)\b/, 240],
]

const FRACTIONS = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 }
const NUM = String.raw`(\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔]?|[½¼¾⅓⅔])`
// « gr. » devant cuillère, verre, paquet ou tasse veut dire « grande », pas grammes
const PAS_GRAND = String.raw`(?!\.?\s*\}?\s*\{?\s*(?:cuil|verre|paquet|tasse))`
const FIN = String.raw`(?![a-zà-ÿ'’])`

const METRIQUE_RE = new RegExp(
  NUM + String.raw`\s*\{?(kilos?|kgs?\.?|grammes?|grs?\.?|g\.?|litres?|dl|cl|ml|l\.?)\}?` + FIN + PAS_GRAND,
  'gi',
)
const IMPERIAL_RE = new RegExp(NUM + String.raw`\s*\{?(onces?|oz\.?|livres?|lbs?\.?)\}?` + FIN + String.raw`(\s*½)?`, 'gi')
const DEGRES_RE = /(\d{2,3})\s*°(?!\s*[CF])/g

// (ses températures sont en °F : « 350° » ; au-dessus de 250 c'est du Fahrenheit, en dessous du Celsius)

// Lectures que la famille doit encore confirmer : on ne les convertit pas, pour ne pas leur donner
// un air officiel. [identifiant, morceau du texte]
const A_VERIFIER = [
  ['savarin-montmorency', '200 gr. de levure'],
  ['buche-de-noel', '15 grs sucre'],
  ['crevettes-au-four-cardinal', 'Kgs de lait'],
  ['sans-titre-sous-creme-renversee', '4 Kgs lait'],
]

const nombre = (s) => {
  s = s.replace(/\s+/g, '')
  const f = s.match(/[½¼¾⅓⅔]$/)
  const entier = parseFloat((f ? s.slice(0, -1) : s).replace(',', '.')) || 0
  return entier + (f ? FRACTIONS[f[0]] : 0)
}

const sansAccents = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// Les quatre mots qui suivent la mesure (avant une virgule) ; sinon celui qui la précède (« un filet de 3 Kg. »).
// On prend le mot de la table qui apparaît le plus tôt : « levure, 1 pincée de sucre » → levure.
function chercher(t) {
  let meilleur = null
  for (const [re, d] of DENSITES) {
    const m = re.exec(t)
    if (m && (!meilleur || m.index < meilleur.i)) meilleur = { i: m.index, d }
  }
  return meilleur
}
function densite(avant, apres) {
  const net = (s) => sansAccents(s.replace(/[{}]/g, ''))
  const a = chercher(net(apres).split(/[,;.(]| et /)[0].trim().split(/\s+/).slice(0, 4).join(' '))
  if (a) return a.d
  const b = chercher(net(avant).split(/[,;.(]/).pop().slice(-25))
  return b ? b.d : null
}

// fraction de cuisine la plus proche
const FRAC_CUISINE = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']]
function enFraction(x) {
  let ent = Math.floor(x)
  let [v, txt] = FRAC_CUISINE.reduce((best, f) => (Math.abs(x - ent - f[0]) < Math.abs(x - ent - best[0]) ? f : best))
  if (v === 1) { ent += 1; txt = '' }
  return { valeur: ent + (v === 1 ? 0 : v), texte: ent ? (txt ? `${ent} ${txt}` : `${ent}`) : txt || '0' }
}
// fraction de cuisine inférieure ou égale (pour « ¾ tasse + 2 c. à soupe »)
function fractionDessous(x) {
  const ent = Math.floor(x)
  const [v, txt] = FRAC_CUISINE.filter((f) => f[0] <= x - ent + 1e-9 && f[0] < 1).pop()
  return { valeur: ent + v, texte: ent ? (txt ? `${ent} ${txt}` : `${ent}`) : txt }
}
const demi = (x) => {
  const r = Math.round(x * 2) / 2
  const ent = Math.floor(r)
  return r % 1 ? (ent ? `${ent} ½` : '½') : `${r}`
}

const CAS = 14.79 // ml par cuillère à soupe
const CAC = 4.93 // ml par cuillère à café

function volume(ml) {
  if (ml < 12) {
    const n = enFraction(ml / CAC)
    return `${n.texte} c. à café`
  }
  if (ml < 55) return `${demi(ml / CAS)} c. à soupe`
  const tasses = ml / 240
  const proche = enFraction(tasses)
  const pluriel = (v) => (v >= 2 ? 'tasses' : 'tasse')
  if (Math.abs(proche.valeur - tasses) / tasses <= 0.06 || tasses >= 4) return `${proche.texte} ${pluriel(proche.valeur)}`
  const bas = fractionDessous(tasses)
  const reste = Math.round(((tasses - bas.valeur) * 240) / CAS)
  if (!bas.texte) return `${reste} c. à soupe`
  return reste ? `${bas.texte} ${pluriel(bas.valeur)} + ${reste} c. à soupe` : `${bas.texte} ${pluriel(bas.valeur)}`
}

function poids(g) {
  const oz = g / 28.35
  if (Math.round(oz * 2) / 2 < 16) {
    if (oz < 2) {
      const q = Math.max(0.25, Math.round(oz * 4) / 4)
      const f = enFraction(q)
      return `${f.texte} oz`
    }
    return `${demi(oz)} oz`
  }
  const lb = Math.floor(oz / 16)
  const reste = Math.round(oz - lb * 16)
  if (reste === 16) return `${lb + 1} lb`
  return reste ? `${lb} lb ${reste} oz` : `${lb} lb`
}

function versImperial(qte, unite, avant, apres) {
  const u = unite.toLowerCase().replace('.', '')
  let g = null
  let ml = null
  if (/^(kilos?|kgs?)$/.test(u)) g = qte * 1000
  else if (/^(grammes?|grs?|g)$/.test(u)) g = qte
  else if (/^(litres?|l)$/.test(u)) ml = qte * 1000
  else if (u === 'dl') ml = qte * 100
  else if (u === 'cl') ml = qte * 10
  else if (u === 'ml') ml = qte
  if (ml != null) return volume(ml)
  const d = densite(avant, apres)
  return d ? volume((g / d) * 240) : poids(g)
}

function versMetrique(qte, unite) {
  const u = unite.toLowerCase().replace('.', '')
  const g = /^(livres?)$/.test(u) ? qte * 500 : /^lbs?$/.test(u) ? qte * 453.6 : qte * 28.35
  const r = g < 10 ? Math.round(g) : Math.round(g / 5) * 5
  return r >= 1000 && r % 50 === 0 ? `${(r / 1000).toLocaleString('fr-CA')} kg` : `${r} g`
}

const propre = (s) => s.replace(/[{}]/g, '').trim()
const doute = (texte, fin) => /^\s*\[\?\]/.test(texte.slice(fin, fin + 6))

/** Convertit les mesures d'une ligne ; renvoie la ligne avec des marques ⟦converti|original⟧. */
export function convertir(texte, mode, id) {
  if (!texte || !mode || mode === 'origine') return texte
  const douteux = A_VERIFIER.find(([rid, bout]) => rid === id && texte.includes(bout))
  if (douteux) {
    // on convertit le reste de la ligne, pas le morceau douteux
    const bout = douteux[1]
    const i = texte.indexOf(bout)
    return convertir(texte.slice(0, i), mode, id) + bout + convertir(texte.slice(i + bout.length), mode, id)
  }
  if (mode === 'imperial') {
    texte = texte.replace(METRIQUE_RE, (m, n, unite, off, all) => {
      if (doute(all, off + m.length)) return m
      return `⟦${versImperial(nombre(n), unite, all.slice(0, off), all.slice(off + m.length))}|${propre(m)}⟧`
    })
    return texte.replace(DEGRES_RE, (m, n) => {
      const v = +n
      return v >= 250 ? `${v} °F` : `⟦${Math.round(((v * 9) / 5 + 32) / 25) * 25} °F|${m}⟧`
    })
  }
  texte = texte.replace(IMPERIAL_RE, (m, n, unite, demiApres, off, all) => {
    if (doute(all, off + m.length)) return m
    return `⟦${versMetrique(nombre(n) + (demiApres ? 0.5 : 0), unite)}|${propre(m)}⟧`
  })
  return texte.replace(DEGRES_RE, (m, n) => {
    const v = +n
    return v >= 250 ? `⟦${Math.round((((v - 32) * 5) / 9) / 10) * 10} °C|${m}⟧` : `${v} °C`
  })
}

// « gr. cuil. » → « grande cuillère », « p. cuil. » → « petite cuillère », « gr. verre » → « grand verre ».
// Pour la lecture seulement : « Son texte » et la page gardent ses abréviations.
const ABREV_RE = /(\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔]?\s*)?(\{?)\b(grs?|p)\.?(\}?)\s*(\{?)(cuill?[ée]r[ée]es?|cuill?ères?|cuill?\.?|verres?|paquets?)(?![a-zà-ÿ])(\}?)/gi
export function enToutesLettres(texte) {
  if (!texte) return texte
  return texte.replace(ABREV_RE, (m, n = '', a1, taille, f1, a2, objet, f2) => {
    const pluriel = n && nombre(n) >= 2
    const o = objet.toLowerCase()
    const genre = o.startsWith('cuil') ? 'f' : 'm'
    const grand = taille.toLowerCase() === 'p' ? (genre === 'f' ? 'petite' : 'petit') : genre === 'f' ? 'grande' : 'grand'
    const nom = /r[ée]e/.test(o) ? 'cuillerée' : o.startsWith('cuil') ? 'cuillère' : o.startsWith('verre') ? 'verre' : 'paquet'
    const mots = pluriel ? `${grand}s ${nom}s` : `${grand} ${nom}`
    return n + (a1 || a2 ? `{${mots}}` : mots)
  })
}
