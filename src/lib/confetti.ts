/** A short, cheerful confetti burst (skipped when reduced motion is on). */
export function confetti(ms = 3200, z = 65) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true')
  Object.assign(cv.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: String(z) })
  const dpr = Math.min(window.devicePixelRatio || 1, 2), W = window.innerWidth, H = window.innerHeight
  cv.width = W * dpr; cv.height = H * dpr; document.body.appendChild(cv)
  const ctx = cv.getContext('2d')!; ctx.scale(dpr, dpr)
  const cols = ['#B69A69', '#E0C88F', '#E8B7AA', '#B9A3CF', '#7DA39B', '#FBF6EC']
  const ps = Array.from({ length: 110 }, () => ({ x: W / 2 + (Math.random() - .5) * 120, y: H * .55, vx: (Math.random() - .5) * 11, vy: -Math.random() * 13 - 4, w: Math.random() * 7 + 4, h: Math.random() * 4 + 3, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, c: cols[(Math.random() * cols.length) | 0] }))
  const t0 = performance.now()
  const tick = (t: number) => {
    const k = t - t0; ctx.clearRect(0, 0, W, H)
    for (const p of ps) { p.vy += .26; p.vx *= .992; p.x += p.vx; p.y += p.vy; p.r += p.vr
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - k / ms); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore() }
    if (k < ms) requestAnimationFrame(tick); else cv.remove()
  }
  requestAnimationFrame(tick)
}
