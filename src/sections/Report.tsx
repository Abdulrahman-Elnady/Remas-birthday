import { useLayoutEffect, useRef } from 'react'
import { site } from '../config/site.config'
import { gsap, MOTION_OK } from '../lib/gsap'
import Vitals from '../components/ui/Vitals'
import PlateLabel from '../components/ui/PlateLabel'
import Depth from '../components/ui/Depth'
import IdCard from '../components/ui/IdCard'
import { Corner } from '../components/art/Botanicals'
import { Ar, En, arabicOn } from '../components/ui/Bi'
import SplitEn from '../components/ui/SplitEn'


const r = site.report

export default function Report() {
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const ctx = gsap.context(() => {
        gsap.set('.rp-row', { autoAlpha: 0, x: -16 }); document.querySelectorAll('.rp-num').forEach(el => { el.textContent = '0' }); gsap.set('.rp-bar', { scaleX: 0 }); gsap.set('.rp-tick', { scale: 0 }); gsap.set('.rp-fade', { autoAlpha: 0, y: 12 })
        gsap.timeline({ scrollTrigger: { trigger: '.rp-card', start: 'top 72%', once: true } })
          .to('.rp-fade', { autoAlpha: 1, y: 0, duration: .9, stagger: .15 })
          .to('.rp-row', { autoAlpha: 1, x: 0, duration: .8, stagger: .45 }, '+=.1')
          .to('.rp-bar', { scaleX: 1, duration: 1.4, stagger: .35, ease: 'power2.out' }, '+=.1')
          .add(() => { document.querySelectorAll<HTMLElement>('.rp-num').forEach((el, k) => { const o = { v: 0 }; gsap.to(o, { v: +(el.dataset.v || 100), duration: 1.4, delay: k * .35, ease: 'power2.out', onUpdate: () => { el.textContent = String(Math.round(o.v)) } }) }) }, '<')
          .to('.rp-tick', { scale: 1, duration: .5, stagger: .35, ease: 'back.out(3)' }, '<+=.6')
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} id="report" className="paper-fresh relative overflow-hidden px-4 pb-28 pt-24 sm:px-8">
      <div className="mx-auto grid max-w-5xl items-start gap-10 md:grid-cols-[250px_1fr]">
        <aside className="rp-fade md:sticky md:top-24"><Vitals /><div className="mt-8"><IdCard /></div></aside>
        <Depth><article className="rp-card relative bg-[#FBF7EE] px-6 pb-9 pt-8 text-walnut shadow-[0_28px_44px_-26px_rgba(36,28,42,.6),0_0_0_1px_rgba(58,46,54,.22)] sm:px-10"
          style={{ backgroundImage: 'linear-gradient(rgba(125,163,155,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(125,163,155,.12) 1px, transparent 1px)', backgroundSize: '22px 22px' }}>
          {[['left-2 top-2', ''], ['right-2 top-2', '-scale-x-100'], ['left-2 bottom-2', '-scale-y-100'], ['right-2 bottom-2', '-scale-100']].map(([p, f]) => <Corner key={p} className={`pointer-events-none absolute h-6 w-6 text-medDeep ${p} ${f}`} />)}
          <header className="rp-fade mb-6 text-center">
            <div aria-hidden className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full border border-med text-medDeep"><span className="relative block h-5 w-5"><span className="absolute left-1/2 top-0 h-full w-1.5 -translate-x-1/2 bg-med" /><span className="absolute left-0 top-1/2 h-1.5 w-full -translate-y-1/2 bg-med" /></span></div>
            <PlateLabel n={2} />
            <Ar v={r.clinic} as="p" className="text-lg text-medDeep" /><En v={r.clinic} as="p" className="font-serif italic text-medDeep" />
            <Ar v={r.title} as="h2" className="mt-3 text-3xl leading-tight sm:text-4xl" /><SplitEn v={r.title} className="font-serif text-xl italic text-olive sm:text-2xl" />
          </header>
          <dl className="space-y-3">
            {r.fields.map((f, i) => (
              <div key={i} className="rp-row grid gap-x-4 border-b border-walnut/20 pb-2 sm:grid-cols-[9rem_1fr]">
                <dt><Ar v={f.label} as="span" className="block text-medDeep" /><En v={f.label} as="span" className="block text-sm italic text-olive" /></dt>
                <dd><Ar v={f.value} as="span" className="hand-ar block text-[1.15rem] leading-snug" /><En v={f.value} as="span" className="block font-script text-[1.35rem] leading-tight text-walnut/85" /></dd>
              </div>))}
          </dl>
          <div className="mt-8">
            <h3 className="rp-fade mb-4 flex items-baseline gap-3"><Ar v={r.labsTitle} className="text-xl text-medDeep" /><En v={r.labsTitle} className="font-serif italic text-olive" /></h3>
            <ul className="space-y-4" dir="ltr">
              {r.labs.map((l, i) => (
                <li key={i} className="rp-row">
                  <div className="mb-1 flex items-baseline justify-between gap-3">
                    <span className="flex items-baseline gap-2"><En v={l.name} className="font-serif" /><Ar v={l.name} className="text-sm text-olive" /></span>
                    <span className="flex items-center gap-2 text-sm text-medDeep"><span className="font-mono"><span className="rp-num" data-v={l.value}>{l.value}</span>%</span><span>{r.verdict.en}{arabicOn() && <> · <Ar v={r.verdict} /></>}</span>
                      <span aria-hidden className="rp-tick grid h-5 w-5 place-items-center rounded-full bg-med text-xs text-ivory">✓</span></span>
                  </div>
                  <div className="h-2 overflow-hidden bg-med/15"><div className="rp-bar h-full origin-left bg-gradient-to-r from-med to-[#8fc3b9]" style={{ width: `${l.value}%` }} /></div>
                </li>))}
            </ul>
          </div>
          <div className="rp-fade mt-9 border-t border-dashed border-walnut/30 pt-5 text-center">
            <Ar v={r.note} as="p" className="hand-ar text-lg" /><En v={r.note} as="p" className="font-script text-2xl text-olive" />
            <Ar v={r.sign} as="p" className="mt-4 text-sm text-walnut/80" /><En v={r.sign} as="p" className="text-sm italic text-walnut/70" />
          </div>
        </article></Depth>
      </div>
    </section>
  )
}
