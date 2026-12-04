import { useSyncExternalStore } from 'react'

/** Her drawn heartbeat, kept as an SVG path in a 300 x 110 box. Lives on her phone only (localStorage). */
export const SIG_W = 300, SIG_H = 110
export type Stroke = [number, number][]
const KEY = 'remas-signature-v1'
export const CLASSIC_BEAT = 'M8 62 L88 62 L104 54 L116 70 L134 14 L152 98 L168 46 L182 62 L292 62'

let current = ''
try { current = localStorage.getItem(KEY) || '' } catch { /* private mode: keep it in memory */ }
const subs = new Set<() => void>()

export const getSignature = () => current
export function setSignature(d: string) {
  current = d
  try { d ? localStorage.setItem(KEY, d) : localStorage.removeItem(KEY) } catch { /* ignore */ }
  subs.forEach(f => f())
}
export function useSignature() {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, getSignature, () => '')
}

/** Fits the strokes into the signature box (keeping their proportions), smooths them, returns an SVG path. */
export function strokesToPath(strokes: Stroke[], pad = 10): string {
  const pts = strokes.flat()
  if (pts.length < 2) return ''
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  const bw = Math.max(x1 - x0, 1), bh = Math.max(y1 - y0, 1)
  const k = Math.min((SIG_W - pad * 2) / bw, (SIG_H - pad * 2) / bh)
  const ox = (SIG_W - bw * k) / 2 - x0 * k, oy = (SIG_H - bh * k) / 2 - y0 * k
  const f = (n: number) => Math.round(n * 10) / 10
  const P = (p: [number, number]): [number, number] => [f(p[0] * k + ox), f(p[1] * k + oy)]
  return strokes.filter(s => s.length > 1).map(s => {
    const q = s.map(P)
    let d = `M${q[0][0]} ${q[0][1]}`
    for (let i = 1; i < q.length - 1; i++) d += ` Q${q[i][0]} ${q[i][1]} ${f((q[i][0] + q[i + 1][0]) / 2)} ${f((q[i][1] + q[i + 1][1]) / 2)}`
    return d + ` L${q[q.length - 1][0]} ${q[q.length - 1][1]}`
  }).join(' ')
}
