import { useEffect, useState } from 'react'
import { gsap, ScrollTrigger, MOTION_OK } from './lib/gsap'
import Opening from './sections/Opening'
import LockScreen from './sections/LockScreen'
import { onShake } from './lib/gyro'
import { confetti } from './lib/confetti'
import { fireworks } from './lib/fireworks'
import PinGate from './sections/PinGate'
import Hero from './sections/Hero'
import Developing from './sections/Developing'
import PatientChart from './sections/PatientChart'
import Keepsake from './sections/Keepsake'
import Handwriting from './sections/Handwriting'
import Heartbeat from './sections/Heartbeat'
import Constellation from './sections/Constellation'
import XRay from './sections/XRay'
import Calligraphy from './sections/Calligraphy'
import DnaScene from './sections/DnaScene'
import Road from './sections/Road'
import Wishes from './sections/Wishes'
import Calling from './sections/Calling'
import Report from './sections/Report'
import Voices from './sections/Voices'
import Gallery from './sections/Gallery'
import Birthday from './sections/Birthday'
import Finale from './sections/Finale'
import Cursor from './components/ui/Cursor'
import ScrollProgress from './components/ui/ScrollProgress'
import FloatingNav from './components/ui/FloatingNav'
import MusicToggle from './components/ui/MusicToggle'

export default function App() {
  const [unlocked, setUnlocked] = useState(false)
  const [lockDone, setLockDone] = useState(false)
  const [entered, setEntered] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    document.body.classList.add('locked')
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])
  useEffect(() => {
    if (!done) return
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      gsap.utils.toArray<HTMLElement>('.rise3d').forEach(el => gsap.fromTo(el, { autoAlpha: 0, y: 80, rotationX: 24, transformPerspective: 1100, transformOrigin: '50% 100%' }, { autoAlpha: 1, y: 0, rotationX: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 97%', end: 'top 60%', scrub: .7 } }))
      ;['road', 'calling', 'report', 'chart', 'voices'].forEach(id => { const el = document.getElementById(id); if (el) gsap.fromTo(el, { clipPath: 'inset(4% 5% 0% 5% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 99%', end: 'top 52%', scrub: .6 } }) })
      gsap.utils.toArray<SVGPathElement>('.pb-line').forEach(l => { gsap.set(l, { strokeDashoffset: 1 }); gsap.to(l, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: l, start: 'top 92%', end: 'top 50%', scrub: .6 } }) })
      gsap.utils.toArray<HTMLElement>('.tw-group').forEach(g => {
        const w = g.querySelectorAll('.tw'); gsap.set(w, { yPercent: 118, rotationX: -75, transformOrigin: '50% 100%', transformPerspective: 600 })
        ScrollTrigger.create({ trigger: g, start: 'top 88%', once: true, onEnter: () => gsap.to(w, { yPercent: 0, rotationX: 0, duration: 1.2, stagger: .09, ease: 'power3.out' }) })
      })
    })
    return () => mm.revert()
  }, [done])
  useEffect(() => (done ? onShake(() => { confetti(3000, 95); fireworks(2) }) : undefined), [done])
  useEffect(() => { if (done) { document.body.classList.remove('locked'); setTimeout(() => ScrollTrigger.refresh(), 50) } }, [done])

  return (
    <>
      <main>
        <section id="portrait"><Hero entered={entered} /><Developing /></section>
        <DnaScene />
        <Road />
        <Calling />
        <Handwriting />
        <Report />
        <PatientChart />
        <XRay />
        <Wishes />
        <Gallery />
        <Voices />
        <Constellation />
        <Birthday />
        <Heartbeat />
        <Finale />
        <Calligraphy />
        <Keepsake />
      </main>
      {!unlocked && <PinGate onUnlock={() => setUnlocked(true)} />}
      {unlocked && !lockDone && <LockScreen onDone={() => setLockDone(true)} />}
      {lockDone && !done && <Opening onEnter={() => setEntered(true)} onDone={() => setDone(true)} />}
      <div aria-hidden className="grain-layer" />
      <Cursor />
      {done && <ScrollProgress />}
      <FloatingNav visible={done} />
      <MusicToggle visible={done} />
    </>
  )
}
