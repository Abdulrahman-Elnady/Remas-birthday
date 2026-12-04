import { useEffect, useState } from 'react'
import { arabicOn } from './Bi'

const beat = 'M0 30 H40 L48 30 L54 14 L62 46 L69 6 L77 34 L82 30 H120 L128 30 L134 22 L141 36 L146 30 H200'
/** A tiny bedside monitor: scrolling ECG, a gently changing heart rate, and a happy status. */
export default function Vitals({ className = '' }: { className?: string }) {
  const [bpm, setBpm] = useState(72)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setBpm(70 + Math.round(Math.random() * 8)), 1400)
    return () => clearInterval(t)
  }, [])
  return (
    <div role="img" aria-label="Birthday monitor: heart rate 72, joy 100 percent" className={`select-none overflow-hidden border border-gold/50 bg-[#14111a] p-3 font-mono text-[#7be3b0] shadow-[0_18px_30px_-18px_rgba(0,0,0,.7)] ${className}`}>
      <div className="flex items-center justify-between text-[.62rem] uppercase tracking-[.2em] text-[#7be3b0]/70"><span>Birthday monitor</span>{arabicOn() && <span lang="ar" className="ar tracking-normal">مراقبة الميلاد</span>}</div>
      <div className="relative my-2 h-14 overflow-hidden">
        <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="ecg-scroll absolute left-0 top-0 h-full w-[200%]" aria-hidden>
          {[0, 200].map(x => <path key={x} d={beat} transform={`translate(${x} 0)`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
        </svg>
        <div aria-hidden className="absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#14111a] to-transparent" />
      </div>
      <div className="flex items-end justify-between gap-4">
        <div><span className="text-3xl leading-none">{bpm}</span><span className="ms-1 text-[.65rem] opacity-70">BPM</span></div>
        <div className="text-end text-[.7rem] leading-tight"><div>JOY 100%</div>{arabicOn() ? <div lang="ar" className="ar text-[.8rem] text-[#7be3b0]/85">الحالة: تحتفل 🎉</div> : <div className="text-[.7rem] opacity-80">CELEBRATING 🎉</div>}</div>
      </div>
    </div>
  )
}
