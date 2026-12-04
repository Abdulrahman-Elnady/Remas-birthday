import type { ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { useFinePointer } from '../../hooks/useMedia'
import { gyro } from '../../lib/gyro'

/** Pointer-driven 3D tilt with a soft glare. Desktop pointers only; inert on touch / reduced motion. */
export default function Tilt({ children, max = 8, glare = true, className = '' }: { children: ReactNode; max?: number; glare?: boolean; className?: string }) {
  const fine = useFinePointer(), reduce = useReducedMotion(), on = fine && !reduce
  const px = useMotionValue(.5), py = useMotionValue(.5)
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), { stiffness: 140, damping: 16 })
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), { stiffness: 140, damping: 16 })
  const gx = useSpring(useTransform(gyro.y, [-1, 1], [-max * 1.3, max * 1.3]), { stiffness: 90, damping: 18 })
  const gy = useSpring(useTransform(gyro.x, [-1, 1], [-max * 1.5, max * 1.5]), { stiffness: 90, damping: 18 })
  const shine = useTransform([px, py], ([x, y]) => `radial-gradient(380px circle at ${(x as number) * 100}% ${(y as number) * 100}%, rgba(255,255,255,.42), transparent 62%)`)
  return (
    <motion.div className={`group/tilt relative ${className}`} style={reduce ? undefined : { rotateX: fine ? rx : gx, rotateY: fine ? ry : gy, transformPerspective: 1100 }}
      onPointerMove={on ? e => { const r = e.currentTarget.getBoundingClientRect(); px.set((e.clientX - r.left) / r.width); py.set((e.clientY - r.top) / r.height) } : undefined}
      onPointerLeave={on ? () => { px.set(.5); py.set(.5) } : undefined}>
      {children}
      {on && glare && <motion.div aria-hidden style={{ background: shine }} className="pointer-events-none absolute inset-0 z-20 opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover/tilt:opacity-100" />}
    </motion.div>
  )
}
