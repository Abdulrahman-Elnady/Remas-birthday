import { useRef, useState } from 'react'
import type { KeyboardEvent as RKE, PointerEvent as RPE } from 'react'
import { site } from '../config/site.config'
import { confetti } from '../lib/confetti'
import { Ar, En } from '../components/ui/Bi'

const x = site.xray

/** "X-ray the gift": drag across the box; where the scan has passed, the box turns see-through and shows what is inside. */
export default function XRay() {
  const box = useRef<HTMLDivElement>(null)
  const [p, setP] = useState(6)
  const fired = useRef(false)
  const set = (v: number) => { const n = Math.max(0, Math.min(100, v)); setP(n); if (n > 96 && !fired.current) { fired.current = true; confetti(1600, 70) } if (n < 60) fired.current = false }
  const at = (e: RPE) => { const r = box.current!.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100) }
  const key = (e: RKE) => { if (e.key === 'ArrowRight') { e.preventDefault(); set(p + 6) } if (e.key === 'ArrowLeft') { e.preventDefault(); set(p - 6) } }
  const shown = [32, 58, 82].map(t => p >= t)
  const stroke = { fill: 'none', stroke: '#A9CBC3', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

  return (
    <section id="xray" className="paper-fresh relative overflow-hidden px-5 pb-24 pt-24 text-center">
      <div className="mx-auto max-w-md">
        <Ar v={x.title} as="h2" className="text-[clamp(2.2rem,6vw,3.2rem)] leading-tight text-walnut" />
        <En v={x.title} as="h2" className="font-serif text-[clamp(1.8rem,5vw,2.6rem)] italic text-olive" />
        <En v={x.intro} as="p" className="mx-auto mt-2 max-w-[30ch] italic text-olive" />

        <div ref={box} role="slider" tabIndex={0} aria-label={x.hint.en} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p)} onKeyDown={key}
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); at(e) }} onPointerMove={e => { if (e.buttons || e.pointerType === 'touch') at(e) }}
          className="relative mx-auto mt-8 aspect-[300/280] select-none overflow-hidden rounded-xl shadow-[0_30px_46px_-26px_rgba(58,46,54,.6)] outline-none focus-visible:ring-2 focus-visible:ring-lilacDeep" style={{ width: 'min(86vw, 340px)', touchAction: 'pan-y', cursor: 'ew-resize' }}>
          {/* the gift as it looks */}
          <svg viewBox="0 0 300 280" className="absolute inset-0 h-full w-full" aria-hidden>
            <rect width="300" height="280" fill="#F2E8D8" />
            <ellipse cx="150" cy="262" rx="112" ry="9" fill="#3A2E36" opacity=".18" />
            <rect x="50" y="120" width="200" height="132" rx="6" fill="#B9A3CF" /><rect x="50" y="120" width="200" height="14" fill="#3A2E36" opacity=".1" />
            <rect x="38" y="92" width="224" height="38" rx="6" fill="#A48FBF" /><rect x="38" y="92" width="224" height="6" rx="3" fill="#fff" opacity=".18" />
            <rect x="137" y="92" width="26" height="160" fill="#D9BE7E" /><rect x="137" y="92" width="6" height="160" fill="#fff" opacity=".25" />
            <path d="M150 92 C116 48 78 70 102 94 C118 106 140 98 150 92Z M150 92 C184 48 222 70 198 94 C182 106 160 98 150 92Z" fill="#E0C88F" stroke="#B69A69" strokeWidth="1.5" />
            <circle cx="150" cy="92" r="9" fill="#C8A862" />
          </svg>
          {/* the same gift, X-rayed (only the part the scan has passed is shown) */}
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - p}% 0 0)` }}>
            <svg viewBox="0 0 300 280" className="h-full w-full" aria-hidden>
              <rect width="300" height="280" fill="#0D1A1D" />
              <g opacity=".1" stroke="#A9CBC3">{Array.from({ length: 28 }, (_, i) => <line key={i} x1="0" x2="300" y1={i * 10 + 5} y2={i * 10 + 5} />)}</g>
              <g {...stroke}><rect x="50" y="120" width="200" height="132" rx="6" fill="rgba(125,163,155,.1)" /><rect x="38" y="92" width="224" height="38" rx="6" fill="rgba(125,163,155,.08)" /><path d="M137 92 V252 M163 92 V252" opacity=".45" strokeDasharray="3 4" /><path d="M150 92 C116 48 78 70 102 94 M150 92 C184 48 222 70 198 94" opacity=".7" /></g>
              {/* cake */}
              <g {...stroke} style={{ filter: 'drop-shadow(0 0 3px #7DA39B)' }}>
                <rect x="66" y="216" width="56" height="26" rx="3" /><rect x="74" y="198" width="40" height="18" rx="3" /><rect x="83" y="184" width="22" height="14" rx="3" /><path d="M94 184 V172" /><path d="M94 160 C90 166 91 171 94 171 C97 171 98 166 94 160Z" />
                <path d="M66 226 q7 7 14 0 t14 0 t14 0 t14 0" opacity=".6" />
              </g>
              {/* hugs: a heart held by two arms */}
              <g {...stroke} style={{ filter: 'drop-shadow(0 0 3px #7DA39B)' }}>
                <path d="M150 236 C128 220 126 200 140 196 C146 194 150 198 150 202 C150 198 154 194 160 196 C174 200 172 220 150 236Z" />
                <path d="M126 210 C124 236 146 248 150 240 M174 210 C176 236 154 248 150 240" opacity=".75" />
              </g>
              {/* one proud family */}
              <g {...stroke} style={{ filter: 'drop-shadow(0 0 3px #7DA39B)' }}>
                <circle cx="190" cy="196" r="7" /><path d="M180 242 V214 q0-8 10-8 t10 8 V242" />
                <circle cx="212" cy="214" r="5" /><path d="M205 242 V228 q0-6 7-6 t7 6 V242" />
                <circle cx="234" cy="196" r="7" /><path d="M224 242 V214 q0-8 10-8 t10 8 V242" />
                <path d="M212 190 c-6-5-9-9-5-12 c3-2 5 0 5 2 c0-2 2-4 5-2 c4 3 1 7-5 12Z" />
              </g>
            </svg>
          </div>
          {/* the scanning line */}
          <div aria-hidden className="pointer-events-none absolute inset-y-0" style={{ left: `${p}%`, width: 2, marginLeft: -1, background: 'linear-gradient(180deg, transparent, #A9CBC3 15%, #A9CBC3 85%, transparent)', boxShadow: '0 0 14px 3px rgba(125,163,155,.8)' }}>
            <span className="absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-[#A9CBC3] bg-[#0D1A1D] text-[#A9CBC3]" style={{ boxShadow: '0 0 12px rgba(125,163,155,.7)' }}>↔</span>
          </div>
        </div>
        <p className="mt-3 text-xs uppercase tracking-[.3em] text-lilacDeep" style={{ opacity: p < 20 ? 1 : 0, transition: 'opacity .4s' }}>{x.hint.en}</p>

        <div className="mx-auto mt-6 max-w-[16rem] text-start" aria-live="polite">
          <p className="mb-2 font-mono text-xs uppercase tracking-[.3em] text-medDeep">{x.header.en}</p>
          <ul className="space-y-1.5">
            {x.items.map((it, i) => (
              <li key={i} className="flex items-baseline gap-2 font-serif text-xl text-walnut" style={{ opacity: shown[i] ? 1 : .12, transform: shown[i] ? 'none' : 'translateX(-8px)', transition: 'all .5s ease' }}>
                <span aria-hidden className="text-medDeep">+</span><span><En v={it} /><Ar v={it} className="ms-2 text-base text-olive" /></span>
              </li>))}
          </ul>
          <p className="mt-4 text-center font-script text-2xl text-olive" style={{ opacity: p > 96 ? 1 : 0, transition: 'opacity .6s' }}>{x.done.en}</p>
        </div>
      </div>
    </section>
  )
}
