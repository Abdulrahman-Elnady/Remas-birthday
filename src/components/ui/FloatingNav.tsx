import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronUp } from 'lucide-react'
import { site } from '../../config/site.config'
import { gsap } from '../../lib/gsap'
import { arabicOn } from './Bi'

const chapters = site.chapters.filter(c => c.id !== 'wishes' || site.wishes.items.length > 0)

export default function FloatingNav({ visible }: { visible: boolean }) {
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const curtain = useRef<HTMLDivElement>(null), label = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const els = chapters.map(c => document.getElementById(c.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(chapters.findIndex(c => c.id === e.target.id)) }), { rootMargin: '-45% 0px -50% 0px' })
    els.forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [open])
  const go = (id: string) => {
    setOpen(false)
    const el = document.getElementById(id); if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) { el.scrollIntoView(); return }
    const c = curtain.current!, name = chapters.find(x => x.id === id)?.label.en ?? ''
    if (label.current) label.current.textContent = name
    const jump = () => { gsap.to(window, { scrollTo: { y: el }, duration: 0 }) }
    gsap.timeline()
      .set(c, { display: 'block', yPercent: 100 }).set('.cv-line', { strokeDashoffset: 1 }).set(label.current, { autoAlpha: 0, y: 12 })
      .to(c, { yPercent: 0, duration: .65, ease: 'expo.inOut' })
      .to('.cv-line', { strokeDashoffset: 0, duration: .5, ease: 'power2.out' }, '-=.25')
      .to(label.current, { autoAlpha: 1, y: 0, duration: .4 }, '-=.35')
      .add(jump, '+=.1')
      .to(c, { yPercent: -100, duration: .75, ease: 'expo.inOut' }, '+=.35')
      .set(c, { display: 'none' })
  }
  const cur = chapters[Math.max(0, active)]
  return (
    <>
    <div ref={curtain} aria-hidden className="pointer-events-none fixed inset-0 z-[85] hidden" style={{ background: 'linear-gradient(135deg,#B9A3CF 0%,#7b6a96 55%,#3A2E42 100%)' }}>
      <svg viewBox="0 0 600 60" className="absolute left-1/2 top-1/2 w-[min(80vw,520px)] -translate-x-1/2 -translate-y-1/2 text-ivory" fill="none">
        <path className="cv-line" pathLength={1} strokeDasharray="1" strokeDashoffset="1" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" d="M0 30 H210 L228 30 L240 10 L256 52 L270 4 L284 36 L292 30 H600" />
      </svg>
      <p ref={label} className="absolute left-1/2 top-[58%] -translate-x-1/2 font-serif text-2xl italic text-ivory" />
    </div>
    <motion.nav aria-label="Chapters" initial={false} animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 20 }}
      style={{ pointerEvents: visible ? 'auto' : 'none', paddingBottom: 'env(safe-area-inset-bottom)' }}
      className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2">
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0, y: 10, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}
            className="absolute bottom-full left-1/2 mb-3 w-60 -translate-x-1/2 border border-lilac/50 bg-charcoal/90 p-2 backdrop-blur-xl">
            {chapters.map((c, i) => (
              <li key={c.id}>
                <button onClick={() => go(c.id)} aria-current={i === active} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-ivory/80 transition hover:bg-lilac/10 hover:text-ivory aria-[current=true]:text-lilac">
                  <span className="font-serif italic">{c.label.en}</span>{arabicOn() && <span lang="ar" dir="rtl" className="ar text-[.95rem]">{c.label.ar}</span>}
                </button>
              </li>))}
          </motion.ul>)}
      </AnimatePresence>
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-haspopup="true"
        className="flex items-center gap-3 border border-lilac/60 bg-charcoal/70 px-4 py-2 text-ivory backdrop-blur-xl transition hover:bg-charcoal/90">
        <span className="h-1.5 w-1.5 rotate-45 bg-lilac" />
        <span className="font-serif italic">{cur.label.en}</span>{arabicOn() && <span lang="ar" dir="rtl" className="ar text-[.95rem] text-lilac">{cur.label.ar}</span>}
        <ChevronUp size={14} className={`text-lilac transition ${open ? '' : 'rotate-180'}`} />
      </button>
    </motion.nav>
    </>
  )
}
