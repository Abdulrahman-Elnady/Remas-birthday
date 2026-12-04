import { useEffect, useRef, useState } from 'react'
import { Download } from 'lucide-react'
import { site } from '../config/site.config'
import { CARD_H, CARD_W, renderCard, saveCard } from '../lib/card'
import { Ar, En } from '../components/ui/Bi'

const k = site.card

/** The shareable "Dr. Remas" lock-screen card: shown as a picture she can long-press, plus a Save button. */
export default function Keepsake() {
  const root = useRef<HTMLElement>(null)
  const cv = useRef<HTMLCanvasElement | null>(null)
  const [src, setSrc] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const el = root.current; if (!el) return
    let url = '', dead = false
    const make = () => renderCard().then(c => {
      if (dead) return
      cv.current = c
      c.toBlob(b => { if (b && !dead) { url = URL.createObjectURL(b); setSrc(url) } }, 'image/png')
    }).catch(() => {})
    if (!('IntersectionObserver' in window)) { make(); return () => { dead = true } }
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); make() } }, { rootMargin: '900px 0px' })
    io.observe(el)
    return () => { dead = true; io.disconnect(); if (url) URL.revokeObjectURL(url) }
  }, [])

  const save = async () => {
    if (!cv.current) return
    const r = await saveCard(cv.current, k.filename)
    setMsg(r === 'cancelled' ? '' : k.hint.en)
  }

  return (
    <section ref={root} id="keepsake" className="relative overflow-hidden px-5 pb-32 pt-24 text-center text-ivory" style={{ background: 'linear-gradient(180deg,#241C2A,#2E2434 60%,#241C2A)' }}>
      <div className="mx-auto max-w-md">
        <Ar v={k.title} as="h2" className="text-[clamp(2.2rem,6vw,3.2rem)] leading-tight" />
        <En v={k.title} as="h2" className="font-serif text-[clamp(1.8rem,5vw,2.6rem)] italic text-lilac" />
        <En v={k.intro} as="p" className="mt-2 text-ivory/70 italic" />
        <div className="relative mx-auto mt-10 overflow-hidden rounded-[2.4rem] bg-[#181220] shadow-[0_40px_70px_-30px_rgba(0,0,0,.9),0_0_0_3px_#4B3D55,0_0_0_5px_rgba(185,163,207,.45)]" style={{ width: 'min(68vw, 280px)', aspectRatio: `${CARD_W} / ${CARD_H}` }}>
          {src && <img src={src} alt={`A lock-screen card that says ${site.finale.doctor.en}, with a gold seal`} width={CARD_W} height={CARD_H} className="h-full w-full" />}
        </div>
        <button onClick={save} disabled={!src} className="mt-9 inline-flex min-h-[52px] items-center gap-3 bg-lilac px-7 py-3 font-serif text-xl italic text-charcoal shadow-[0_14px_26px_-14px_rgba(185,163,207,.9)] transition hover:bg-[#cdbbe0] disabled:opacity-50" data-hot>
          <Download size={18} aria-hidden />{k.save.en}<Ar v={k.save} className="ms-1 not-italic" />
        </button>
        <p className="mt-3 min-h-[1.5rem] text-sm italic text-lilac" aria-live="polite">{msg}</p>
      </div>
    </section>
  )
}
