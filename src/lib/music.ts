import { site } from '../config/site.config'
import { asset } from './utils'
import { gsap } from './gsap'

let a: HTMLAudioElement | null = null
const subs = new Set<() => void>()
const notify = () => subs.forEach(f => f())

export function audio() {
  if (!a && site.music.src) {
    a = new Audio(asset(site.music.src)); a.loop = true; a.preload = 'auto'
    a.addEventListener('play', notify); a.addEventListener('pause', notify)
  }
  return a
}
export const isPlaying = () => !!a && !a.paused
export const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }

/** Call from a tap/click handler. Fades in gently. */
export function playMusic() {
  const el = audio(); if (!el) return
  el.volume = 0
  el.play().then(() => gsap.to(el, { volume: .75, duration: 4, ease: 'power1.in' })).catch(() => {})
}
export function pauseMusic() { a?.pause() }

/** Lets a singer's song take over, then hands the room back to the background song. */
let wasOn = false
export function duckMusic() { if (isPlaying()) { wasOn = true; a!.pause() } }
export function resumeMusic() { if (holds > 0) return; if (wasOn) { wasOn = false; playMusic() } }

/** While something else owns the sound (the name-the-song game), nobody may bring the background song back. */
let holds = 0
export function holdMusic() { holds++; duckMusic() }
export function releaseMusic() { holds = Math.max(0, holds - 1); resumeMusic() }
