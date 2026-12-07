/**
 * L'écriture de Teta, découpée de ses pages (PNG transparent), utilisée comme masque :
 * on peut ainsi la « peindre » de n'importe quelle couleur, et la faire s'écrire à l'écran.
 *
 * L'adresse est rendue absolue : une url() relative passée par une variable CSS se résout
 * par rapport à la feuille de style (dossier assets/ une fois publié), pas par rapport à la page.
 */
export default function Hand({ src, ratio, label, className = '', style, height }) {
  if (!src) return null
  return (
    <span
      role="img"
      aria-label={label}
      className={`hand ${className}`}
      style={{
        '--src': `url("${new URL(src, document.baseURI).href}")`,
        aspectRatio: ratio ? `${ratio}` : undefined,
        height,
        ...style,
      }}
    />
  )
}
