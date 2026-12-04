import { useEffect, useRef } from 'react'

type Kind = 'dust' | 'gold' | 'med'
/** Lightweight canvas particles. Pauses off-screen and when motion is reduced. */
export default function Particles({ kind = 'dust', density = 1, className = '' }: { kind?: Kind; density?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, raf = 0, visible = true
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    resize()
    const n = Math.round((w < 700 ? 26 : 52) * density)
    const col = kind === 'gold' ? '222,190,120' : kind === 'med' ? '182,154,105' : '233,217,188'
    const ps = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.6 + .4,
      vx: (Math.random() - .5) * .12, vy: kind === 'gold' ? -(Math.random() * .22 + .06) : (Math.random() - .5) * .1,
      a: Math.random() * .55 + .15, ph: Math.random() * 6.28,
    }))
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      for (const p of ps) {
        if (!reduce && visible) { p.x += p.vx + Math.sin(t / 2600 + p.ph) * .08; p.y += p.vy; if (p.y < -4) p.y = h + 4; if (p.y > h + 4) p.y = -4; if (p.x < -4) p.x = w + 4; if (p.x > w + 4) p.x = -4 }
        const tw = .6 + .4 * Math.sin(t / 900 + p.ph)
        if (kind === 'med') { const L = p.r * 4 + 2; ctx.strokeStyle = `rgba(${col},${p.a * tw * .8})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x - L, p.y); ctx.lineTo(p.x + L, p.y); ctx.moveTo(p.x, p.y - L); ctx.lineTo(p.x, p.y + L); ctx.stroke(); continue }
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2)
        g.addColorStop(0, `rgba(${col},${p.a * tw})`); g.addColorStop(1, `rgba(${col},0)`)
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill()
      }
      if (!reduce && visible) raf = requestAnimationFrame(draw)
    }
    draw(0)
    const io = new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was && !reduce) raf = requestAnimationFrame(draw) })
    io.observe(cv)
    const ro = new ResizeObserver(resize); ro.observe(cv)
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect() }
  }, [kind, density])
  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}
