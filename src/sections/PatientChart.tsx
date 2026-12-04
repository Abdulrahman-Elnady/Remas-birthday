import { useEffect, useRef, useState } from 'react'
import { site } from '../config/site.config'
import { Pulse } from '../components/art/Botanicals'
import { Corner } from '../components/art/Botanicals'
import { Ar, En } from '../components/ui/Bi'
import Depth from '../components/ui/Depth'

const ch = site.chart
const R = 36, CIRC = 2 * Math.PI * R

/** Counts 0 to 1 once the chart scrolls into view. Starts at 1, so with no JS or reduced motion the final numbers simply show. */
function useReveal(ref: React.RefObject<HTMLElement>) {
  const [p, setP] = useState(1)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    setP(0)
    let raf = 0
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return
      io.disconnect()
      const t0 = performance.now(), dur = 1900
      const tick = (t: number) => { const k = Math.min(1, (t - t0) / dur); setP(1 - Math.pow(1 - k, 3)); if (k < 1) raf = requestAnimationFrame(tick) }
      raf = requestAnimationFrame(tick)
    }, { threshold: .35 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [ref])
  return p
}

/** "Patient chart of Remas": the playful twin of the birthday report, but about her. */
export default function PatientChart() {
  const root = useRef<HTMLElement>(null)
  const p = useReveal(root)
  return (
    <section ref={root} id="chart" className="paper relative overflow-hidden px-4 pb-28 pt-24 sm:px-8">
      <Depth max={4} className="mx-auto max-w-3xl">
        {/* clipboard */}
        <div className="relative rounded-xl px-3 pb-4 pt-12 shadow-[0_34px_50px_-26px_rgba(36,28,42,.7)] sm:px-5" style={{ background: 'linear-gradient(135deg,#5C4C68,#3A2E42 55%,#4B3D55)' }}>
          <div aria-hidden className="absolute left-1/2 top-2 h-9 w-32 -translate-x-1/2 rounded-md shadow-[0_6px_10px_-4px_rgba(0,0,0,.6)]" style={{ background: 'linear-gradient(180deg,#e9e4ee,#a79eb3 55%,#d3cbdc)' }}>
            <span className="absolute left-1/2 top-2.5 h-3.5 w-14 -translate-x-1/2 rounded-full bg-[#3A2E42] shadow-[inset_0_2px_3px_rgba(0,0,0,.6)]" />
          </div>
          <article className="relative bg-[#FBF7EE] px-5 pb-8 pt-7 text-walnut sm:px-9" style={{ backgroundImage: 'linear-gradient(90deg, transparent 2.7rem, rgba(232,183,170,.7) 2.7rem, rgba(232,183,170,.7) calc(2.7rem + 1px), transparent calc(2.7rem + 1px)), repeating-linear-gradient(transparent 0 31px, rgba(125,163,155,.22) 31px 32px)' }}>
            {[['left-2 top-2', ''], ['right-2 top-2', '-scale-x-100']].map(([pos, f]) => <Corner key={pos} className={`pointer-events-none absolute h-6 w-6 text-medDeep ${pos} ${f}`} />)}
            <header className="mb-6 ps-5 text-center">
              <p className="text-[.68rem] uppercase tracking-[.32em] text-lilacDeep">{ch.kicker.en || 'Observation chart'}</p>
              <Ar v={ch.title} as="h2" className="mt-1 text-3xl leading-tight sm:text-4xl" />
              <En v={ch.title} as="h2" className="font-serif text-2xl italic text-olive sm:text-3xl" />
              <Pulse live className="mx-auto mt-2 h-6 w-48 text-med" />
            </header>

            <dl className="mb-7 grid gap-x-5 gap-y-2 ps-5 sm:grid-cols-3">
              {ch.fields.map((f, i) => (
                <div key={i} className="border-b border-walnut/25 pb-1">
                  <dt className="flex items-baseline gap-2 text-[.7rem] uppercase tracking-[.2em] text-medDeep"><En v={f.label} /><Ar v={f.label} className="text-xs normal-case tracking-normal" /></dt>
                  <dd><En v={f.value} className="block font-script text-[1.4rem] leading-tight" /><Ar v={f.value} className="hand-ar block text-base" /></dd>
                </div>))}
            </dl>

            <h3 className="mb-4 flex items-baseline gap-3 ps-5"><Ar v={ch.vitalsTitle} className="text-xl text-medDeep" /><En v={ch.vitalsTitle} className="font-serif italic text-olive" /></h3>
            <ul className="grid gap-5 ps-5 sm:grid-cols-2">
              {ch.vitals.map((v, i) => {
                const num = typeof v.value === 'number'
                const shown = num ? Math.round((v.value as number) * p) : v.value
                return (
                  <li key={i} className="flex items-center gap-4 bg-[#FBF6EC]/80 p-3 shadow-[0_0_0_1px_rgba(58,46,54,.14)]">
                    <div className="relative h-[88px] w-[88px] shrink-0" role="img" aria-label={`${v.label.en}: ${v.value}${v.unit ? ' ' + v.unit : ''}`}>
                      <svg viewBox="0 0 88 88" className="absolute inset-0 -rotate-90" aria-hidden>
                        <circle cx="44" cy="44" r={R} fill="none" stroke="#7DA39B" strokeOpacity=".2" strokeWidth="7" />
                        <circle cx="44" cy="44" r={R} fill="none" stroke="#477069" strokeWidth="7" strokeLinecap="round" strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - (v.fill / 100) * p)} />
                      </svg>
                      <span className={`absolute inset-0 grid place-items-center font-mono leading-none text-walnut ${num ? 'text-[1.6rem]' : 'font-serif text-[2.6rem]'}`}><span>{shown}</span></span>
                    </div>
                    <div className="min-w-0">
                      <En v={v.label} as="p" className="font-serif text-xl leading-tight" /><Ar v={v.label} as="p" className="text-sm text-olive" />
                      {v.unit && <p className="font-mono text-xs text-medDeep">{v.unit}</p>}
                      <En v={v.note} as="p" className="mt-1 font-script text-lg leading-tight text-olive" />
                    </div>
                  </li>)
              })}
            </ul>

            <div className="mt-9 flex flex-wrap items-center justify-between gap-5 border-t border-dashed border-walnut/30 ps-5 pt-6">
              <div>
                <p className="text-[.7rem] uppercase tracking-[.25em] text-medDeep">Status</p>
                <En v={ch.status} as="p" className="font-serif text-2xl italic" /><Ar v={ch.status} as="p" className="hand-ar text-lg" />
              </div>
              <div aria-hidden className="grid -rotate-6 place-items-center border-[3px] border-double border-roseDeep px-4 py-2 text-center font-serif text-lg font-medium uppercase tracking-[.12em] text-roseDeep" style={{ opacity: p > .85 ? 1 : 0, transform: `rotate(-6deg) scale(${p > .85 ? 1 : 1.5})`, transition: 'all .45s cubic-bezier(.3,1.6,.5,1)' }}>
                {ch.stamp.en}{ch.stamp.ar && <span lang="ar" dir="rtl" className="ar text-base normal-case tracking-normal">{ch.stamp.ar}</span>}
              </div>
            </div>
            {ch.note.en && <p className="mt-5 ps-5 text-center font-script text-2xl text-olive">{ch.note.en}</p>}
          </article>
        </div>
      </Depth>
    </section>
  )
}
