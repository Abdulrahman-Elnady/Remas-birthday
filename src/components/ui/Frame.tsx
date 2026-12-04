import type { ReactNode } from 'react'
import { Corner } from '../art/Botanicals'

/** Museum-style frame: walnut moulding, gold fillet, ivory mat. */
export default function Frame({ children, className = '', style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div style={style} className={`relative p-[10px] sm:p-[14px] ${className}`}>
      <div aria-hidden className="absolute inset-0" style={{
        background: 'linear-gradient(135deg,#54455F 0%,#2E2434 45%,#4A3B55 100%)',
        boxShadow: '0 40px 60px -28px rgba(30,20,14,.7), 0 8px 18px rgba(30,20,14,.35), inset 0 0 0 1px rgba(255,235,200,.25), inset 0 0 0 5px rgba(0,0,0,.18), inset 0 0 0 6px rgba(182,154,105,.7)',
      }} />
      <div className="paper-ivory relative p-3 sm:p-5" style={{ boxShadow: 'inset 0 0 0 1px rgba(58,46,54,.25), inset 0 2px 10px rgba(58,46,54,.25)' }}>
        <div className="relative overflow-hidden" style={{ boxShadow: '0 0 0 1px rgba(58,46,54,.55), 0 0 0 4px var(--ivory), 0 0 0 5px rgba(182,154,105,.7)' }}>{children}</div>
        {[['left-1 top-1', ''], ['right-1 top-1', '-scale-x-100'], ['left-1 bottom-1', '-scale-y-100'], ['right-1 bottom-1', '-scale-100']].map(([p, f]) =>
          <Corner key={p} className={`pointer-events-none absolute h-6 w-6 text-goldDeep ${p} ${f}`} />)}
      </div>
    </div>
  )
}
