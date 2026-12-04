import { useLayoutEffect, useRef } from 'react'
import { site } from '../config/site.config'
import { gsap, MOTION_OK } from '../lib/gsap'
import { Heart, Pulse, Corner, Divider, Stethoscope } from '../components/art/Botanicals'
import { Ar, En } from '../components/ui/Bi'
import SplitEn from '../components/ui/SplitEn'
import PulseBreak from '../components/ui/PulseBreak'
import PlateLabel from '../components/ui/PlateLabel'
import Depth from '../components/ui/Depth'

const c = site.calling
const A = 120 / 130, F = .42, C = A / F, M = ((1 - F) / 2) * 100

export default function Calling() {
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const ctx = gsap.context(() => {
        gsap.set('.heart-art .draw', { strokeDashoffset: 1 })
        gsap.set('.q-line', { strokeDashoffset: 1 }); gsap.set('.q-label', { autoAlpha: 0, y: 6 }); gsap.set('.rx-line', { autoAlpha: 0, x: -14 })
        gsap.set('.rx-stamp', { autoAlpha: 0, scale: 2.4, rotate: -30 }); gsap.set('.rx-fade', { autoAlpha: 0, y: 14 })
        gsap.timeline({ scrollTrigger: { trigger: '.heart-plate', start: 'top 70%', once: true } })
          .to('.heart-art .draw', { strokeDashoffset: 0, duration: 2.6, stagger: .15, ease: 'power1.inOut' })
          .to('.q-line', { strokeDashoffset: 0, duration: .9, stagger: .35 }, 1.4)
          .to('.q-label', { autoAlpha: 1, y: 0, duration: .7, stagger: .35 }, 1.7)
        gsap.timeline({ scrollTrigger: { trigger: '.rx-card', start: 'top 72%', once: true } })
          .to('.rx-fade', { autoAlpha: 1, y: 0, duration: 1, stagger: .2 })
          .to('.rx-line', { autoAlpha: 1, x: 0, duration: .9, stagger: .55 }, '+=.2')
          .to('.rx-stamp', { autoAlpha: .92, scale: 1, rotate: -12, duration: .6, ease: 'back.out(2.2)' }, '+=.3')
        gsap.fromTo('.calling-steth', { yPercent: 8 }, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 1 } })
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} id="calling" className="paper-fresh relative overflow-hidden px-4 pb-32 pt-28 sm:px-8">
      <Stethoscope className="calling-steth absolute -left-6 top-24 hidden h-64 w-auto text-med/30 md:block" />
      <PulseBreak className="absolute inset-x-0 top-0" />
      <div className="relative mx-auto max-w-6xl">
        <header className="mb-14 text-center">
          <Ar v={c.title} as="h2" className="text-[clamp(2.6rem,7vw,4.6rem)] leading-tight text-walnut" />
          <SplitEn v={c.title} className="font-serif text-[clamp(1.6rem,4vw,2.5rem)] italic text-olive" />
          <Pulse live className="mx-auto mt-5 h-8 w-[min(320px,70vw)] text-med" />
          <Ar v={c.subtitle} as="p" className="hand-ar mt-3 text-2xl text-walnut" /><En v={c.subtitle} as="p" className="font-script text-3xl text-olive" />
        </header>

        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
          {/* anatomical plate */}
          <Depth><article className="plate heart-plate px-5 pb-8 pt-7 sm:px-8">
            {[['left-2 top-2', ''], ['right-2 top-2', '-scale-x-100'], ['left-2 bottom-2', '-scale-y-100'], ['right-2 bottom-2', '-scale-100']].map(([p, f]) => <Corner key={p} className={`pointer-events-none absolute h-7 w-7 text-goldDeep ${p} ${f}`} />)}
            <header className="mb-6 text-center"><PlateLabel n={1} /><Ar v={c.plate} as="h3" className="text-[1.6rem] leading-tight text-walnut" /><En v={c.plate} as="p" className="font-serif text-lg italic text-olive" /><div className="hairline mx-auto mt-3 w-2/3" /></header>
            <div className="relative mx-auto w-full sm:max-w-[640px]">
              <div className="relative mx-auto w-[60%] sm:hidden"><Heart className="heart-art beat w-full text-walnut" /></div>
              <div className="relative hidden sm:block" style={{ aspectRatio: String(C) }}>
                <div className="absolute top-0 h-full" style={{ left: `${M}%`, width: `${F * 100}%` }}>
                  <Heart className="heart-art beat h-full w-full text-walnut" />
                  {c.qualities.map((q, i) => <span key={i} aria-hidden className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_0_2px_var(--ivory)]" style={{ left: `${q.x}%`, top: `${q.y}%` }} />)}
                </div>
                <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-walnut/65" viewBox={`0 0 ${C * 100} 100`} preserveAspectRatio="none" aria-hidden>
                  {c.qualities.map((q, i) => {
                    const L = q.side === 'left', ax = (L ? M - 2 : 100 - M + 2) * C, mx = (M + q.x * F) * C
                    return <path key={i} className="q-line" pathLength={1} strokeDasharray="1" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" d={`M${ax} ${q.ty} Q${(ax + mx) / 2} ${q.ty} ${mx} ${q.y}`} />
                  })}
                </svg>
                {c.qualities.map((q, i) => (
                  <div key={i} className={`q-label absolute -translate-y-1/2 leading-tight ${q.side === 'left' ? 'text-end' : 'text-start'}`} style={{ top: `${q.ty}%`, [q.side]: 0, width: `${M - 2.5}%` }}>
                    <Ar v={q.label} as="span" className="hand-ar block text-[1.15rem] text-walnut" /><En v={q.label} as="span" className="block font-script text-[1.25rem] leading-none text-olive" />
                  </div>))}
              </div>
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-3 text-center sm:hidden">
              {c.qualities.map((q, i) => <li key={i} className="q-label border border-walnut/20 py-2"><Ar v={q.label} as="span" className="hand-ar block text-walnut" /><En v={q.label} as="span" className="block font-script text-xl text-olive" /></li>)}
            </ul>
            <Pulse live className="mx-auto mt-6 h-7 w-3/4 text-med" />
            <p className="mt-3 text-center"><Ar v={c.note} className="text-olive" /> <En v={c.note} className="italic text-olive" /></p>
          </article></Depth>

          {/* prescription */}
          <Depth max={9}><article className="rx-card paper-ivory relative mx-auto w-full max-w-[520px] rotate-[1.2deg] px-7 pb-9 pt-8 shadow-[0_28px_44px_-24px_rgba(36,28,42,.65),0_0_0_1px_rgba(58,46,54,.22)] sm:px-9">
            <div className="rx-fade flex items-start justify-between gap-4">
              <span aria-hidden className="font-serif text-6xl italic leading-none text-goldDeep">Rx</span>
              <div className="text-end"><Ar v={c.rx.title} as="h3" className="text-xl leading-snug text-walnut" /><En v={c.rx.title} as="p" className="font-serif italic leading-tight text-olive" /></div>
            </div>
            <div className="hairline rx-fade my-5" />
            <ul className="space-y-4">
              {c.rx.items.map((it, i) => (
                <li key={i} className="rx-line flex gap-3 border-b border-dashed border-walnut/20 pb-3">
                  <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />
                  <span><Ar v={it} as="span" className="hand-ar block text-[1.1rem] leading-snug text-walnut" /><En v={it} as="span" className="block font-script text-[1.3rem] leading-tight text-olive" /></span>
                </li>))}
            </ul>
            <div className="rx-fade mt-7 flex items-end justify-between">
              <div><Ar v={c.rx.sign} as="p" className="hand-ar text-walnut" /><En v={c.rx.sign} as="p" className="font-script text-2xl text-walnut/85" /></div>
              <Divider className="hidden w-24 text-goldDeep sm:block" />
            </div>
            <div aria-hidden className="rx-stamp pointer-events-none absolute -bottom-5 -right-3 grid h-28 w-28 place-items-center rounded-full border-2 border-roseDeep text-center text-roseDeep" style={{ boxShadow: 'inset 0 0 0 4px var(--ivory), inset 0 0 0 5px currentColor' }}>
              <span><Ar v={c.rx.stamp} as="span" className="hand-ar block text-xl leading-none" /><span className="mt-1 block font-serif text-xs uppercase tracking-[.2em]">{c.rx.stamp.en}</span></span>
            </div>
          </article></Depth>
        </div>
      </div>
    </section>
  )
}
