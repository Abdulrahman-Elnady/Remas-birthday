import { site, type Bi as BiT } from '../../config/site.config'
import type { ElementType } from 'react'

/** Renders the Arabic and/or English half of a bilingual field with correct lang/dir. */
/** Arabic is shown in full only when site.language.arabic === 'full'. Elements marked `keep` always show. */
export const arabicOn = (keep = false) => keep || site.language.arabic !== 'minimal'

export function Ar({ v, as: C = 'span', className = '', keep = false }: { v: BiT | string; as?: ElementType; className?: string; keep?: boolean }) {
  const t = typeof v === 'string' ? v : v.ar
  const lvl = site.language.arabic
  const show = keep || lvl === 'full' || (lvl === 'balanced' && !!t && t.length <= 16)
  return t && show ? <C lang="ar" dir="rtl" className={`ar ${className}`}>{t}</C> : null
}
export function En({ v, as: C = 'span', className = '' }: { v: BiT | string; as?: ElementType; className?: string }) {
  const t = typeof v === 'string' ? v : v.en
  return t ? <C lang="en" dir="ltr" className={className}>{t}</C> : null
}
