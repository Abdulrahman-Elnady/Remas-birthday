import { useEffect, useRef, useState } from 'react'
import { site } from '../../config/site.config'
import { confetti } from '../../lib/confetti'
import { Ar, En } from './Bi'

/** Scratch-off surprise: works with a finger on a phone. */
export default function ScratchCard() {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null)
  const [done, setDone] = useState(false)
  const s = site.birthday.scratch
  const finish = () => { if (done) return; setDone(true); confetti(3000, 95) }

  useEffect(() => {
    const c = cv.current!, ctx = c.getContext('2d', { willReadFrequently: true })!
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const r = box.current!.getBoundingClientRect(); const W = r.width, H = r.height
    c.width = W * dpr; c.height = H * dpr; ctx.scale(dpr, dpr)
    const g = ctx.createLinearGradient(0, 0, W, H)
    g.addColorStop(0, '#CDBBE0'); g.addColorStop(.35, '#E8D49C'); g.addColorStop(.6, '#D8C6EA'); g.addColorStop(1, '#B9A3CF')
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    ctx.globalAlpha = .35; ctx.fillStyle = '#fff'
    for (let i = 0; i < 90; i++) { ctx.beginPath(); ctx.arc(Math.random() * W, Math.random() * H, Math.random() * 1.6 + .3, 0, 6.283); ctx.fill() }
    ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(58,46,66,.7)'; ctx.font = '600 15px system-ui, -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText('SCRATCH HERE', W / 2, H / 2 - 10); ctx.font = '22px serif'; ctx.fillText('✦  ✦  ✦', W / 2, H / 2 + 16)
    let down = false, last: { x: number; y: number } | null = null, n = 0
    const pos = (e: PointerEvent) => { const b = c.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top } }
    const scratch = (p: { x: number; y: number }) => {
      ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = 38; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      ctx.beginPath(); ctx.moveTo(last ? last.x : p.x, last ? last.y : p.y); ctx.lineTo(p.x + .01, p.y); ctx.stroke(); last = p
      if (++n % 6 === 0) {
        const d = ctx.getImageData(0, 0, c.width, c.height).data; let clear = 0, tot = 0
        for (let i = 3; i < d.length; i += 64) { tot++; if (d[i] < 40) clear++ }
        if (clear / tot > .5) finish()
      }
    }
    const dn = (e: PointerEvent) => { down = true; last = null; c.setPointerCapture(e.pointerId); scratch(pos(e)) }
    const mv = (e: PointerEvent) => { if (down) scratch(pos(e)) }
    const up = () => { down = false; last = null }
    c.addEventListener('pointerdown', dn); c.addEventListener('pointermove', mv); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up)
    return () => { c.removeEventListener('pointerdown', dn); c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up) }
  }, [])

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center">
      <Ar keep v={s.title} as="p" className="text-xl text-lilac" /><En v={s.title} as="p" className="font-script text-4xl text-ivory" />
      <div ref={box} className="relative mt-4 h-[168px] w-[min(86vw,340px)] overflow-hidden rounded-2xl shadow-[0_24px_30px_-14px_rgba(0,0,0,.55)]">
        <div className="paper-ivory absolute inset-0 grid place-items-center px-6 text-center text-walnut">
          <div><En v={s.prize} as="p" className="font-script text-[1.9rem] leading-tight" /><Ar keep v={s.prize} as="p" className="hand-ar mt-1 text-lg text-lilacDeep" /></div>
        </div>
        <canvas ref={cv} aria-hidden className="absolute inset-0 h-full w-full transition-opacity duration-1000" style={{ touchAction: 'none', opacity: done ? 0 : 1, pointerEvents: done ? 'none' : 'auto' }} />
      </div>
      <button onClick={finish} className="sr-only focus:not-sr-only focus:mt-3 focus:text-ivory">Reveal the surprise</button>
    </div>
  )
}
