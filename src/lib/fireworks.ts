/** A few fireworks bursts over the page. Skipped when reduced motion is on. */
export function fireworks(bursts = 6, z = 96, at?: { x: number; y: number }) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true')
  Object.assign(cv.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: String(z) })
  const dpr = Math.min(window.devicePixelRatio || 1, 2), W = window.innerWidth, H = window.innerHeight
  cv.width = W * dpr; cv.height = H * dpr; document.body.appendChild(cv)
  const ctx = cv.getContext('2d')!; ctx.scale(dpr, dpr)
  const cols = ['#E0C88F', '#B9A3CF', '#E8B7AA', '#9CC4BC', '#FBF6EC']
  type P = { x: number; y: number; px: number; py: number; vx: number; vy: number; life: number; max: number; c: string }
  const ps: P[] = []; const flashes: { x: number; y: number; t: number }[] = []
  const t0 = performance.now(); const launched = new Set<number>()
  const burst = (x: number, y: number) => {
    const c = cols[(Math.random() * cols.length) | 0], c2 = cols[(Math.random() * cols.length) | 0]
    flashes.push({ x, y, t: performance.now() })
    for (let i = 0; i < 70; i++) { const a = Math.random() * 6.283, s = Math.random() * 4.6 + 1.2; ps.push({ x, y, px: x, py: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 70 + Math.random() * 40, c: i % 3 ? c : c2 }) }
  }
  const tick = (now: number) => {
    const k = now - t0
    for (let i = 0; i < bursts; i++) if (!launched.has(i) && k > i * 480) { launched.add(i); if (at) burst(at.x, at.y); else burst(W * (.14 + Math.random() * .72), H * (.1 + Math.random() * .36)) }
    ctx.clearRect(0, 0, W, H)
    for (const f of flashes) { const a = 1 - (now - f.t) / 260; if (a > 0) { ctx.fillStyle = `rgba(255,244,214,${a * .55})`; ctx.beginPath(); ctx.arc(f.x, f.y, 26 * (1 - a) + 6, 0, 6.283); ctx.fill() } }
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i]; p.px = p.x; p.py = p.y; p.vx *= .985; p.vy = p.vy * .985 + .05; p.x += p.vx; p.y += p.vy; p.life++
      const a = 1 - p.life / p.max; if (a <= 0) { ps.splice(i, 1); continue }
      ctx.strokeStyle = p.c; ctx.globalAlpha = a; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke()
    }
    ctx.globalAlpha = 1
    if (k < bursts * 480 + 2200 || ps.length) requestAnimationFrame(tick); else cv.remove()
  }
  requestAnimationFrame(tick)
}
