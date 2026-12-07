/**
 * Affiche une ligne transcrite telle quelle, en rendant visibles les deux conventions :
 *  {mot}  → mot réécrit à la place d'une marque de répétition (〃)
 *  [?]    → lecture incertaine
 *  [illisible]
 *  ⟦converti|original⟧ → mesure convertie (lib/mesures.js), sa mesure à elle juste après
 */
export default function Transcript({ text }) {
  if (!text) return null
  const parts = text.split(/(⟦[^⟧]+⟧|\{[^}]+\}|\[\?\]|\[illisible\])/g).filter(Boolean)
  return parts.map((p, i) => {
    if (p.startsWith('⟦')) {
      const [conv, orig] = p.slice(1, -1).split('|')
      return (
        <span key={i} className="conv">
          {conv}<span className="conv-orig"> ({orig})</span>
        </span>
      )
    }
    if (p.startsWith('{'))
      return (
        <span key={i} className="ditto" title="Sur la page : une marque de répétition (〃)">
          {p.slice(1, -1)}
        </span>
      )
    if (p === '[?]')
      return (
        <abbr key={i} className="doute" title="Lecture incertaine : vérifiez sur la page originale">
          ?
        </abbr>
      )
    if (p === '[illisible]')
      return (
        <span key={i} className="doute doute-mot" title="Passage illisible sur le scan">
          illisible
        </span>
      )
    return <span key={i}>{p}</span>
  })
}
