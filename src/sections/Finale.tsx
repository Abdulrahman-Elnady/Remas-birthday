import { useLayoutEffect, useRef } from 'react'
import { useGyroActive } from '../lib/gyro'
import { site } from '../config/site.config'
import { gsap, MOTION_OK } from '../lib/gsap'
import { confetti } from '../lib/confetti'
import { fireworks } from '../lib/fireworks'
import Particles from '../components/ui/Particles'
import { Bloom, Pulse } from '../components/art/Botanicals'
import { Ar, En, arabicOn } from '../components/ui/Bi'
import { useSignature } from '../lib/signature'

/** Wrap each word so it can be "written" one after another (never split Arabic into letters). */
const Words = ({ t, rtl }: { t: string; rtl?: boolean }) => <>{t.split(' ').map((w, i) => <span key={i} data-rtl={rtl ? 1 : 0} className="w inline-block whitespace-pre">{w}{' '}</span>)}</>

export default function Finale() {
  const root = useRef<HTMLElement>(null)
  const f = site.finale
  const last = useRef(0), shake = useGyroActive()
  const sig = useSignature()   // the heartbeat she drew; replaces the standard one
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const ctx = gsap.context(() => {
        let fired = false
        const from = (rtl: boolean) => rtl ? 'inset(-30% -10% -30% 100%)' : 'inset(-30% 100% -30% -10%)'
        const to = 'inset(-30% -10% -30% -10%)'
        gsap.utils.toArray<HTMLElement>('.w').forEach(w => gsap.set(w, { clipPath: from(w.dataset.rtl === '1'), autoAlpha: .01 }))
        gsap.set('.f-flower', { autoAlpha: 0, scale: .6 }); gsap.set('.f-end', { clipPath: from(false), autoAlpha: .01 }); gsap.set('.f-end-ar', { autoAlpha: 0, y: 10 }); gsap.set('.f-sign', { autoAlpha: 0, y: 14 }); gsap.set('.f-pulse .draw', { strokeDashoffset: 1 }); gsap.set('.f-doc', { autoAlpha: 0, y: 12 })
        gsap.set('.f-stage', { backgroundColor: '#2E2434' }); gsap.set('.f-text', { rotationX: 24, y: 50, transformPerspective: 900, transformOrigin: '50% 100%' })
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: '+=330%', pin: true, scrub: .9, anticipatePin: 1, onUpdate: self => { if (self.progress > .74 && !fired) { fired = true; confetti(4800); fireworks(7) } if (self.progress < .3) fired = false } } })
        tl.to('.f-stage', { backgroundColor: '#241C2A', duration: 2 }, 0)
          .to('.f-text', { rotationX: 0, y: 0, duration: 2.4, ease: 'power2.out' }, 0)
          .to('.f-flower', { autoAlpha: .55, scale: 1, duration: 2, stagger: .4 }, 0)
          .to('.f-en .w', { clipPath: to, autoAlpha: 1, duration: .5, stagger: .32 }, 1)
          .to('.f-ar .w', { clipPath: to, autoAlpha: 1, duration: .5, stagger: .32 }, '>+=.2')
          .to('.f-end', { clipPath: to, autoAlpha: 1, duration: 2.2 }, '>+=.4')
          .to('.f-end-ar', { autoAlpha: 1, y: 0, duration: 1 }, '>-=.4')
          .to('.f-pulse .draw', { strokeDashoffset: 0, duration: 1.4 }, '>-=.2')
          .to('.f-doc', { autoAlpha: 1, y: 0, duration: 1 }, '>-=.4')
          .to('.f-sign', { autoAlpha: 1, y: 0, duration: 1.2, stagger: .4 }, '>')
          .to({}, { duration: 1.2 })
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} id="finale" className="relative">
      <div onPointerDown={e => { const n = performance.now(); if (n - last.current > 300) { last.current = n; fireworks(1, 96, { x: e.clientX, y: e.clientY }) } }} className="f-stage relative flex h-[100svh] flex-col items-center justify-center overflow-hidden px-6 text-center text-ivory" style={{ background: '#241C2A' }}>
        <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 55%, rgba(201,181,211,.13), transparent 60%)' }} />
        <Particles kind="gold" />
        {[['left-[6%] top-[10%] w-24', '#B69A69', '10s'], ['right-[8%] top-[18%] w-16', '#C9B5D3', '13s'], ['left-[14%] bottom-[10%] w-20', '#C9B5D3', '12s'], ['right-[12%] bottom-[12%] w-28', '#B69A69', '9s']].map(([c, col, t], i) =>
          <Bloom key={i} className={`f-flower drift absolute ${c}`} style={{ color: col, ['--t' as string]: t }} />)}
        <div className="f-text relative z-10 flex max-w-3xl flex-col items-center">
          <p className="f-en font-script text-[clamp(1.55rem,4.4vw,2.6rem)] leading-[1.35] text-ivory/95"><span className="sr-only">{f.sentence.en}</span><span aria-hidden><Words t={f.sentence.en} /></span></p>
          {arabicOn() && <p lang="ar" dir="rtl" className="f-ar hand-ar mt-5 text-[clamp(1.25rem,3.4vw,1.9rem)] leading-[1.9] text-lilac"><span className="sr-only">{f.sentence.ar}</span><span aria-hidden><Words t={f.sentence.ar} rtl /></span></p>}
          <p className="f-end gold-text mt-8 pb-3 font-script text-[clamp(3.4rem,13vw,7.6rem)] leading-none">{f.end.en}</p>
          <Ar keep v={f.end} as="p" className="f-end-ar hand-ar text-[clamp(1.5rem,4vw,2.4rem)] text-ivory" />
          <Pulse className={`f-pulse mt-4 h-8 w-48 text-medLight ${sig ? 'hidden' : ''}`} />
          <svg aria-hidden viewBox="0 0 300 110" className={`f-pulse mt-3 h-14 w-44 ${sig ? '' : 'hidden'}`} fill="none" stroke="#E6DCF0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 5px #B9A3CF)' }}><path className="draw" pathLength={1} strokeDasharray={1} d={sig || 'M0 0'} /></svg>
          <div className="f-doc mt-1"><En v={site.finale.doctor} as="p" className="font-script text-3xl text-lilac" /><Ar keep v={site.finale.doctor} as="p" className="hand-ar text-lg text-ivory/80" /></div>
          {(site.birthdayDate.en || site.birthdayDate.ar) && <p className="f-sign mt-2 text-ivory/70"><En v={site.birthdayDate} /> <Ar v={site.birthdayDate} /></p>}
          {shake && <p className="f-sign mt-6 text-sm italic text-lilac">Psst… shake your phone 🎉</p>}
          <div className="f-sign mt-8"><div className="hairline mx-auto mb-3 w-28" /><En v={f.signature} as="p" className="font-serif italic text-ivory/70" /><Ar v={f.signature} as="p" className="text-sm text-lilac/80" /></div>
        </div>
      </div>
    </section>
  )
}
