import type { SVGProps } from 'react'

const S = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const
/* every path has pathLength=1 so GSAP can draw any of them with one dash rule */
const P = (d: string, k: string | number, w = 1.2) => <path key={k} d={d} pathLength={1} strokeWidth={w} className="draw" strokeDasharray="1" />

export function Sprig(props: SVGProps<SVGSVGElement>) {
  const leaves = [
    'M100 330 C70 322 48 300 42 272 C74 278 96 300 100 330', 'M100 300 C130 292 152 270 158 242 C126 248 104 270 100 300',
    'M100 250 C72 242 54 222 50 196 C78 202 96 222 100 250', 'M100 215 C128 207 146 188 150 162 C122 168 104 188 100 215',
    'M100 170 C78 164 66 148 64 128 C84 132 96 148 100 170', 'M100 140 C122 134 134 118 136 98 C116 102 104 118 100 140',
  ]
  const buds = [[100, 60], [100, 82], [100, 38], [100, 104]]
  return (
    <svg viewBox="0 0 200 400" aria-hidden {...props}>
      <g {...S}>
        {P('M100 396 C94 330 110 250 100 150 C96 100 102 50 100 14', 's', 1.6)}
        {leaves.map((d, i) => P(d, i))}
        {leaves.map((_, i) => P(`M100 ${330 - i * 36} l${i % 2 ? 26 : -26} -22`, 'v' + i, .7))}
        {buds.map(([x, y], i) => <ellipse key={i} cx={x + (i % 2 ? 7 : -7)} cy={y} rx="5" ry="9" pathLength={1} strokeDasharray="1" className="draw" strokeWidth="1" transform={`rotate(${i % 2 ? 22 : -22} ${x} ${y})`} />)}
      </g>
    </svg>
  )
}

export function Bloom(props: SVGProps<SVGSVGElement>) {
  const petals = Array.from({ length: 6 }, (_, i) => i * 60)
  return (
    <svg viewBox="-60 -60 120 120" aria-hidden {...props}>
      <g {...S}>
        {petals.map(a => <path key={a} d="M0 -4 C-16 -20 -14 -44 0 -54 C14 -44 16 -20 0 -4" pathLength={1} strokeDasharray="1" className="draw" strokeWidth="1.1" transform={`rotate(${a})`} />)}
        {petals.map(a => <path key={'i' + a} d="M0 -8 C-5 -18 -4 -30 0 -38" pathLength={1} strokeDasharray="1" className="draw" strokeWidth=".7" transform={`rotate(${a})`} />)}
        <circle r="5" pathLength={1} strokeDasharray="1" className="draw" strokeWidth="1" />
        {[0, 72, 144, 216, 288].map(a => <circle key={a} cx={Math.cos(a * Math.PI / 180) * 12} cy={Math.sin(a * Math.PI / 180) * 12} r="1" strokeWidth=".8" />)}
      </g>
    </svg>
  )
}

export function Branch(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 300 120" aria-hidden {...props}>
      <g {...S}>
        {P('M4 100 C70 96 130 70 180 52 C220 38 260 30 296 12', 'b', 1.4)}
        {[[40, 98, -1], [78, 90, 1], [112, 76, -1], [148, 62, 1], [186, 50, -1], [226, 38, 1]].map(([x, y, s], i) =>
          P(`M${x} ${y} C${x + 8 * (s as number)} ${y + (s as number) * 26} ${x + 30} ${y + (s as number) * 30} ${x + 34} ${y + (s as number) * 22} C${x + 30} ${y + (s as number) * 6} ${x + 16} ${y + 2} ${x} ${y}`, i))}
      </g>
    </svg>
  )
}

/** Four-corner ornament used on plates. */
export function Corner({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" className={className} style={style} aria-hidden>
      <g {...S} strokeWidth=".9">
        <path d="M2 38 V10 C2 5 5 2 10 2 H38" /><path d="M8 38 V14 C8 10 10 8 14 8 H38" opacity=".5" />
        <path d="M14 14 c3 -6 9 -6 10 -1 c-5 -1 -7 2 -10 1 z" /><circle cx="2" cy="2" r="1.6" fill="currentColor" />
      </g>
    </svg>
  )
}

export function Divider({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 14" className={className} aria-hidden>
      <g {...S} strokeWidth=".8">
        <path d="M0 7 H96" /><path d="M144 7 H240" />
        <path d="M120 1 V13 M114 7 H126" strokeWidth="1.5" stroke="#6F9B94" /><circle cx="104" cy="7" r="1.4" /><circle cx="136" cy="7" r="1.4" />
      </g>
    </svg>
  )
}

const ic = { viewBox: '0 0 48 48', ...S, strokeWidth: 1.2 } as const
export const icons: Record<string, JSX.Element> = {
  feather: <svg {...ic}><path className="draw" pathLength={1} d="M38 8 C20 8 10 20 10 34 L8 42 M10 34 C24 34 36 26 38 8 M16 30 L30 18 M14 38 L24 28" /></svg>,
  book: <svg {...ic}><path className="draw" pathLength={1} d="M24 12 C18 8 10 8 6 10 V38 C10 36 18 36 24 40 C30 36 38 36 42 38 V10 C38 8 30 8 24 12 Z M24 12 V40" /></svg>,
  cup: <svg {...ic}><path className="draw" pathLength={1} d="M8 20 H34 V30 C34 36 30 40 24 40 H18 C12 40 8 36 8 30 Z M34 22 H38 C41 22 41 30 36 30 H34 M16 8 C14 11 18 12 16 15 M23 8 C21 11 25 12 23 15" /></svg>,
  palette: <svg {...ic}><path className="draw" pathLength={1} d="M24 6 C13 6 6 14 6 24 C6 34 13 42 22 42 C27 42 26 37 29 35 C32 33 42 36 42 26 C42 14 34 6 24 6 Z" /><circle cx="15" cy="22" r="2.2" /><circle cx="22" cy="14" r="2.2" /><circle cx="32" cy="16" r="2.2" /></svg>,
  compass: <svg {...ic}><circle className="draw" pathLength={1} cx="24" cy="24" r="17" /><path className="draw" pathLength={1} d="M31 17 L27 27 L17 31 L21 21 Z" /></svg>,
  moon: <svg {...ic}><path className="draw" pathLength={1} d="M32 8 C22 10 16 18 16 27 C16 36 22 42 31 42 C36 42 40 40 42 36 C32 38 26 30 28 21 C29 15 30 11 32 8 Z" /><path d="M10 12 l1.6 3.2 L15 16 l-3.4 1.2 L10 20.5 8.6 17.2 5 16 l3.4 -.8 z" /></svg>,
  stetho: <svg {...ic}><path className="draw" pathLength={1} d="M12 6 V20 C12 28 18 32 24 32 C30 32 36 28 36 20 V6 M24 32 V36 C24 42 30 44 34 44 C39 44 41 40 41 36" /><circle cx="41" cy="31" r="4" /></svg>,
  leaf: <svg {...ic}><path className="draw" pathLength={1} d="M10 38 C8 22 18 10 40 8 C40 28 30 38 10 38 Z M10 38 L28 20" /></svg>,
}

/* ── Doctor-theme line art ── */
export function Asclepius(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 200" aria-hidden {...props}>
      <g {...S}>
        {P('M50 12 V194', 'staff', 1.8)}
        <circle cx="50" cy="7" r="4" pathLength={1} strokeDasharray="1" className="draw" strokeWidth="1.2" />
        {P('M50 176 C14 166 14 142 50 134 C86 126 86 102 50 94 C14 86 14 62 50 54 C70 50 74 38 62 30 C56 27 52 30 55 35', 'snake', 1.6)}
        {P('M62 30 l9 -2 M62 30 l8 5', 'tongue', .9)}
        {P('M34 194 H66', 'base', 1.4)}
      </g>
    </svg>
  )
}

export function Heart(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 130" aria-hidden {...props}>
      <g {...S}>
        {P('M60 122 C30 100 8 78 8 48 C8 26 24 12 42 14 C52 15 58 22 60 30 C62 22 68 15 78 14 C96 12 112 26 112 48 C112 78 90 100 60 122 Z', 'h', 1.5)}
        {P('M63 30 C63 14 71 5 85 5 C97 5 101 13 97 21', 'a', 1.3)}
        {P('M54 32 C52 16 44 8 33 8', 'b', 1.3)}
        {P('M40 46 C46 56 56 58 60 72', 'c', .9)}
        {P('M82 46 C74 56 66 60 62 76', 'd', .9)}
        {P('M28 62 C38 68 46 80 54 94', 'e', .9)}
        {P('M92 62 C84 70 76 82 68 96', 'f', .9)}
        {P('M30 40 C34 32 42 30 48 34', 'g', .8)}
      </g>
    </svg>
  )
}

export function Stethoscope(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 140" aria-hidden {...props}>
      <g {...S}>
        {P('M30 8 V42 C30 64 46 72 60 72 C74 72 90 64 90 42 V8', 'e', 1.6)}
        {P('M60 72 V98 C60 118 72 128 86 128 C102 128 108 114 108 102', 't', 1.6)}
        <circle cx="108" cy="92" r="10" pathLength={1} strokeDasharray="1" className="draw" strokeWidth="1.5" />
        <circle cx="108" cy="92" r="4" pathLength={1} strokeDasharray="1" className="draw" strokeWidth="1" />
        <circle cx="30" cy="7" r="3.5" strokeWidth="1.2" /><circle cx="90" cy="7" r="3.5" strokeWidth="1.2" />
      </g>
    </svg>
  )
}

/** ECG line. `live` adds a travelling pulse (CSS). */
export function Pulse({ className = '', live = false }: { className?: string; live?: boolean }) {
  const d = 'M0 20 H78 L88 20 L96 8 L106 34 L114 4 L122 22 L128 20 H182 L192 20 L200 12 L208 28 L214 20 H300'
  return (
    <svg viewBox="0 0 300 40" className={className} preserveAspectRatio="none" aria-hidden>
      <g {...S} strokeWidth="1.4" vectorEffect="non-scaling-stroke">
        <path d={d} pathLength={1} strokeDasharray="1" className="draw" opacity={live ? .35 : 1} vectorEffect="non-scaling-stroke" />
        {live && <path d={d} pathLength={1} className="pulse-trace" strokeWidth="2" vectorEffect="non-scaling-stroke" />}
      </g>
    </svg>
  )
}
