import { useEffect, useLayoutEffect, useRef } from 'react'
import { site } from '../config/site.config'
import { gsap, MOTION_OK } from '../lib/gsap'
import { Ar, En } from '../components/ui/Bi'

const d = site.dna
const N = 30
const letters = ['A', 'T', 'G', 'C']
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n))

/** Pinned interlude: a 3D double helix that winds up and spins faster as you scroll. */
export default function DnaScene() {
  const root = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null)
  const prog = useRef({ p: 1 })

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const ctx = gsap.context(() => {
        prog.current.p = 0
        gsap.set('.dna-t', { autoAlpha: 0, y: 24, rotationX: -40, transformPerspective: 700, transformOrigin: '50% 100%' })
        gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: '+=230%', pin: true, scrub: .7, anticipatePin: 1, onUpdate: s => { prog.current.p = s.progress } } })
          .to('.dna-t', { autoAlpha: 1, y: 0, rotationX: 0, stagger: .22, duration: .35, ease: 'power2.out' }, .22)
          .to({}, { duration: .9 })
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  useEffect(() => {
    const c = cv.current!, g = c.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, raf = 0, vis = true
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const fit = () => { const r = c.getBoundingClientRect(); W = r.width; H = r.height; c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0) }
    fit()
    const draw = (now: number) => {
      const p = prog.current.p, t = now / 1000
      g.clearRect(0, 0, W, H)
      const wide = W >= 800, cx = wide ? W * .7 : W * .5, cy = wide ? H * .5 : H * .33
      const ease = 1 - Math.pow(1 - clamp(p * 1.3), 3)
      const R = Math.min(W * (wide ? .15 : .26), 150) * (.2 + .8 * ease), rot = (reduce ? 0 : t * .55) + p * 9
      const gap = (H * (wide ? .95 : .6)) / N, F = 560
      const glow = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * .5)
      glow.addColorStop(0, 'rgba(185,163,207,.22)'); glow.addColorStop(1, 'rgba(185,163,207,0)')
      g.fillStyle = glow; g.fillRect(0, 0, W, H)
      g.save(); g.translate(cx, cy); g.rotate(-.2)
      type Pt = { x: number; y: number; z: number; s: number; k: number }
      const A: Pt[] = [], B: Pt[] = [], items: { z: number; f: () => void }[] = []
      for (let i = 0; i < N; i++) {
        const y0 = (i - N / 2) * gap, th = i * .52 + rot
        const mk = (off: number, k: number): Pt => { const a = th + off, z = Math.sin(a) * R, s = F / (F - z); return { x: Math.cos(a) * R * s, y: y0 * s, z, s, k } }
        const a = mk(0, 0), b = mk(Math.PI, 1); A.push(a); B.push(b)
        const zm = (a.z + b.z) / 2, depth = (zm + R) / (2 * R + .001)
        items.push({ z: zm, f: () => {
          g.strokeStyle = `rgba(224,200,143,${.28 + .4 * depth})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke()
          const L = letters[i % 4], pair = letters[(i % 4) ^ 1]
          g.font = `${Math.max(8, 10 * (a.s + b.s) / 2)}px serif`; g.fillStyle = `rgba(251,246,236,${.2 + .5 * depth})`; g.textAlign = 'center'; g.textBaseline = 'middle'
          g.fillText(L, a.x + (b.x - a.x) * .22, a.y + (b.y - a.y) * .22); g.fillText(pair, a.x + (b.x - a.x) * .78, a.y + (b.y - a.y) * .78)
        } })
        for (const q of [a, b]) items.push({ z: q.z, f: () => {
          const dd = (q.z + R) / (2 * R + .001), r = (4 + 3 * dd) * q.s
          g.fillStyle = q.k ? `rgba(125,163,155,${.35 + .65 * dd})` : `rgba(185,163,207,${.35 + .65 * dd})`
          g.shadowColor = q.k ? 'rgba(156,196,188,.7)' : 'rgba(185,163,207,.8)'; g.shadowBlur = 10 * dd
          g.beginPath(); g.arc(q.x, q.y, r, 0, 6.283); g.fill(); g.shadowBlur = 0
        } })
      }
      for (const S of [A, B]) { g.lineWidth = 1.6; g.strokeStyle = S === A ? 'rgba(185,163,207,.38)' : 'rgba(125,163,155,.38)'; g.beginPath(); S.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke() }
      items.sort((u, v) => u.z - v.z).forEach(i => i.f())
      g.restore()
      if (!reduce && vis) raf = requestAnimationFrame(draw)
    }
    draw(performance.now())
    const io = new IntersectionObserver(([e]) => { const was = vis; vis = e.isIntersecting; if (vis && !was && !reduce) raf = requestAnimationFrame(draw) }); io.observe(c)
    const ro = new ResizeObserver(() => { fit(); if (reduce) draw(performance.now()) }); ro.observe(c)
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect() }
  }, [])

  return (
    <section ref={root} id="dna" className="relative h-[100svh] overflow-hidden text-ivory" style={{ background: 'radial-gradient(ellipse at 70% 40%, #4B3D55 0%, #2E2434 55%, #241C2A 100%)' }}>
      <canvas ref={cv} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="relative z-10 flex h-full items-end px-7 pb-[12svh] md:items-center md:pb-0 md:pl-[8vw]">
        <div className="max-w-[26rem] text-center md:text-left">
          <En v={d.title} as="h2" className="dna-t font-serif text-[clamp(2.6rem,7vw,5rem)] italic leading-[1.02]" />
          <Ar keep v={d.title} as="p" className="dna-t hand-ar text-[clamp(1.4rem,3.4vw,2.2rem)] text-lilac md:!text-left" />
          <En v={d.sub} as="p" className="dna-t mt-4 text-lg text-ivory/85" />
          <p className="dna-t mt-1 text-xs italic text-ivory/55">{d.note}</p>
        </div>
      </div>
    </section>
  )
}
