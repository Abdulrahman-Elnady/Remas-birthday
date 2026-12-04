import { useLayoutEffect, useMemo, useRef } from 'react'
import { site } from '../config/site.config'
import { gsap, MOTION_OK } from '../lib/gsap'
import { Corner, Divider } from '../components/art/Botanicals'
import { Ar, En } from '../components/ui/Bi'

const h = site.handwriting

/** A believable scribble: a wobbly cursive-ish line with small gaps like word breaks. */
function scribble(seed: number, chars: number) {
  let s = seed * 9301 + 49297; const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  const w = Math.max(60, chars * 11), mid = 18; let x = 3, d = `M${x} ${mid}`, run = 0
  while (x < w - 8) {
    const dx = 7 + r() * 5, amp = 5 + r() * 11
    d += ` Q${(x + dx / 2).toFixed(1)} ${(mid + (r() < .5 ? -amp : amp)).toFixed(1)} ${(x + dx).toFixed(1)} ${(mid + (r() - .5) * 8).toFixed(1)}`
    x += dx; run++
    if (run > 4 + (r() * 4 | 0)) { x += 8; d += ` M${x.toFixed(1)} ${mid}`; run = 0 }   // a gap between "words"
  }
  return { d, w }
}

/** "Doctor's handwriting": every line starts as an unreadable scribble and sharpens into the wish, driven by scrolling. */
export default function Handwriting() {
  const root = useRef<HTMLElement>(null)
  const slip = useRef<HTMLDivElement>(null)
  const scribbles = useMemo(() => h.lines.map((l, i) => scribble(i + 3, (l.en || l.ar).length)), [])

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const ctx = gsap.context(() => {
        gsap.set('.rx-scribble', { opacity: 1 })
        gsap.set('.rx-text', { opacity: 0, filter: 'blur(7px)' })
        gsap.set(['.rx-extra', '.rx-stamp'], { autoAlpha: 0, y: 10 })
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: slip.current, start: 'top 82%', end: 'bottom 48%', scrub: .8 } })
        const n = h.lines.length
        for (let i = 0; i < n; i++) {
          tl.to(`.rx-scribble-${i}`, { opacity: 0, scaleX: 1.03, ease: 'sine.inOut', duration: 1.1 }, i * .9 + .15)
            .to(`.rx-text-${i}`, { opacity: 1, filter: 'blur(0px)', ease: 'sine.inOut', duration: 1.1 }, i * .9)
        }
        tl.to('.rx-extra', { autoAlpha: 1, y: 0, duration: .6, stagger: .3 }, n * .9 + .1)
          .to('.rx-stamp', { autoAlpha: 1, y: 0, duration: .5 }, '>')
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} id="handwriting" className="paper relative overflow-hidden px-4 pb-24 pt-24 sm:px-8">
      <div className="mx-auto max-w-md text-center">
        <Ar v={h.title} as="h2" className="text-[clamp(2.2rem,6vw,3.2rem)] leading-tight text-walnut" />
        <En v={h.title} as="h2" className="font-serif text-[clamp(1.8rem,5vw,2.6rem)] italic text-olive" />
        <En v={h.intro} as="p" className="mt-2 italic text-olive" />
        <Divider className="mx-auto my-5 w-36 text-goldDeep" />

        <div ref={slip} className="relative mx-auto bg-[#FBF7EE] px-6 pb-8 pt-6 text-start shadow-[0_26px_40px_-24px_rgba(58,46,54,.55),0_0_0_1px_rgba(182,154,105,.55)]" style={{ transform: 'rotate(-.8deg)' }}>
          <Corner className="pointer-events-none absolute left-1.5 top-1.5 h-5 w-5 text-goldDeep" /><Corner className="pointer-events-none absolute right-1.5 top-1.5 h-5 w-5 -scale-x-100 text-goldDeep" />
          <div className="flex items-center justify-between border-b border-walnut/25 pb-2">
            <span aria-hidden className="font-serif text-5xl italic leading-none text-medDeep">Rx</span>
            <span className="text-[.65rem] uppercase tracking-[.28em] text-medDeep">Remas Medical Center</span>
          </div>
          <ul className="mt-4 space-y-2">
            {h.lines.map((l, i) => {
              const sc = scribbles[i], txt = l.en || l.ar, isAr = !l.en
              return (
                <li key={i} className="relative min-h-[2.6rem]">
                  {isAr
                    ? <Ar v={l} as="p" className={`rx-text rx-text-${i} hand-ar text-2xl leading-[2.2rem] text-walnut`} />
                    : <p className={`rx-text rx-text-${i} font-script text-[1.65rem] leading-[2.2rem] text-walnut`}>{l.en}</p>}
                  {/* the scribble that hides the words; hidden by default, so with no animation the wish is simply readable */}
                  <svg aria-hidden viewBox={`0 0 ${sc.w} 36`} preserveAspectRatio="none" className={`rx-scribble rx-scribble-${i} pointer-events-none absolute start-0 top-0 h-[2.2rem] opacity-0`} style={{ width: `min(100%, ${(txt.length * 0.62).toFixed(1)}em)`, transformOrigin: 'left center' }}>
                    <path d={sc.d} fill="none" stroke="#3A2E36" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity=".85" />
                  </svg>
                  {l.en && l.ar && <Ar v={l} as="p" className="rx-extra hand-ar text-lg leading-snug text-lilacDeep" />}
                </li>)
            })}
          </ul>
          {h.sign.en && <p className="rx-extra mt-5 border-t border-dashed border-walnut/30 pt-3 text-center font-script text-xl text-olive">{h.sign.en}</p>}
          <div aria-hidden className="rx-stamp absolute -bottom-3 -right-2 grid -rotate-6 place-items-center border-[3px] border-double border-roseDeep bg-[#FBF7EE]/90 px-3 py-1 font-serif text-base font-medium uppercase tracking-[.14em] text-roseDeep">
            {h.decoded.en}{h.decoded.ar && <span lang="ar" dir="rtl" className="ar text-sm normal-case tracking-normal">{h.decoded.ar}</span>}
          </div>
        </div>
      </div>
    </section>
  )
}
