import './StickyNote.css'

const COLOR_MAP = {
  yellow: 'sticky-note--yellow',
  pink: 'sticky-note--pink',
  lavender: 'sticky-note--lavender',
  sage: 'sticky-note--sage',
}

/**
 * Reusable pastel sticky-note component with paper shadow, optional tape/pin,
 * and subtle rotation for personal annotations across the portfolio.
 */
export function StickyNote({
  children,
  color = 'yellow',
  attachment = 'tape',
  rotation = -3,
  size = 'md',
  className = '',
  style = {},
}) {
  const colorClass = COLOR_MAP[color] || COLOR_MAP.yellow
  const sizeClass = size === 'sm' ? 'sticky-note--sm' : 'sticky-note--md'

  return (
    <aside
      className={`sticky-note ${colorClass} ${sizeClass} ${className}`.trim()}
      style={{ '--note-rotate': `${rotation}deg`, ...style }}
    >
      {attachment === 'tape' && (
        <span className="sticky-note__tape" aria-hidden="true" />
      )}
      {attachment === 'pin' && (
        <span className="sticky-note__pin" aria-hidden="true" />
      )}
      <div className="sticky-note__body">{children}</div>
    </aside>
  )
}
