import { useLayoutEffect, useRef } from 'react'
import { site } from '../config/site.config'
import { gsap, ScrollTrigger, MOTION_OK } from '../lib/gsap'
import { Divider } from '../components/art/Botanicals'
import { Ar, En } from '../components/ui/Bi'

const w = site.wishes
const tilt = [-1.6, 1.2, -.8, 1.8, -1.2, .9]
const tint = ['#F6EEFA', '#FFF4EF', '#EEF5F3']

/** Family wishes wall. Hidden until you add messages in the config. */
export default function Wishes() {
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (!w.items.length) return
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const ctx = gsap.context(() => {
        gsap.set('.wish', { autoAlpha: 0, y: 40, rotate: 0 })
        ScrollTrigger.batch('.wish', { start: 'top 90%', once: true, onEnter: els => gsap.to(els, { autoAlpha: 1, y: 0, rotate: (i: number) => tilt[i % tilt.length], duration: 1.1, stagger: .18, ease: 'power3.out' }) })
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])
  if (!w.items.length) return null
  return (
    <section ref={root} id="wishes" className="paper relative overflow-hidden px-5 pb-28 pt-24">
      <div className="mx-auto max-w-5xl">
        <header className="mb-12 text-center">
          <Ar v={w.title} as="h2" className="text-[clamp(2.2rem,6vw,3.8rem)] leading-tight text-walnut" /><En v={w.title} as="p" className="font-serif text-[clamp(1.5rem,4vw,2.4rem)] italic text-olive" />
          <Divider className="mx-auto my-4 w-40 text-goldDeep" />
          <Ar v={w.intro} as="p" className="text-lg text-walnut" /><En v={w.intro} as="p" className="italic text-olive" />
        </header>
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {w.items.map((it, i) => (
            <li key={i} className="wish relative px-6 pb-6 pt-9 shadow-[0_20px_28px_-18px_rgba(36,28,42,.6),0_0_0_1px_rgba(58,46,54,.14)]" style={{ background: tint[i % tint.length], transform: `rotate(${tilt[i % tilt.length]}deg)` }}>
              <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-2 bg-lilac/70" />
              <Ar v={it.text} as="p" className="hand-ar text-[1.15rem] leading-[1.9] text-walnut" /><En v={it.text} as="p" className="mt-1 font-script text-[1.4rem] leading-tight text-walnut/85" />
              <div className="mt-4 border-t border-dashed border-walnut/25 pt-3 text-sm text-lilacDeep"><Ar v={it.from} className="hand-ar" /> <En v={it.from} className="italic" /></div>
            </li>))}
        </ul>
      </div>
    </section>
  )
}
