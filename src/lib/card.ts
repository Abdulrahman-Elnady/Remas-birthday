import { site } from '../config/site.config'
import { arabicOn } from '../components/ui/Bi'

/** Draws the "Dr. Remas" lock-screen card as a real picture (iPhone proportions, 1170 x 2532).
 *  The top third stays calm on purpose: that is where the phone puts its own clock. */
export const CARD_W = 1170
export const CARD_H = 2532

const C = { ivory: '#FBF6EC', lilac: '#B9A3CF', lilacLt: '#D9CCE6', teal: '#7DA39B', tealLt: '#A9CBC3', gold: '#B69A69', goldLt: '#E6D3A0', goldDeep: '#76602F', plum: '#3A2E36' }

export function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

/** Letter-spaced text drawn letter by letter (works in every browser; never use for Arabic). */
export function tracked(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, gap: number) {
  const w = [...text].map(ch => ctx.measureText(ch).width)
  const total = w.reduce((a, b) => a + b, 0) + gap * (w.length - 1)
  let x = cx - total / 2
  const align = ctx.textAlign; ctx.textAlign = 'left'
  ;[...text].forEach((ch, i) => { ctx.fillText(ch, x, y); x += w[i] + gap })
  ctx.textAlign = align
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(' '), lines: string[] = []; let cur = ''
  for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w } else cur = t }
  if (cur) lines.push(cur)
  return lines
}

export function cross(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  const t = s * .34
  ctx.fillRect(x - t / 2, y - s / 2, t, s); ctx.fillRect(x - s / 2, y - t / 2, s, t)
}

function seal(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number) {
  const N = 30, A = R * .045
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 26
  ctx.beginPath()
  for (let i = 0; i <= 360; i++) { const a = (i / 360) * Math.PI * 2, r = R + A * Math.sin(a * N); const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y) }
  ctx.closePath()
  const g = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R * 1.1)
  g.addColorStop(0, '#F1E2B4'); g.addColorStop(.45, C.gold); g.addColorStop(1, C.goldDeep)
  ctx.fillStyle = g; ctx.fill()
  ctx.restore()
  // rings
  ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(58,46,54,.5)'
  ctx.beginPath(); ctx.arc(cx, cy, R * .8, 0, Math.PI * 2); ctx.stroke()
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,244,214,.55)'
  ctx.beginPath(); ctx.arc(cx, cy, R * .74, 0, Math.PI * 2); ctx.stroke(); ctx.restore()
  // rod of Asclepius, pressed into the wax (a light pass offset by 2px, then the dark pass)
  const k = (R * 1.32) / 182, X = (x: number) => cx + (x - 50) * k, Y = (y: number) => cy + (y - 103) * k
  const draw = (dx: number, dy: number, col: string, lw: number) => {
    ctx.save(); ctx.translate(dx, dy); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.beginPath(); ctx.moveTo(X(50), Y(14)); ctx.lineTo(X(50), Y(192)); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(X(34), Y(192)); ctx.lineTo(X(66), Y(192)); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(X(50), Y(176))
    ctx.bezierCurveTo(X(14), Y(166), X(14), Y(142), X(50), Y(134)); ctx.bezierCurveTo(X(86), Y(126), X(86), Y(102), X(50), Y(94))
    ctx.bezierCurveTo(X(14), Y(86), X(14), Y(62), X(50), Y(54)); ctx.bezierCurveTo(X(70), Y(50), X(74), Y(38), X(62), Y(30)); ctx.bezierCurveTo(X(56), Y(27), X(52), Y(30), X(55), Y(35))
    ctx.stroke(); ctx.restore()
  }
  draw(-2.5, -2.5, 'rgba(255,244,214,.6)', 10); draw(0, 0, '#4A3B26', 9)
  ctx.fillStyle = '#4A3B26'; ctx.beginPath(); ctx.arc(X(50), Y(8), 11, 0, Math.PI * 2); ctx.fill()
}

export async function renderCard(): Promise<HTMLCanvasElement> {
  const W = CARD_W, H = CARD_H
  const cfg = site.card, name = site.finale.doctor
  const fonts = ['400 100px "Pinyon Script"', 'italic 500 50px "Cormorant Garamond"', '500 40px "Cormorant Garamond"', '400 60px Amiri']
  try { await Promise.all([...fonts.map(f => document.fonts.load(f, 'Dr. Remas Future')), document.fonts.load('400 60px Amiri', 'د. ريماس')]) } catch { /* fall back to system fonts */ }

  const cv = document.createElement('canvas'); cv.width = W; cv.height = H
  const ctx = cv.getContext('2d')!
  const rand = rng(1612)

  // wallpaper
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#2E2434'); bg.addColorStop(.55, '#241C2A'); bg.addColorStop(1, '#181220')
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H)
  let g = ctx.createRadialGradient(W / 2, H * .52, 0, W / 2, H * .52, W * .95)
  g.addColorStop(0, 'rgba(185,163,207,.42)'); g.addColorStop(.45, 'rgba(111,94,134,.16)'); g.addColorStop(1, 'rgba(36,28,42,0)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  g = ctx.createRadialGradient(W * .1, H * .98, 0, W * .1, H * .98, W * .8)
  g.addColorStop(0, 'rgba(232,183,170,.2)'); g.addColorStop(1, 'rgba(232,183,170,0)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)

  // dust: tiny dots and teal crosses
  for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(251,246,236,${.1 + rand() * .3})`; ctx.beginPath(); ctx.arc(rand() * W, rand() * H, .8 + rand() * 2.6, 0, Math.PI * 2); ctx.fill() }
  for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(125,163,155,${.16 + rand() * .2})`; cross(ctx, rand() * W, H * .3 + rand() * H * .62, 14 + rand() * 14) }

  // heartbeat line through the seal
  const cy = H * .5, R = 190
  const beat = (x0: number, dir: number) => [[x0 - 70 * dir, 0], [x0 - 30 * dir, 0], [x0 - 14 * dir, -34], [x0, 52], [x0 + 18 * dir, -120], [x0 + 38 * dir, 24], [x0 + 52 * dir, 0], [x0 + 110 * dir, 0]]
  const pts: number[][] = [[0, 0], ...beat(300, 1), ...beat(870, 1), [W, 0]]
  const lg = ctx.createLinearGradient(0, 0, W, 0)
  lg.addColorStop(0, 'rgba(185,163,207,0)'); lg.addColorStop(.18, 'rgba(185,163,207,.9)'); lg.addColorStop(.82, 'rgba(185,163,207,.9)'); lg.addColorStop(1, 'rgba(185,163,207,0)')
  ctx.save(); ctx.strokeStyle = lg; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(185,163,207,.8)'; ctx.shadowBlur = 18
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, cy + y) : ctx.moveTo(x, cy + y))); ctx.stroke(); ctx.restore()

  seal(ctx, W / 2, cy, R)

  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center'
  // kicker
  if (cfg.kicker.en) { ctx.font = '500 34px "Cormorant Garamond", serif'; ctx.fillStyle = C.goldLt; tracked(ctx, cfg.kicker.en.toUpperCase(), W / 2, cy - R - 78, 11) }
  // name
  ctx.save(); ctx.shadowColor = 'rgba(185,163,207,.55)'; ctx.shadowBlur = 36
  ctx.font = '400 214px "Pinyon Script", "Cormorant Garamond", cursive'; ctx.fillStyle = C.ivory
  const nameY = cy + R + 250
  ctx.fillText(name.en, W / 2, nameY); ctx.restore()
  let y = nameY + 40
  // hairline with a teal cross
  const hl = ctx.createLinearGradient(W * .22, 0, W * .78, 0); hl.addColorStop(0, 'rgba(182,154,105,0)'); hl.addColorStop(.5, 'rgba(230,211,160,.95)'); hl.addColorStop(1, 'rgba(182,154,105,0)')
  y += 26; ctx.fillStyle = hl; ctx.fillRect(W * .22, y, W * .56, 2)
  ctx.fillStyle = C.teal; cross(ctx, W / 2, y + 1, 30)
  y += 22
  // Arabic name
  if (arabicOn() && name.ar) { y += 84; ctx.direction = 'rtl'; ctx.font = '400 88px Amiri, serif'; ctx.fillStyle = C.lilacLt; ctx.fillText(name.ar, W / 2, y); ctx.direction = 'ltr' }
  // short line
  ctx.font = 'italic 500 58px "Cormorant Garamond", serif'; ctx.fillStyle = 'rgba(251,246,236,.88)'
  y += 92
  for (const ln of wrap(ctx, cfg.line.en, W * .76)) { ctx.fillText(ln, W / 2, y); y += 70 }
  if (arabicOn() && cfg.line.ar) { ctx.direction = 'rtl'; ctx.font = '400 54px Amiri, serif'; ctx.fillStyle = 'rgba(217,204,230,.92)'; y += 8; ctx.fillText(cfg.line.ar, W / 2, y); ctx.direction = 'ltr' }
  // foot (sits below the line, well above the phone's flashlight and camera buttons)
  if (cfg.foot.en) { ctx.font = '500 32px "Cormorant Garamond", serif'; ctx.fillStyle = 'rgba(230,211,160,.85)'; tracked(ctx, cfg.foot.en.toUpperCase(), W / 2, y + 150, 9) }

  // soft vignette
  g = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75)
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.4)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  return cv
}

/** Saves the card: on iPhone the share sheet (with "Save Image"), elsewhere a normal download. */
export async function saveCard(cv: HTMLCanvasElement, filename: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const blob: Blob | null = await new Promise(res => cv.toBlob(res, 'image/png'))
  if (!blob) return 'cancelled'
  const file = new File([blob], filename, { type: 'image/png' })
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
  if (nav.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: site.finale.doctor.en }); return 'shared' } catch (e) { if ((e as DOMException).name === 'AbortError') return 'cancelled' }
  }
  const url = URL.createObjectURL(blob), a = document.createElement('a')
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  return 'downloaded'
}
