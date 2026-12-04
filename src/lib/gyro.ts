import { useEffect, useState } from 'react'
import { motionValue } from 'framer-motion'

/** Tilt-your-phone: normalized device orientation (-1..1) + shake detection. iOS asks permission once, on a tap. */
export const gyro = { x: motionValue(0), y: motionValue(0), active: false }
const subs = new Set<() => void>(), shakes = new Set<() => void>()
const notify = () => subs.forEach(f => f())
const clamp = (n: number) => Math.max(-1, Math.min(1, n))
let started = false

export async function enableGyro(): Promise<boolean> {
  if (started) return gyro.active
  const D = (window as unknown as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } }).DeviceOrientationEvent
  if (!D) return false
  try { if (typeof D.requestPermission === 'function' && (await D.requestPermission()) !== 'granted') return false } catch { return false }
  started = true
  let base: { b: number; g: number } | null = null
  window.addEventListener('deviceorientation', e => {
    if (e.beta == null || e.gamma == null) return
    if (!base) base = { b: e.beta, g: e.gamma }
    base.b += (e.beta - base.b) * .003; base.g += (e.gamma - base.g) * .003 // slow re-centering
    gyro.x.set(clamp((e.gamma - base.g) / 22)); gyro.y.set(clamp((e.beta - base.b) / 22))
    if (!gyro.active) { gyro.active = true; notify() }
  })
  let hits = 0, lastHit = 0, lastFire = 0
  window.addEventListener('devicemotion', e => {
    const a = e.accelerationIncludingGravity; if (!a) return
    const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0), now = performance.now()
    if (m > 24 && now - lastHit > 120) { hits = now - lastHit < 700 ? hits + 1 : 1; lastHit = now
      if (hits >= 3 && now - lastFire > 3500) { hits = 0; lastFire = now; shakes.forEach(f => f()) } }
  })
  return true
}
export const onShake = (f: () => void) => { shakes.add(f); return () => { shakes.delete(f) } }
export function useGyroActive() {
  const [a, setA] = useState(gyro.active)
  useEffect(() => { const f = () => setA(gyro.active); subs.add(f); return () => { subs.delete(f) } }, [])
  return a
}
