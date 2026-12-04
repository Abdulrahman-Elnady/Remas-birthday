import { useLayoutEffect, useRef } from 'react'
import { site } from '../config/site.config'
import { gsap, MOTION_OK } from '../lib/gsap'
import { asset } from '../lib/utils'
import Frame from '../components/ui/Frame'
import { Sprig, Corner, Divider, Asclepius, Heart } from '../components/art/Botanicals'
import { Ar, En } from '../components/ui/Bi'


/** Pinned scene: the frame opens like a book, and the photograph "develops" into color. */
export default function Developing() {
  const root = useRef<HTMLElement>(null)
  const c = site.bookScene
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const ctx = gsap.context(() => {
        gsap.set('.door', { autoAlpha: 1 })
        gsap.set('.dev-img', { filter: 'sepia(1) grayscale(.7) contrast(.5) brightness(1.2) blur(4px)' })
        gsap.set('.dev-note', { autoAlpha: 0, y: 10 })
        gsap.set('.dev-text', { autoAlpha: 0, y: 16 })
        gsap.set('.door-art .draw', { strokeDashoffset: 1 })
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: '+=210%', pin: true, scrub: .8, anticipatePin: 1 } })
        tl.to('.door-art .draw', { strokeDashoffset: 0, duration: .8, stagger: .05 })
          .to('.door-l', { rotateY: -112, duration: 1.4, ease: 'power2.inOut' }, '+=.1')
          .to('.door-r', { rotateY: 112, duration: 1.4, ease: 'power2.inOut' }, '<')
          .to('.door', { autoAlpha: 0, duration: .2 }, '-=.15')
          .to('.dev-img', { filter: 'sepia(0) grayscale(0) contrast(1) brightness(1) blur(0px)', duration: 2 }, '-=.9')
          .to('.dev-text', { autoAlpha: 1, y: 0, duration: .6 }, '-=1')
          .to('.dev-note', { autoAlpha: 1, y: 0, stagger: .55, duration: .5 }, '-=.2')
          .to({}, { duration: .5 })
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} className="paper relative flex min-h-[100svh] items-center justify-center overflow-hidden px-6 py-16">
      <Sprig className="absolute -right-10 top-4 h-[70%] w-auto rotate-12 text-lilac/60" />
      <div className="relative z-10 grid w-full max-w-5xl items-center gap-10 md:grid-cols-[1fr_auto_1fr]">
        <div className="dev-text order-2 text-center md:order-1 md:text-end">
          <Ar v={c.title} as="h2" className="text-3xl text-walnut" />
          <En v={c.title} as="p" className="font-serif text-xl italic text-olive" />
          <Divider className="mx-auto my-4 w-40 text-goldDeep md:ms-auto md:me-0" />
          <Ar v={c.text} as="p" className="mx-auto max-w-[34ch] text-lg text-walnut md:ms-auto md:me-0" /><En v={c.text} as="p" className="mx-auto mt-1 max-w-[34ch] italic text-olive md:ms-auto md:me-0" />
        </div>

        <div className="order-1 md:order-2" style={{ perspective: 1400 }}>
          <div className="relative">
            <Frame style={{ width: 'min(64vw, 300px)' }} className="sm:!w-[min(30vw,340px)]">
              <div className="aspect-[498/863] w-full overflow-hidden bg-parchment">
                <img src={asset(site.hero.portrait)} alt="" width={996} height={1726} loading="lazy" className="dev-img h-full w-full object-cover" />
              </div>
            </Frame>
            {(['l', 'r'] as const).map(s => (
              <div key={s} aria-hidden className={`door door-${s} pointer-events-none absolute top-0 h-full w-1/2 ${s === 'l' ? 'left-0' : 'right-0'}`}
                style={{ transformOrigin: s === 'l' ? 'left center' : 'right center', backfaceVisibility: 'hidden', opacity: 0, visibility: 'hidden' }}>
                <div className="door-art relative h-full w-full text-goldDeep" style={{ background: 'linear-gradient(135deg,#4F4059,#2E2434)', boxShadow: 'inset 0 0 0 1px rgba(182,154,105,.6), inset 0 0 0 7px rgba(0,0,0,.2), inset 0 0 0 8px rgba(182,154,105,.5)', backgroundImage: 'linear-gradient(135deg,#4F4059,#2E2434), var(--grain)', backgroundBlendMode: 'multiply' }}>
                  <Corner className={`absolute h-8 w-8 ${s === 'l' ? 'left-3 top-3' : 'right-3 top-3 -scale-x-100'}`} />
                  <Corner className={`absolute h-8 w-8 ${s === 'l' ? 'bottom-3 left-3 -scale-y-100' : 'bottom-3 right-3 -scale-100'}`} />
                  {s === 'l' ? <Asclepius className="absolute right-[12%] top-[14%] h-[72%] w-auto text-medLight" /> : <Heart className="absolute left-[12%] top-[28%] h-auto w-[62%] text-medLight" />}
                </div>
              </div>))}
          </div>
        </div>

        <ul className="order-3 flex flex-wrap justify-center gap-x-6 gap-y-3 md:flex-col md:items-start md:gap-6">
          {c.notes.map((n, i) => (
            <li key={i} className="dev-note flex items-baseline gap-3" style={{ marginInlineStart: `${(i % 2) * 18}px` }}>
              <span aria-hidden className="h-px w-6 bg-gold" />
              <span><Ar v={n} className="hand-ar text-xl text-walnut" /><En v={n} as="span" className="font-script text-3xl text-walnut" /></span>
            </li>))}
        </ul>
      </div>
    </section>
  )
}
