import type { Bi } from '../../config/site.config'

/** English heading split into words so each can rise into view (see App's title reveal). */
export default function SplitEn({ v, className = '', as: C = 'p' }: { v: Bi | string; className?: string; as?: 'p' | 'h2' | 'h3' }) {
  const t = typeof v === 'string' ? v : v.en
  if (!t) return null
  return (
    <C lang="en" dir="ltr" className={`tw-group ${className}`}>
      <span className="sr-only">{t}</span>
      <span aria-hidden>{t.split(' ').map((w, i) => <span key={i} className="inline-block overflow-hidden pb-[.14em] align-bottom"><span className="tw inline-block">{w}&nbsp;</span></span>)}</span>
    </C>
  )
}
