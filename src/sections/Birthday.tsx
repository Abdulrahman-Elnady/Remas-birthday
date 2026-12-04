import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useDragControls } from 'framer-motion'
import { site } from '../config/site.config'
import { gsap, ScrollTrigger, MOTION_OK } from '../lib/gsap'
import { confetti } from '../lib/confetti'
import Tilt from '../components/ui/Tilt'
import Cake from '../components/art/Cake'
import ScratchCard from '../components/ui/ScratchCard'
import Particles from '../components/ui/Particles'
import { Branch, Corner, Divider, Asclepius, Pulse, Stethoscope } from '../components/art/Botanicals'
import { Ar, En, arabicOn } from '../components/ui/Bi'

type Stage = 'closed' | 'opening' | 'open' | 'folded'

function Envelope({ stage, onOpen }: { stage: Stage; onOpen: () => void }) {
  const b = site.birthday, o = stage !== 'closed', hint = stage === 'folded' ? b.readAgain : b.cardHint
  const tri = (clip: string, bg: string) => <div aria-hidden className="absolute inset-0" style={{ clipPath: clip, background: bg }} />
  return (
    <div className="flex flex-col items-center">
      <button onClick={onOpen} disabled={stage === 'opening'} aria-label={b.cardHint.en} className="group relative aspect-[3/2] w-[min(88vw,420px)] [perspective:1100px] disabled:cursor-default" data-hot>
        <div aria-hidden className="absolute inset-0 shadow-[0_30px_40px_-20px_rgba(0,0,0,.7)]" style={{ background: '#cbbbd8' }} />
        <motion.div aria-hidden className="paper-ivory absolute inset-x-[7%] bottom-[6%] top-[10%]" animate={o ? { y: '-46%' } : { y: 0 }} transition={{ duration: 1, delay: 1, ease: [.22, 1, .36, 1] }} style={{ zIndex: 5, boxShadow: '0 0 0 1px rgba(58,46,54,.25)' }}>
          <div className="mx-6 mt-5 space-y-3 opacity-40">{[0, 1, 2].map(i => <div key={i} className="h-px bg-walnut" />)}</div>
        </motion.div>
        <div className="absolute inset-0" style={{ zIndex: 10 }}>
          {tri('polygon(0 0,52% 54%,0 100%)', 'linear-gradient(90deg,#ddd0e8,#d0c0de)')}
          {tri('polygon(100% 0,48% 54%,100% 100%)', 'linear-gradient(270deg,#ddd0e8,#d0c0de)')}
          {tri('polygon(0 100%,50% 44%,100% 100%)', 'linear-gradient(0deg,#e8dff0,#ddd0e8)')}
        </div>
        <motion.div aria-hidden className="absolute left-0 top-0 h-[62%] w-full" initial={false}
          style={{ transformOrigin: 'top', clipPath: 'polygon(0 0,100% 0,50% 100%)', background: 'linear-gradient(180deg,#e0d4ec,#d3c3e1)' }}
          animate={o ? { rotateX: 180, zIndex: [30, 30, 1] } : { rotateX: 0, zIndex: 30 }} transition={{ duration: .9, delay: .3, times: [0, .5, 1], ease: 'easeInOut' }} />
        <motion.div aria-hidden className="absolute left-1/2 top-[56%] z-40 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full" animate={{ opacity: o ? 0 : 1, scale: o ? .6 : 1 }} transition={{ duration: .4 }}
          style={{ background: 'radial-gradient(circle at 35% 30%, #f1e1b4, #b69a69 70%, #8c7448)', boxShadow: '0 4px 8px rgba(36,28,42,.45), inset 0 0 0 2px rgba(255,255,255,.12)' }}>
          <Asclepius className="h-9 w-auto text-walnut/80" />
        </motion.div>
      </button>
      <p className="mt-7 flex flex-col items-center text-ivory/80"><En v={hint} className="font-serif italic" /><Ar v={hint} className="text-lilac" /></p>
    </div>
  )
}

/** The letter, as an iPhone-style bottom sheet: drag the handle down (or tap outside) to close. */
function LetterSheet({ onClose }: { onClose: () => void }) {
  const l = site.birthday.letter
  const controls = useDragControls()
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k); document.documentElement.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.documentElement.style.overflow = '' }
  }, [onClose])
  return (
    <motion.div role="dialog" aria-modal="true" aria-label="Birthday letter" className="fixed inset-0 z-[80] flex items-end justify-center bg-[#241C2A]/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div drag="y" dragControls={controls} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: .7 }}
        onDragEnd={(_, i) => { if (i.offset.y > 130 || i.velocity.y > 650) onClose() }}
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 34, stiffness: 300 }}
        onClick={e => e.stopPropagation()} className="paper-ivory relative max-h-[92svh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-[30px] text-walnut shadow-[0_-30px_60px_-20px_rgba(0,0,0,.7)]" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div onPointerDown={e => controls.start(e)} className="sticky top-0 z-10 flex cursor-grab justify-center py-3" style={{ touchAction: 'none', background: 'linear-gradient(var(--ivory) 60%, transparent)' }}><span className="h-1.5 w-12 rounded-full bg-walnut/25" /></div>
        <div className="relative px-7 pb-10 pt-2 sm:px-12">
<div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-walnut/10" /><div aria-hidden className="pointer-events-none absolute inset-x-0 top-2/3 h-px bg-walnut/10" />
      {[['left-3 top-3', ''], ['right-3 top-3', '-scale-x-100'], ['left-3 bottom-3', '-scale-y-100'], ['right-3 bottom-3', '-scale-100']].map(([p, f]) => <Corner key={p} className={`absolute h-7 w-7 text-gold ${p} ${f}`} />)}
      <Ar keep v={l.greeting} as="p" className="hand-ar text-2xl" /><En v={l.greeting} as="p" className="mb-6 font-script text-3xl text-olive" />
      {l.paragraphs.map((p, i) => (
        <div key={i} className="mb-6">
          <Ar keep v={p} as="p" className="text-[1.2rem] leading-[2]" /><En v={p} as="p" className="text-[1.25rem] leading-relaxed text-walnut" />
        </div>))}
      <Divider className="mx-auto my-6 w-32 text-gold" />
      <Ar keep v={l.closing} as="p" className="hand-ar text-center text-2xl" /><En v={l.closing} as="p" className="text-center font-script text-3xl text-olive" />
      {(l.signature.ar || l.signature.en) && <div className="mt-6 text-center"><Ar v={l.signature} as="p" className="hand-ar" /><En v={l.signature} as="p" className="font-script text-2xl text-walnut" /></div>}
      <button onClick={onClose} className="mx-auto mt-8 block text-sm italic text-olive underline-offset-4 hover:underline">Close{arabicOn() && <> · <span lang="ar">إغلاق</span></>}</button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Birthday() {
  const root = useRef<HTMLElement>(null)
  const [stage, setStage] = useState<Stage>('closed')
  const b = site.birthday
  const lines = b.headline.en.split(/(?<=\.)\s+/)
  const open = () => {
    if (stage === 'folded') { setStage('open'); return }
    setStage('opening'); setTimeout(() => { setStage('open'); confetti(); setTimeout(() => ScrollTrigger.refresh(), 100) }, 2100)
  }

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const ctx = gsap.context(() => {
        gsap.set('.ink', { clipPath: 'circle(0% at 50% 0%)' })
        gsap.to('.ink', { clipPath: 'circle(150% at 50% 0%)', ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 90%', end: 'top 5%', scrub: 1 } })
        gsap.set('.b-line', { yPercent: 110, rotationX: -55, transformOrigin: '50% 100%', transformPerspective: 700 }); gsap.set('.b-fade', { autoAlpha: 0, y: 20 }); gsap.set('.b-bloom .draw', { strokeDashoffset: 1 })
        gsap.timeline({ scrollTrigger: { trigger: '.b-head', start: 'top 75%', once: true } })
          .to('.b-bloom .draw', { strokeDashoffset: 0, duration: 2.4, stagger: .04, ease: 'power1.inOut' }, 0)
          .to('.b-line', { yPercent: 0, rotationX: 0, duration: 1.3, stagger: .4, ease: 'power3.out' }, .3)
          .to('.b-fade', { autoAlpha: 1, y: 0, duration: 1.2, stagger: .3 }, 1.5)
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} id="birthday" className="paper relative overflow-hidden px-5 pb-40 pt-36 text-ivory">
      <div className="ink absolute inset-0" style={{ background: 'radial-gradient(ellipse at 20% 20%, rgba(201,181,211,.18), transparent 50%), radial-gradient(ellipse at 50% 30%, #54455F 0%, #3A2E42 55%, #2E2434 100%)' }} />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3" style={{ background: 'linear-gradient(to bottom, transparent, #2E2434)' }} />
      <Particles kind="gold" />
      <Branch className="drift absolute -left-10 top-[10%] w-56 text-lilac/30 sm:w-80" style={{ ['--r' as string]: '-6deg' }} />
      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <div className="b-head relative">
          <Asclepius className="b-bloom drift absolute -left-2 -top-28 h-24 w-auto text-medLight sm:-left-20 sm:-top-20 sm:h-36" style={{ ['--t' as string]: '14s' }} />
          <Stethoscope className="b-bloom drift absolute -right-2 -top-28 h-24 w-auto text-medLight sm:-right-20 sm:-top-20 sm:h-32" style={{ ['--t' as string]: '11s', ['--dx' as string]: '-10px' }} />
          <h2 className="font-serif text-[clamp(2.4rem,7.6vw,5.4rem)] font-medium italic leading-[1.06]">
            {lines.map((ln, i) => <span key={i} className="block overflow-hidden pb-[.08em]"><span className="b-line block">{ln}</span></span>)}
          </h2>
          <div className="b-fade mt-8"><Pulse live className="mx-auto mb-5 h-8 w-56 text-medLight" /><Ar keep v={b.arabic} as="p" className="mx-auto max-w-[26ch] text-[clamp(1.3rem,3.4vw,2rem)] text-lilac" /></div>
        </div>
        <div className="b-fade mt-24"><Cake /></div>
        <div className="b-fade mt-24"><ScratchCard /></div>
        <div className="b-fade mt-28 [perspective:1400px]">
          <Tilt max={10}><Envelope stage={stage} onOpen={open} /></Tilt>
          <AnimatePresence>{stage === 'open' && <LetterSheet key="sheet" onClose={() => { setStage('folded'); setTimeout(() => ScrollTrigger.refresh(), 100) }} />}</AnimatePresence>
        </div>
      </div>
    </section>
  )
}
