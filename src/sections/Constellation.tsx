import { useRef, useState } from 'react'
import type { PointerEvent as RPE } from 'react'
import { site } from '../config/site.config'
import { confetti } from '../lib/confetti'
import { Ar, En } from '../components/ui/Bi'

const c = site.constellation

/** The Rod of Asclepius, in a 100 x 200 box: a rod and a serpent that winds around it. */
const SNAKE: number[][] = [[50, 176, 14, 166, 14, 142, 50, 134], [50, 134, 86, 126, 86, 102, 50, 94], [50, 94, 14, 86, 14, 62, 50, 54], [50, 54, 70, 50, 74, 38, 62, 30]]
const GLYPH = 'M50 14 V192 M34 192 H66 M50 176 C14 166 14 142 50 134 C86 126 86 102 50 94 C14 86 14 62 50 54 C70 50 74 38 62 30'
const bez = (s: number[], t: number): [number, number] => { const u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [k[0] * s[0] + k[1] * s[2] + k[2] * s[4] + k[3] * s[6], k[0] * s[1] + k[1] * s[3] + k[2] * s[5] + k[3] * s[7]] }
type Star = { x: number; y: number; stroke: 0 | 1 }
const r1 = (n: number) => Math.round(n * 10) / 10
/** Rod: 5 stars from the foot up to the top (stroke 0). Serpent: 9 stars from the tail up to the head (stroke 1). */
const STARS: Star[] = [
  ...[192, 156, 118, 74, 14].map((y): Star => ({ x: 50, y, stroke: 0 })),
  { x: 50, y: 176, stroke: 1 },
  ...SNAKE.flatMap((s, i): Star[] => { const m = bez(s, .5), e = bez(s, 1); return [{ x: r1(m[0]), y: r1(m[1]), stroke: 1 }, { x: r1(e[0]), y: r1(e[1]), stroke: 1 }] }),
]

/** A fixed sky of tiny stars (the same every time). */
const SKY = (() => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; return Array.from({ length: 46 }, () => ({ x: r() * 100, y: r() * 100, s: 1 + r() * 2, d: r() * 4 })) })()

/** "The constellation of Dr. Remas": connect the stars in order (tap them or drag through them) to draw the Rod of Asclepius. */
export default function Constellation() {
  const svg = useRef<SVGSVGElement>(null)
  const stepRef = useRef(0)
  const [step, setStep] = useState(0)
  const total = STARS.length, done = step >= total
  const adv = (n: number) => { stepRef.current = n; setStep(n); if (n >= total) confetti(2600, 70) }
  const hit = (e: RPE) => {
    const el = svg.current; if (!el || stepRef.current >= total) return
    const m = el.getScreenCTM(); if (!m) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    const next = STARS[stepRef.current]
    if (Math.hypot(p.x - next.x, p.y - next.y) < 11) { adv(stepRef.current + 1); navigator.vibrate?.(12) }
  }

  return (
    <section id="constellation" className="relative overflow-hidden px-5 pb-24 pt-24 text-center text-ivory" style={{ background: 'radial-gradient(120% 80% at 50% 30%, #3A2E42 0%, #241C2A 55%, #150F1C 100%)' }}>
      {SKY.map((s, i) => <span key={i} aria-hidden className="sky-star absolute rounded-full bg-ivory" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` }} />)}
      <div className="relative mx-auto max-w-md">
        <Ar v={c.title} as="h2" className="text-[clamp(2.2rem,6vw,3.2rem)] leading-tight" />
        <En v={c.title} as="h2" className="font-serif text-[clamp(1.8rem,5vw,2.6rem)] italic text-lilac" />
        <p className="mx-auto mt-2 max-w-[30ch] italic text-ivory/70" aria-live="polite">{done ? c.done.en : c.intro.en}</p>

        <svg ref={svg} viewBox="-10 0 120 206" role="img" aria-label="Fourteen stars that make the Rod of Asclepius when connected in order" onPointerDown={hit} onPointerMove={e => e.buttons || e.pointerType === 'touch' ? hit(e) : undefined}
          className="mx-auto mt-6 block select-none" style={{ height: 'min(56svh, 460px)', touchAction: done ? 'pan-y' : 'none' }}>
          <defs><filter id="cglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" /></filter></defs>
          {/* the finished rod lights up */}
          <path d={GLYPH} pathLength={1} fill="none" stroke="#E6D3A0" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" filter="url(#cglow)" className={`const-glyph ${done ? 'on' : ''}`} />
          <path d={GLYPH} pathLength={1} fill="none" stroke="#F6E9C2" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={`const-glyph ${done ? 'on' : ''}`} />
          {/* lines between stars she has connected */}
          {STARS.slice(0, step).map((s, i) => i > 0 && STARS[i - 1].stroke === s.stroke
            ? <line key={i} pathLength={1} x1={STARS[i - 1].x} y1={STARS[i - 1].y} x2={s.x} y2={s.y} stroke="#D9CCE6" strokeWidth="1.1" strokeLinecap="round" className="const-line" /> : null)}
          {STARS.map((s, i) => {
            const lit = i < step, next = i === step
            return (
              <g key={i} transform={`translate(${s.x} ${s.y})`}>
                {next && <circle r="9" fill="none" stroke="#B9A3CF" strokeWidth=".8" className="const-pulse" />}
                <circle r={lit ? 3.4 : 2.4} fill={done ? '#F6E9C2' : lit ? '#E6DCF0' : '#8F7FA6'} style={{ transition: 'all .5s ease', filter: lit ? 'drop-shadow(0 0 3px #E6DCF0)' : undefined }} />
              </g>)
          })}
        </svg>

        <div className="mt-2 min-h-[6.5rem]">
          <p className="font-script text-[clamp(2.8rem,11vw,4rem)] leading-none text-ivory" style={{ opacity: done ? 1 : 0, filter: done ? 'blur(0)' : 'blur(12px)', transition: 'all 1.6s cubic-bezier(.22,1,.36,1) 1s' }}>{site.finale.doctor.en}</p>
          <Ar keep v={site.finale.doctor} as="p" className="hand-ar mt-1 text-xl text-lilac" />
          {!done && <button onClick={() => adv(total)} className="mt-3 text-sm italic text-lilac/70 underline decoration-lilac/40 underline-offset-4" data-hot>{c.skip.en}</button>}
        </div>
      </div>
    </section>
  )
}
