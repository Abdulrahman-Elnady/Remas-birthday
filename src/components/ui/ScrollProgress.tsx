import { motion, useScroll, useSpring, useTransform } from 'framer-motion'

/** Thin antique ornamental line with a diamond that travels as you read. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: .4 })
  const top = useTransform(p, v => `${v * 100}%`)
  return (
    <>
    <motion.div aria-hidden style={{ scaleX: p }} className="pointer-events-none fixed left-0 right-0 top-0 z-40 h-[3px] origin-left bg-gradient-to-r from-lilac via-gold to-medLight sm:hidden" />
    <div aria-hidden className="pointer-events-none fixed bottom-24 right-[10px] top-24 z-40 hidden w-3 sm:block md:right-5">
      <div className="absolute left-1/2 top-0 h-full w-px bg-gold/30" />
      <motion.div style={{ scaleY: p }} className="absolute left-1/2 top-0 h-full w-px origin-top bg-gold" />
      <div className="absolute -top-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rotate-45 border border-gold" />
      <div className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rotate-45 border border-gold" />
      <motion.div style={{ top }} className="absolute left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_6px_rgba(185,163,207,.95)]"><span className="absolute left-1/2 top-0 h-full w-[3px] -translate-x-1/2 bg-lilac" /><span className="absolute left-0 top-1/2 h-[3px] w-full -translate-y-1/2 bg-lilac" /></motion.div>
    </div>
    </>
  )
}
