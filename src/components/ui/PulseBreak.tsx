/** A full-width heartbeat that draws itself as you scroll past a chapter edge. */
const beats = [260, 560, 880]
const d = (() => { let s = 'M0 30'; beats.forEach(x => { s += ` L${x - 50} 30 L${x - 34} 24 L${x - 22} 42 L${x - 8} 4 L${x + 6} 54 L${x + 18} 24 L${x + 30} 30`; }); return s + ' L1200 30' })()
export default function PulseBreak({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`pulse-break pointer-events-none z-10 h-14 w-full text-med ${className}`}>
      <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="h-full w-full">
        <path d={d} pathLength={1} strokeDasharray="1" className="pb-line" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity=".7" />
      </svg>
    </div>
  )
}
