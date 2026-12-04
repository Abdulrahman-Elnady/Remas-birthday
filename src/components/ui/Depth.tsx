import type { ReactNode } from 'react'
import Tilt from './Tilt'

/** Scroll-driven 3D rise (tips up from the floor as you scroll) + hover tilt. See App for the GSAP half. */
export default function Depth({ children, max = 6, className = '' }: { children: ReactNode; max?: number; className?: string }) {
  return <div className={`rise3d ${className}`}><Tilt max={max}>{children}</Tilt></div>
}
