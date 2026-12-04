import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useFinePointer } from '../../hooks/useMedia'

/** Antique gold ring cursor — desktop pointers only. */
export default function Cursor() {
  const fine = useFinePointer()
  const x = useMotionValue(-100), y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 420, damping: 32 }), sy = useSpring(y, { stiffness: 420, damping: 32 })
  const [hot, setHot] = useState(false)
  useEffect(() => {
    if (!fine) return
    document.documentElement.classList.add('has-cursor')
    const mv = (e: PointerEvent) => { x.set(e.clientX); y.set(e.clientY); setHot(!!(e.target as HTMLElement).closest('button,a,[data-hot]')) }
    window.addEventListener('pointermove', mv)
    return () => { window.removeEventListener('pointermove', mv); document.documentElement.classList.remove('has-cursor') }
  }, [fine, x, y])
  const trail = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!fine || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cv = trail.current!, ctx = cv.getContext('2d')!; let raf = 0
    const fit = () => { cv.width = innerWidth; cv.height = innerHeight }; fit(); addEventListener('resize', fit)
    const pts: { x: number; y: number; t: number; s: number }[] = []
    const mv = (e: PointerEvent) => { pts.push({ x: e.clientX, y: e.clientY, t: performance.now(), s: Math.random() * 2.2 + 1 }); if (pts.length > 42) pts.shift() }
    addEventListener('pointermove', mv)
    const draw = (now: number) => {
      ctx.clearRect(0, 0, cv.width, cv.height)
      for (const p of pts) { const a = 1 - (now - p.t) / 700; if (a <= 0) continue; ctx.fillStyle = `rgba(185,163,207,${a * .75})`; ctx.beginPath(); ctx.arc(p.x, p.y - (1 - a) * 8, p.s * a + .4, 0, 6.283); ctx.fill() }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); removeEventListener('pointermove', mv) }
  }, [fine])
  if (!fine) return null
  return (
    <>
      <canvas ref={trail} aria-hidden className="pointer-events-none fixed inset-0 z-[89]" />
      <motion.div aria-hidden style={{ x: sx, y: sy }} className="pointer-events-none fixed left-0 top-0 z-[90]">
        <motion.div animate={{ scale: hot ? 2.1 : 1, opacity: hot ? .9 : .75 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="-ml-3 -mt-3 h-6 w-6 rounded-full border border-lilac mix-blend-difference" />
      </motion.div>
      <motion.div aria-hidden style={{ x, y }} className="pointer-events-none fixed left-0 top-0 z-[90]"><div className="relative -ml-[5px] -mt-[5px] h-[10px] w-[10px]"><span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-lilac" /><span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-lilac" /></div></motion.div>
    </>
  )
}
