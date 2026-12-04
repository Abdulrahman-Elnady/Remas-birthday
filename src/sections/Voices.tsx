import { useLayoutEffect, useRef, useState } from 'react'
import { Mic2, Pause, Play } from 'lucide-react'
import { site } from '../config/site.config'
import { gsap, ScrollTrigger, MOTION_OK } from '../lib/gsap'
import { asset } from '../lib/utils'
import { duckMusic, resumeMusic } from '../lib/music'
import Tilt from '../components/ui/Tilt'
import { Divider } from '../components/art/Botanicals'
import { Ar, En } from '../components/ui/Bi'
import SplitEn from '../components/ui/SplitEn'
import PulseBreak from '../components/ui/PulseBreak'
import NameSong from '../components/ui/NameSong'

const v = site.voices

export default function Voices() {
  const root = useRef<HTMLElement>(null)
  const els = useRef<(HTMLAudioElement | null)[]>([])
  const [cur, setCur] = useState<number | null>(null)
  const [prog, setProg] = useState<number[]>(v.singers.map(() => 0))

  const toggle = (i: number) => {
    const a = els.current[i]; if (!a) return
    if (!a.paused) { a.pause(); return }
    els.current.forEach((o, k) => { if (o && k !== i) o.pause() })
    duckMusic(); a.play().then(() => setCur(i)).catch(() => {})
  }
  const stopped = (i: number) => {
    setCur(c => (c === i ? null : c))
    setTimeout(() => { if (!els.current.some(o => o && !o.paused)) resumeMusic() }, 50)
  }

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const ctx = gsap.context(() => {
        gsap.set('.vinyl', { autoAlpha: 0, rotate: -120, scale: .8 }); gsap.set('.v-text', { autoAlpha: 0, y: 14 })
        ScrollTrigger.create({ trigger: '.v-grid', start: 'top 78%', once: true, onEnter: () =>
          gsap.timeline().to('.vinyl', { autoAlpha: 1, rotate: 0, scale: 1, duration: 1.6, stagger: .3, ease: 'power3.out' }).to('.v-text', { autoAlpha: 1, y: 0, duration: .8, stagger: .3 }, .5) })
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} id="voices" className="paper-fresh relative overflow-hidden px-5 pb-32 pt-28">
      <PulseBreak className="absolute inset-x-0 top-0" />
      <div className="mx-auto max-w-5xl">
        <header className="mb-14 text-center">
          <Ar v={v.title} as="h2" className="text-[clamp(2.4rem,6vw,4rem)] leading-tight text-walnut" /><SplitEn v={v.title} className="font-serif text-[clamp(1.6rem,4vw,2.6rem)] italic text-olive" />
          <Divider className="mx-auto my-5 w-44 text-goldDeep" />
          <Ar v={v.intro} as="p" className="mx-auto max-w-[34ch] text-lg text-walnut" /><En v={v.intro} as="p" className="mx-auto mt-1 max-w-[46ch] italic text-olive" />
        </header>
        <ul className="v-grid grid gap-14 sm:grid-cols-3 sm:gap-8">
          {v.singers.map((s, i) => {
            const has = !!s.song.src, on = cur === i
            return (
              <li key={i} className="flex flex-col items-center text-center">
                <Tilt max={16} glare={false} className="rounded-full"><button onClick={() => toggle(i)} disabled={!has} aria-label={`${on ? 'Pause' : 'Play'} ${s.name.en}`} aria-pressed={on} className="vinyl group relative block h-44 w-44 rounded-full disabled:cursor-default sm:h-48 sm:w-48" data-hot>
                  <span className={`absolute inset-0 rounded-full shadow-[0_24px_30px_-14px_rgba(36,28,42,.75)] ${on ? 'animate-[spin_3.2s_linear_infinite] motion-reduce:animate-none' : ''}`}
                    style={{ background: 'conic-gradient(from 30deg, transparent 0 8%, rgba(255,255,255,.1) 14%, transparent 24%, transparent 58%, rgba(255,255,255,.09) 64%, transparent 74%), repeating-radial-gradient(circle, #181512 0 2px, #272220 2px 4px)' }}>
                    <span className="absolute inset-[33%] grid place-items-center rounded-full text-walnut" style={{ background: 'radial-gradient(circle at 35% 30%, #e6daf0, #b9a3cf 70%, #8e7ba0)' }}>
                      <Mic2 size={22} /><span className="absolute h-2 w-2 rounded-full bg-charcoal" style={{ bottom: '18%' }} />
                    </span>
                  </span>
                  {has && <span aria-hidden className={`pointer-events-none absolute -right-4 -top-3 z-10 h-28 w-4 origin-[50%_10px] transition-transform duration-[1100ms] ease-out ${on ? 'rotate-[12deg]' : '-rotate-[28deg]'}`}><span className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 rounded-full bg-lilac shadow-[0_0_0_3px_rgba(251,246,236,.7)]" /><span className="absolute left-1/2 top-3 h-[84%] w-[3px] -translate-x-1/2 rounded bg-gradient-to-b from-[#d9cfe6] to-[#8e7ba0]" /><span className="absolute bottom-0 left-1/2 h-3.5 w-3 -translate-x-1/2 rounded-sm bg-walnut" /></span>}
                  {has && <span className="absolute inset-0 grid place-items-center rounded-full bg-charcoal/0 text-ivory opacity-0 transition duration-500 group-hover:bg-charcoal/45 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-90">{on ? <Pause size={34} /> : <Play size={34} />}</span>}
                </button></Tilt>
                <div className="v-text mt-6">
                  <Ar v={s.name} as="h3" className="text-2xl text-walnut" /><En v={s.name} as="p" className="font-serif text-xl italic text-olive" />
                  {(s.song.title.ar || s.song.title.en) && <div className="mt-3"><Ar v={s.song.title} as="p" className="hand-ar text-lg text-walnut" /><En v={s.song.title} as="p" className="font-script text-2xl text-walnut/85" /></div>}
                  {has && on && <div aria-hidden className="mx-auto mt-3 flex h-5 items-end justify-center gap-1">{[0, 1, 2, 3, 4].map(k => <span key={k} className="h-full w-1"><span className="eq rounded-sm bg-lilacDeep" style={{ animationDelay: `${k * 130}ms` }} /></span>)}</div>}
                  {has && <div className="mx-auto mt-4 h-px w-36 bg-lilac/40"><div className="h-full origin-left bg-lilacDeep" style={{ transform: `scaleX(${prog[i]})` }} /></div>}
                </div>
                {has && <audio ref={el => (els.current[i] = el)} src={asset(s.song.src)} preload="none" onPause={() => stopped(i)} onEnded={() => stopped(i)}
                  onTimeUpdate={e => { const a = e.currentTarget; setProg(p => p.map((x, k) => (k === i ? (a.duration ? a.currentTime / a.duration : 0) : x))) }} />}
              </li>)
          })}
        </ul>
        <NameSong />
      </div>
    </section>
  )
}
