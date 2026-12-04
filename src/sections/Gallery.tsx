import { useLayoutEffect, useRef, useState } from 'react'
import { site } from '../config/site.config'
import { gsap, MOTION_OK } from '../lib/gsap'
import { asset } from '../lib/utils'
import Lightbox from '../components/ui/Lightbox'
import { Divider } from '../components/art/Botanicals'
import { Ar, En } from '../components/ui/Bi'
import SplitEn from '../components/ui/SplitEn'


export default function Gallery() {
  const root = useRef<HTMLElement>(null), track = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const g = site.gallery

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const ctx = gsap.context(() => {
        const dist = () => Math.max(0, track.current!.scrollWidth - window.innerWidth)
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.gal-stage', start: 'top top', end: () => '+=' + dist() * 1.15, pin: true, scrub: .9, anticipatePin: 1, invalidateOnRefresh: true } })
        tl.to(track.current, { x: () => -dist() }, 0)
        tl.fromTo('.gal-bar', { scaleX: 0 }, { scaleX: 1 }, 0)
        gsap.utils.toArray<HTMLElement>('.pola3d').forEach(el => gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, containerAnimation: tl, start: 'left right', end: 'right left', scrub: true } })
          .fromTo(el, { rotationY: 44, scale: .86, transformPerspective: 900 }, { rotationY: 0, scale: 1.05 }).to(el, { rotationY: -44, scale: .86 }))
        gsap.utils.toArray<HTMLElement>('.polaroid img').forEach(img =>
          gsap.fromTo(img, { filter: 'sepia(.75) saturate(.6) contrast(.85)' }, { filter: 'sepia(0) saturate(1) contrast(1)', ease: 'none', scrollTrigger: { trigger: img, containerAnimation: tl, start: 'left 85%', end: 'left 40%', scrub: true } }))
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} id="memories" className="paper relative">
      <div className="gal-stage relative flex h-[100svh] flex-col justify-center overflow-hidden">
        <header className="px-6 pb-6 text-center sm:pb-10">
          <Ar v={g.title} as="h2" className="text-[clamp(2rem,5vw,3.2rem)] leading-tight text-walnut" /><SplitEn v={g.title} className="font-serif text-[clamp(1.4rem,3.4vw,2.1rem)] italic text-olive" />
          <Divider className="mx-auto mt-3 w-36 text-goldDeep" />
        </header>
        <div className="overflow-x-auto motion-safe:overflow-visible no-scrollbar">
          <div ref={track} className="flex w-max items-center gap-8 px-[8vw] py-6 sm:gap-14 sm:px-[12vw]">
            {g.items.map((p, i) => (
              <div key={p.src} className="pola3d shrink-0">
              <button onClick={() => setOpen(i)} aria-label={p.caption.en || p.caption.ar}
                className="polaroid group relative block w-[clamp(210px,60vw,300px)] bg-[#FFFDF8] p-3 pb-4 text-center shadow-[0_22px_30px_-18px_rgba(36,28,42,.65),0_2px_4px_rgba(36,28,42,.25)] transition duration-700 ease-out [transform:rotate(var(--tilt))_translateY(var(--dy))] hover:z-10 hover:[transform:rotate(0deg)_translateY(-10px)] focus-visible:[transform:rotate(0deg)]"
                style={{ ['--tilt' as string]: `${p.tilt ?? 0}deg`, ['--dy' as string]: `${i % 2 ? 18 : -10}px` }}>
                <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[-3deg] bg-lilac/70 shadow-[0_1px_2px_rgba(0,0,0,.15)] backdrop-blur-[1px]" />
                <div className="aspect-[1/1.05] overflow-hidden bg-parchment shadow-[inset_0_0_0_1px_rgba(58,46,54,.2)]">
                  <img src={asset(p.src)} alt="" loading="lazy" decoding="async" width={400} height={420} draggable={false} className="h-full w-full object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-[1.08]" />
                </div>
                <div className="mt-3 min-h-[3.6rem]">
                  <Ar v={p.caption} as="p" className="hand-ar text-lg leading-tight text-walnut" /><En v={p.caption} as="p" className="font-script text-[1.35rem] leading-tight text-walnut/80" />
                </div>
              </button></div>))}
          </div>
        </div>
        <div aria-hidden className="mx-auto mt-6 hidden h-px w-40 origin-left bg-gold/30 motion-safe:block"><div className="gal-bar h-full origin-left bg-gold" /></div>
      </div>
      <Lightbox items={g.items} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
    </section>
  )
}
