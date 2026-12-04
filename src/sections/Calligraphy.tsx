import { useEffect, useRef, useState } from 'react'
import { Download } from 'lucide-react'
import { site } from '../config/site.config'
import { nameCalligraphy } from '../art/nameCalligraphy'
import { saveCard } from '../lib/card'
import { renderCalligraphyCard } from '../lib/calligraphyCard'
import { Ar, En } from '../components/ui/Bi'

const c = site.calligraphy

/** Her name writes itself, outline first and then filled with gold ink, right to left. She can save it as a wallpaper. */
export default function Calligraphy() {
  const root = useRef<HTMLElement>(null)
  const [run, setRun] = useState(0)
  const [state, setState] = useState<'still' | 'armed' | 'play'>('still')
  const [msg, setMsg] = useState('')
  const baked = c.name === nameCalligraphy.text

  // Arm only when animation is allowed; without it (or without JS) the finished name is simply shown.
  useEffect(() => {
    const el = root.current; if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    setState('armed')
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { setState('play'); io.disconnect() } }, { threshold: .55 })
    io.observe(el)
    return () => io.disconnect()
  }, [run])

  const again = () => { setMsg(''); setState('armed'); setRun(r => r + 1) }
  const save = async () => {
    const r = await saveCard(await renderCalligraphyCard(), c.filename)
    setMsg(r === 'cancelled' ? '' : c.hint.en)
  }
  const [, , vw, vh] = nameCalligraphy.viewBox.split(' ').map(Number)

  return (
    <section ref={root} id="calligraphy" className="relative overflow-hidden px-5 pb-28 pt-24 text-center text-ivory" style={{ background: 'linear-gradient(180deg,#241C2A,#2E2434 55%,#241C2A)' }}>
      <div className="mx-auto max-w-md">
        <Ar v={c.title} as="h2" className="text-[clamp(2.2rem,6vw,3.2rem)] leading-tight" />
        <En v={c.title} as="h2" className="font-serif text-[clamp(1.8rem,5vw,2.6rem)] italic text-lilac" />
        <En v={c.intro} as="p" className="mx-auto mt-2 max-w-[30ch] italic text-ivory/70" />

        <div className="mx-auto mt-8 grid place-items-center border border-gold/50 bg-[#1E1725] px-5 py-10 shadow-[0_30px_50px_-28px_rgba(0,0,0,.9),inset_0_0_0_6px_#241C2A,inset_0_0_0_7px_rgba(182,154,105,.4)]" style={{ aspectRatio: '1 / .72' }}>
          {baked ? (
            <svg key={run} role="img" aria-label={c.name} viewBox={nameCalligraphy.viewBox} className={`w-full ${state === 'armed' ? 'cal-armed' : state === 'play' ? 'cal-armed cal-play' : ''}`} style={{ aspectRatio: `${vw} / ${vh}`, filter: 'drop-shadow(0 0 14px rgba(230,211,160,.35))' }}>
              {nameCalligraphy.contours.map((d, i) => <path key={i} d={d} pathLength={1} className="cal-p" style={{ ['--i' as string]: i }} />)}
            </svg>
          ) : (
            <p lang="ar" dir="rtl" className="font-[Amiri] text-7xl text-[#E6D3A0]">{c.name}</p>
          )}
        </div>
        {c.sub.en && <p className="mt-4 text-sm uppercase tracking-[.4em] text-gold">{c.sub.en}</p>}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button onClick={again} className="inline-flex min-h-[48px] items-center gap-2 border border-lilac/50 px-5 py-2 font-serif italic text-ivory transition hover:bg-lilac/15" data-hot><span aria-hidden>✎</span>{c.again.en}<Ar v={c.again} className="ms-1 not-italic text-lilac" /></button>
          <button onClick={save} className="inline-flex min-h-[48px] items-center gap-2 bg-lilac px-6 py-2 font-serif text-lg italic text-charcoal transition hover:bg-[#cdbbe0]" data-hot><Download size={17} aria-hidden />{c.save.en}<Ar v={c.save} className="ms-1 not-italic" /></button>
        </div>
        <p className="mt-3 min-h-[1.5rem] text-sm italic text-lilac" aria-live="polite">{msg}</p>
      </div>
    </section>
  )
}
