import { useLayoutEffect, useRef } from 'react'
import { motion, useMotionValue, useMotionValueEvent, useSpring, useTransform } from 'framer-motion'
import { gyro } from '../lib/gyro'
import { ChevronDown } from 'lucide-react'
import { site } from '../config/site.config'
import { gsap, MOTION_OK } from '../lib/gsap'
import { asset } from '../lib/utils'
import Frame from '../components/ui/Frame'
import Particles from '../components/ui/Particles'
import { Branch, Bloom, Sprig, Pulse, Stethoscope } from '../components/art/Botanicals'
import { Ar, En } from '../components/ui/Bi'
import Vitals from '../components/ui/Vitals'

export default function Hero({ entered }: { entered: boolean }) {
  const root = useRef<HTMLElement>(null)
  const tx = useSpring(useMotionValue(0), { stiffness: 90, damping: 16 }), ty = useSpring(useMotionValue(0), { stiffness: 90, damping: 16 })
  const h = site.hero
  const sm = site.smile
  const twoPhotos = !!sm.neutral && !!sm.smiling   // real neutral-to-smile crossfade, otherwise the light warms around the one portrait
  const base = sm.neutral || h.portrait
  const line = twoPhotos ? sm.line : sm.lineLight
  const mx = useSpring(useMotionValue(.5), { stiffness: 60, damping: 20 }), my = useSpring(useMotionValue(.4), { stiffness: 60, damping: 20 })
  useMotionValueEvent(gyro.x, 'change', v => { if (gyro.active) { mx.set(.5 + v * .45); ty.set(v * 12) } })
  useMotionValueEvent(gyro.y, 'change', v => { if (gyro.active) { my.set(.4 + v * .4); tx.set(-v * 9) } })
  const spot = useTransform([mx, my], ([x, y]) => `radial-gradient(520px circle at ${(x as number) * 100}% ${(y as number) * 100}%, rgba(255,244,220,.55), transparent 62%)`)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const ctx = gsap.context(() => {
        const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: .8 }
        gsap.to('.hero-img', { yPercent: 7, scale: 1.06, ease: 'none', scrollTrigger: st })
        gsap.to('.hero-frame', { yPercent: -6, rotationY: -13, rotationX: 5, transformPerspective: 1000, ease: 'none', scrollTrigger: st })
        gsap.utils.toArray<HTMLElement>('.hero-flora').forEach((el, i) =>
          gsap.to(el, { yPercent: -30 - i * 25, rotate: (i % 2 ? 1 : -1) * 14, ease: 'none', scrollTrigger: st }))
        gsap.to('.hero-copy', { yPercent: -12, opacity: .2, ease: 'none', scrollTrigger: { ...st, start: '20% top' } })
        // the smile unfolding: finishes while the hero is still on screen, so she sees the end of it
        gsap.set(['.hero-glow', '.hero-sweep'], { opacity: 0 })
        gsap.set('.hero-line', { autoAlpha: 0, y: 14, filter: 'blur(6px)' })
        const warm = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom 60%', scrub: .9 } })
        if (twoPhotos) {
          gsap.set('.hero-b', { opacity: 0 })
          warm.to('.hero-b', { opacity: 1, ease: 'sine.inOut', duration: 2.6 }, .2)
        } else {
          gsap.set('.hero-img', { filter: 'brightness(.92) saturate(.85)' })
          gsap.set('.hero-sweep', { xPercent: -14 })
          warm.to('.hero-img', { filter: 'brightness(1.03) saturate(1.06)', ease: 'sine.inOut', duration: 2.6 }, .2)
            .to('.hero-sweep', { opacity: 1, xPercent: 0, ease: 'sine.inOut', duration: 2.6 }, .2)
        }
        warm.to('.hero-glow', { opacity: 1, ease: 'sine.inOut', duration: 3 }, 0)
          .to('.hero-line', { autoAlpha: 1, y: 0, filter: 'blur(0px)', ease: 'power2.out', duration: .9 }, 2.4)
          .to({}, { duration: .4 })
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [twoPhotos])

  const ease = [.22, 1, .36, 1] as const
  const words = h.title.en.split(' ')
  return (
    <section ref={root} className="paper relative flex min-h-[100svh] items-center overflow-hidden px-6 py-24 sm:px-10"
      onMouseMove={e => { const r = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; mx.set(x); my.set(y); tx.set((.5 - y) * 9); ty.set((x - .5) * 11) }}
      onMouseLeave={() => { tx.set(0); ty.set(0) }}>
      <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 45%, rgba(58,46,54,.28) 100%)' }} />
      <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 88% 8%, rgba(201,181,211,.5), transparent 55%), radial-gradient(ellipse at 6% 96%, rgba(227,179,164,.28), transparent 50%)' }} />
      <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: spot }} />
      <Particles kind="med" density={.6} className="opacity-70" />
      <Sprig className="hero-flora absolute -left-4 bottom-0 h-[52%] w-auto text-med/40" />
      <Stethoscope className="hero-flora absolute right-[4%] top-[6%] h-36 w-auto text-med/40 sm:h-60" />
      <Bloom className="hero-flora absolute bottom-[10%] right-[6%] w-20 text-lilacDeep/40 sm:w-28" />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 md:grid-cols-[1.05fr_.95fr] md:gap-16">
        <div className="hero-copy order-2 text-center md:order-1 md:text-start">
          <motion.p initial={{ opacity: 0 }} animate={entered ? { opacity: 1 } : {}} transition={{ duration: 1.6, delay: 1.6 }} className="mb-6 font-serif text-lg italic text-walnut/75">
            {h.intro.en}
            <Ar v={h.intro} as="span" className="mt-1 block text-base not-italic" />
          </motion.p>
          <h1 className="font-serif text-[clamp(2.6rem,7.4vw,5.6rem)] font-medium italic leading-[1.02] text-walnut">
            <span className="sr-only">{h.title.en}</span>
            {words.map((w, i) => (
              <span key={i} aria-hidden className="mr-[.22em] inline-block overflow-hidden align-bottom">
                <motion.span className="inline-block" initial={{ y: '110%' }} animate={entered ? { y: 0 } : {}} transition={{ duration: 1.3, delay: 1.1 + i * .13, ease }}>{w}</motion.span>
              </span>))}
          </h1>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={entered ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1.4, delay: 2, ease }}>
            <div className="mx-auto mt-6 flex max-w-xs items-center gap-3 text-med md:mx-0"><span aria-hidden className="font-serif text-4xl italic">Rx</span><Pulse live className="h-7 flex-1" /></div>
            <Ar v={h.doctor} as="p" className="hand-ar mt-2 text-xl text-walnut" /><En v={h.doctor} as="p" className="font-script text-2xl text-olive" />
            <Ar keep v={h.title} as="p" className="mt-4 text-[clamp(1.6rem,3.6vw,2.6rem)] text-walnut" />
            <Ar keep v={h.subtitle} as="p" className="mx-auto mt-4 max-w-[30ch] text-lg text-olive md:mx-0 md:me-auto md:ms-0" />
            {site.name.en || site.name.ar ? <p className="mt-6 font-script text-3xl text-walnut/80"><En v={site.name} /> <Ar v={site.name} className="hand-ar text-2xl" /></p> : null}
            <Vitals className="mx-auto mt-8 w-[min(100%,260px)] md:mx-0" />
          </motion.div>
        </div>

        <motion.div className="relative order-1 flex flex-col items-center md:order-2" initial={{ opacity: 0 }} animate={entered ? { opacity: 1 } : {}} transition={{ duration: .6 }}>
          <div aria-hidden className="hero-glow pointer-events-none absolute left-1/2 top-[42%] h-[110%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'radial-gradient(circle, rgba(232,183,170,.38) 0%, rgba(185,163,207,.22) 40%, transparent 68%)' }} />
          <motion.div className="hero-frame relative" initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={entered ? { clipPath: 'inset(0% 0 0 0)' } : {}} transition={{ duration: 2, delay: .5, ease: [.76, 0, .24, 1] }}>
            <motion.div style={{ rotateX: tx, rotateY: ty, transformPerspective: 900 }}><Frame style={{ width: 'min(74vw, 340px)' }} className="md:!w-[min(34vw,430px)]">
              <div className="shine relative aspect-[498/863] w-full overflow-hidden bg-parchment">
                <motion.div className="h-full w-full" initial={{ scale: 1.25 }} animate={entered ? { scale: 1 } : {}} transition={{ duration: 3, delay: .5, ease }}>
                  <div className="relative h-full w-full">
                    <img src={asset(base)} alt="Her portrait" width={996} height={1726} className="hero-img hero-a h-full w-full scale-100 object-cover" style={{ objectPosition: sm.focus }} {...{ fetchpriority: "high" } as object} />
                    {twoPhotos && <img src={asset(sm.smiling)} alt="Her portrait, smiling" width={996} height={1726} decoding="async" className="hero-img hero-b absolute inset-0 h-full w-full scale-100 object-cover" style={{ objectPosition: sm.focus }} />}
                  </div>
                </motion.div>
                {!twoPhotos && <div aria-hidden className="hero-sweep pointer-events-none absolute -inset-[12%] mix-blend-soft-light" style={{ background: 'radial-gradient(60% 48% at 52% 38%, rgba(255,214,168,.6), rgba(255,214,168,0) 72%)' }} />}
                <motion.div aria-hidden className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: spot }} />
              </div>
            </Frame></motion.div>
          </motion.div>
          <div className="hero-line relative mx-auto mt-7 max-w-[30ch] text-center">
            <En v={line} as="p" className="font-serif text-[1.08rem] italic leading-snug text-walnut" />
            <Ar v={line} as="p" className="mt-1.5 text-base leading-relaxed text-lilacDeep" />
          </div>
        </motion.div>
      </div>
      <motion.div initial={{ opacity: 0 }} animate={entered ? { opacity: 1 } : {}} transition={{ delay: 3.2, duration: 1.4 }} aria-hidden className="absolute bottom-6 left-1/2 -translate-x-1/2 text-walnut/60">
        <ChevronDown className="animate-bounce" size={22} />
      </motion.div>
    </section>
  )
}
