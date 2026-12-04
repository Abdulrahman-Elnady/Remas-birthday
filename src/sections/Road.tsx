import { useLayoutEffect, useRef } from 'react'
import { BookOpen, GraduationCap, PenLine, Sparkles, Stethoscope } from 'lucide-react'
import { site } from '../config/site.config'
import { gsap, ScrollTrigger, MOTION_OK } from '../lib/gsap'
import { confetti } from '../lib/confetti'
import { Divider } from '../components/art/Botanicals'
import { Ar, En } from '../components/ui/Bi'
import SplitEn from '../components/ui/SplitEn'
import PulseBreak from '../components/ui/PulseBreak'

const r = site.road
const icon: Record<string, JSX.Element> = { dream: <Sparkles size={22} />, study: <BookOpen size={22} />, exam: <PenLine size={22} />, train: <Stethoscope size={22} />, doctor: <GraduationCap size={24} /> }
const N = r.stops.length, H = 1000
/** An ECG-style road: a straight line that spikes at every stop. */
const road = (() => {
  let d = 'M40 0'
  r.stops.forEach((_, i) => { const y = (H * (i + .5)) / N; d += ` L40 ${y - 56} L54 ${y - 40} L26 ${y - 12} L58 ${y + 10} L36 ${y + 30} L40 ${y + 44}` })
  return d + ` L40 ${H}`
})()

export default function Road() {
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const ctx = gsap.context(() => {
        gsap.set('.road-line', { strokeDashoffset: 1 })
        const path = root.current!.querySelector<SVGPathElement>('.road-line')!, dot = root.current!.querySelector<HTMLElement>('.road-dot')!
        const place = (p: number) => { if (typeof path.getTotalLength !== 'function') return; const pt = path.getPointAtLength(path.getTotalLength() * p); dot.style.left = `${(pt.x / 80) * 100}%`; dot.style.top = `${(pt.y / H) * 100}%`; dot.style.opacity = p > .005 && p < .995 ? '1' : '0' }
        place(0)
        gsap.to('.road-line', { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.road-list', start: 'top 62%', end: 'bottom 62%', scrub: .6, onUpdate: self => place(self.progress) } })
        gsap.utils.toArray<HTMLElement>('.stop').forEach((el, i) => {
          const L = i % 2 === 0
          gsap.set(el, { autoAlpha: 0, x: window.innerWidth > 767 ? (L ? -40 : 40) : 24 })
          gsap.to(el, { autoAlpha: 1, x: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 72%', once: true,
            onEnter: () => { if (i === N - 1) setTimeout(confetti, 500) } } })
        })
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} id="road" className="paper-fresh relative overflow-hidden px-5 pb-28 pt-28">
      <PulseBreak className="absolute inset-x-0 top-0" />
      <div className="mx-auto max-w-4xl">
        <header className="mb-14 text-center">
          <Ar v={r.title} as="h2" className="text-[clamp(2.4rem,6.4vw,4.2rem)] leading-tight text-walnut" /><SplitEn v={r.title} className="font-serif text-[clamp(1.6rem,4vw,2.6rem)] italic text-olive" />
          <Divider className="mx-auto my-5 w-44 text-goldDeep" />
          <Ar v={r.intro} as="p" className="mx-auto max-w-[34ch] text-lg text-walnut" /><En v={r.intro} as="p" className="mx-auto mt-1 max-w-[46ch] italic text-olive" />
        </header>
        <div className="road-list relative">
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-14 text-med md:left-1/2 md:w-20 md:-translate-x-1/2"><span className="road-dot absolute z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lilac opacity-0 shadow-[0_0_0_4px_rgba(185,163,207,.35),0_0_18px_8px_rgba(185,163,207,.65)]" />
          <svg className="h-full w-full overflow-visible" viewBox={`0 0 80 ${H}`} preserveAspectRatio="none">
            <path d={road} pathLength={1} strokeDasharray="1" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".28" vectorEffect="non-scaling-stroke" />
            <path d={road} className="road-line" pathLength={1} strokeDasharray="1" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg></div>
          <ol>
            {r.stops.map((s, i) => {
              const L = i % 2 === 0, last = i === N - 1
              return (
                <li key={i} className="grid min-h-[210px] items-center py-6 md:grid-cols-2">
                  <div className={`stop pl-[4.5rem] text-left md:pl-0 ${L ? 'md:col-start-1 md:pr-16 md:text-right' : 'md:col-start-2 md:pl-16 md:text-left'}`}>
                    <span className={`mb-3 grid h-12 w-12 place-items-center rounded-full border ${last ? 'border-lilacDeep bg-lilac/40 text-lilacDeep' : 'border-med bg-med/15 text-medDeep'} ${L ? 'md:ml-auto' : ''}`}>{icon[s.icon]}</span>
                    <Ar keep={last} v={s.title} as="h3" className={`${last ? 'text-4xl text-lilacDeep' : 'text-2xl text-walnut'} leading-tight ${L ? 'md:!text-right' : '!text-left'} !text-left`} />
                    <En v={s.title} as="p" className={`${last ? 'font-script text-4xl text-lilacDeep' : 'font-serif text-xl italic text-olive'}`} />
                    <Ar v={s.text} as="p" className={`mt-2 text-lg text-walnut ${L ? 'md:!text-right' : ''} !text-left`} /><En v={s.text} as="p" className="italic text-walnut/75" />
                  </div>
                </li>)
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
