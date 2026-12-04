import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as RPE } from 'react'
import { site } from '../config/site.config'
import { CLASSIC_BEAT, SIG_H, SIG_W, type Stroke, setSignature, strokesToPath, useSignature } from '../lib/signature'
import { Ar, En } from '../components/ui/Bi'

const h = site.heartbeat

/** "Draw your heartbeat": she draws one line with her finger and it becomes her signature in the finale. */
export default function Heartbeat() {
  const cv = useRef<HTMLCanvasElement>(null)
  const strokes = useRef<Stroke[]>([])
  const live = useRef<Stroke | null>(null)
  const [drawn, setDrawn] = useState(false)
  const sig = useSignature()

  const paint = () => {
    const c = cv.current; if (!c) return
    const ctx = c.getContext('2d')!, dpr = c.width / c.clientWidth
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, c.clientWidth, c.clientHeight)
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = '#E6DCF0'; ctx.shadowColor = '#B9A3CF'; ctx.shadowBlur = 14
    for (const s of [...strokes.current, ...(live.current ? [live.current] : [])]) {
      if (s.length < 2) continue
      ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1])
      for (let i = 1; i < s.length - 1; i++) ctx.quadraticCurveTo(s[i][0], s[i][1], (s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2)
      ctx.lineTo(s[s.length - 1][0], s[s.length - 1][1]); ctx.stroke()
    }
  }
  const size = () => { const c = cv.current; if (!c) return; const dpr = Math.min(window.devicePixelRatio || 1, 2); c.width = Math.round(c.clientWidth * dpr); c.height = Math.round(c.clientHeight * dpr); paint() }
  useEffect(() => { size(); window.addEventListener('resize', size); return () => window.removeEventListener('resize', size) }, [])

  const pt = (e: RPE): [number, number] => { const r = cv.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const down = (e: RPE) => { cv.current!.setPointerCapture(e.pointerId); live.current = [pt(e)]; paint() }
  const move = (e: RPE) => {
    if (!live.current) return
    const p = pt(e), l = live.current[live.current.length - 1]
    if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 2.5) { live.current.push(p); paint() }
  }
  const up = () => {
    if (!live.current) return
    if (live.current.length > 2) strokes.current.push(live.current)
    live.current = null; paint()
    const d = strokesToPath(strokes.current)
    if (d) { setSignature(d); setDrawn(true) }
  }
  const clear = () => { strokes.current = []; live.current = null; paint(); setSignature(''); setDrawn(false) }
  const classic = () => { strokes.current = []; paint(); setSignature(CLASSIC_BEAT); setDrawn(true) }

  const showSaved = !!sig
  return (
    <section id="heartbeat" className="relative overflow-hidden px-5 pb-28 pt-24 text-center text-ivory" style={{ background: 'linear-gradient(180deg,#241C2A,#2E2434 55%,#241C2A)' }}>
      <div className="mx-auto max-w-md">
        <Ar v={h.title} as="h2" className="text-[clamp(2.2rem,6vw,3.2rem)] leading-tight" />
        <En v={h.title} as="h2" className="font-serif text-[clamp(1.8rem,5vw,2.6rem)] italic text-lilac" />
        <En v={h.intro} as="p" className="mx-auto mt-2 max-w-[30ch] italic text-ivory/70" />

        {/* the monitor */}
        <div className="relative mx-auto mt-8 overflow-hidden rounded-xl border border-[#4B3D55] shadow-[0_30px_50px_-28px_rgba(0,0,0,.9)]" style={{ background: '#1B1520', backgroundImage: 'linear-gradient(rgba(125,163,155,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(125,163,155,.12) 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#7DA39B]/35" />
          <canvas ref={cv} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="img" aria-label="Drawing area: draw a heartbeat line with your finger" className="relative block aspect-[300/170] w-full cursor-crosshair" style={{ touchAction: 'none' }} />
          {!drawn && !showSaved && <p aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center text-sm italic text-lilac/70">{h.hint.en}</p>}
          {showSaved && !drawn && (
            <svg aria-hidden viewBox={`0 0 ${SIG_W} ${SIG_H}`} className="pointer-events-none absolute inset-0 m-auto h-3/4 w-3/4" fill="none" stroke="#E6DCF0" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 6px #B9A3CF)' }}><path d={sig} /></svg>)}
        </div>

        <p className="mt-4 min-h-[1.5rem] text-sm italic text-lilac" aria-live="polite">{showSaved ? h.saved.en : ''}</p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <button onClick={clear} className="min-h-[46px] border border-lilac/50 px-5 py-2 font-serif italic text-ivory transition hover:bg-lilac/15" data-hot>{h.clear.en}<Ar v={h.clear} className="ms-2 not-italic text-lilac" /></button>
          <button onClick={classic} className="min-h-[46px] border border-lilac/50 px-5 py-2 font-serif italic text-ivory transition hover:bg-lilac/15" data-hot>{h.classic.en}<Ar v={h.classic} className="ms-2 not-italic text-lilac" /></button>
        </div>
      </div>
    </section>
  )
}
