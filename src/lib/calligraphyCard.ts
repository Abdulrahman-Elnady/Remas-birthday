import { site } from '../config/site.config'
import { nameCalligraphy } from '../art/nameCalligraphy'
import { CARD_H, CARD_W, cross, rng, tracked } from './card'

/** Draws her name in calligraphy as a phone wallpaper (1170 x 2532). The top third stays calm for the phone's own clock. */
export async function renderCalligraphyCard(): Promise<HTMLCanvasElement> {
  const W = CARD_W, H = CARD_H, c = site.calligraphy
  const baked = c.name === nameCalligraphy.text
  try { await Promise.all([document.fonts.load('400 120px Amiri', c.name), document.fonts.load('500 40px "Cormorant Garamond"', 'Remas')]) } catch { /* system fonts will do */ }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H
  const ctx = cv.getContext('2d')!, rand = rng(2026)
  const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2E2434'); bg.addColorStop(.55, '#241C2A'); bg.addColorStop(1, '#181220')
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H)
  let g = ctx.createRadialGradient(W / 2, H * .55, 0, W / 2, H * .55, W)
  g.addColorStop(0, 'rgba(185,163,207,.38)'); g.addColorStop(.5, 'rgba(111,94,134,.14)'); g.addColorStop(1, 'rgba(36,28,42,0)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 80; i++) { ctx.fillStyle = `rgba(251,246,236,${.1 + rand() * .3})`; ctx.beginPath(); ctx.arc(rand() * W, rand() * H, .8 + rand() * 2.4, 0, Math.PI * 2); ctx.fill() }
  for (let i = 0; i < 12; i++) { ctx.fillStyle = `rgba(125,163,155,${.16 + rand() * .2})`; cross(ctx, rand() * W, H * .3 + rand() * H * .62, 14 + rand() * 14) }

  const cy = H * .5
  if (baked) {
    const [vx, vy, vw, vh] = nameCalligraphy.viewBox.split(' ').map(Number)
    const k = (W * .8) / vw
    ctx.save(); ctx.translate(W / 2 - (vx + vw / 2) * k, cy - (vy + vh / 2) * k); ctx.scale(k, k)
    const p = new Path2D(nameCalligraphy.contours.join(' '))
    const gold = ctx.createLinearGradient(0, vy, 0, vy + vh); gold.addColorStop(0, '#F6E9C2'); gold.addColorStop(.5, '#DDBF7E'); gold.addColorStop(1, '#A98B52')
    ctx.shadowColor = 'rgba(230,211,160,.55)'; ctx.shadowBlur = 50 / k
    ctx.fillStyle = gold; ctx.fill(p, 'nonzero')
    ctx.restore()
  } else {
    ctx.save(); ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.font = '400 380px Amiri, serif'
    ctx.shadowColor = 'rgba(230,211,160,.55)'; ctx.shadowBlur = 50; ctx.fillStyle = '#E6D3A0'; ctx.fillText(c.name, W / 2, cy + 120); ctx.restore()
  }
  const y = cy + 330
  const hl = ctx.createLinearGradient(W * .22, 0, W * .78, 0); hl.addColorStop(0, 'rgba(182,154,105,0)'); hl.addColorStop(.5, 'rgba(230,211,160,.95)'); hl.addColorStop(1, 'rgba(182,154,105,0)')
  ctx.fillStyle = hl; ctx.fillRect(W * .22, y, W * .56, 2); ctx.fillStyle = '#7DA39B'; cross(ctx, W / 2, y + 1, 30)
  if (c.sub.en) { ctx.textAlign = 'center'; ctx.font = '500 38px "Cormorant Garamond", serif'; ctx.fillStyle = '#E6D3A0'; tracked(ctx, c.sub.en.toUpperCase(), W / 2, y + 90, 14) }
  g = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.4)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  return cv
}
