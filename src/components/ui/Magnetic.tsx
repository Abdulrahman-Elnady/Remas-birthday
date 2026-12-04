import { useRef, type ReactNode } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useFinePointer } from '../../hooks/useMedia'

export default function Magnetic({ children, strength = .28, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const fine = useFinePointer()
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 }), y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
  const move = (e: React.MouseEvent) => { if (!fine) return; const r = ref.current!.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * strength); y.set((e.clientY - r.top - r.height / 2) * strength) }
  const leave = () => { x.set(0); y.set(0) }
  return <motion.div ref={ref} style={{ x, y }} onMouseMove={move} onMouseLeave={leave} className={`inline-block ${className}`}>{children}</motion.div>
}
