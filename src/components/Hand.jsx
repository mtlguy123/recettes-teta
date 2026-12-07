/**
 * L'écriture de Teta, découpée de ses pages (PNG transparent), utilisée comme masque :
 * on peut ainsi la « peindre » de n'importe quelle couleur, et la faire s'écrire à l'écran.
 */
export default function Hand({ src, ratio, label, className = '', style, height }) {
  if (!src) return null
  return (
    <span
      role="img"
      aria-label={label}
      className={`hand ${className}`}
      style={{
        '--src': `url("${src}")`,
        aspectRatio: ratio ? `${ratio}` : undefined,
        height,
        ...style,
      }}
    />
  )
}
