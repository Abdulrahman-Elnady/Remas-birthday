import { useState } from 'react'
import { motion } from 'framer-motion'
import { site } from '../config/site.config'
import Particles from '../components/ui/Particles'
import Tilt from '../components/ui/Tilt'
import GiftBox from '../components/art/GiftBox'
import { confetti } from '../lib/confetti'
import { Sprig, Branch, Stethoscope, Asclepius, Pulse } from '../components/art/Botanicals'
import { Ar, En, arabicOn } from '../components/ui/Bi'
import { playMusic } from '../lib/music'
import { enableGyro } from '../lib/gyro'

const halfBg = { backgroundImage: 'radial-gradient(ellipse at 18% 18%, rgba(201,181,211,.16), transparent 50%), radial-gradient(ellipse at 50% 40%, #4B3D55 0%, #3A2E42 55%, #241C2A 100%), var(--grain)', backgroundBlendMode: 'normal' } as const

export default function Opening({ onEnter, onDone }: { onEnter: () => void; onDone: () => void }) {
  const [phase, setPhase] = useState<'idle' | 'fade' | 'open'>('idle')
  const o = site.opening
  const start = () => {
    if (phase !== 'idle') return
    enableGyro() // iPhone asks for motion access here, inside the tap
    playMusic() // must run inside the tap so the browser allows sound
    setTimeout(() => confetti(3600, 100), 350)
    setPhase('fade')
    setTimeout(() => { setPhase('open'); onEnter() }, 900)
    setTimeout(onDone, 900 + 2100)
  }
  const ease = [.76, 0, .24, 1] as const
  return (
    <div className="fixed inset-0 z-[70] overflow-hidden" style={{ pointerEvents: phase === 'open' ? 'none' : 'auto', perspective: 1800 }}>
      {/* two paper doors that part to reveal the portrait */}
      {(['l', 'r'] as const).map(s => (
        <motion.div key={s} aria-hidden className={`absolute top-0 h-full w-1/2 ${s === 'l' ? 'left-0' : 'right-0'}`} style={{ ...halfBg, transformOrigin: s === 'l' ? 'left center' : 'right center' }}
          animate={phase === 'open' ? { rotateY: s === 'l' ? -98 : 98, backgroundColor: '#F2E8D8' } : {}} transition={{ duration: 1.9, ease }}>
          <motion.div className="absolute inset-0" style={{ background: 'var(--parchment)' }} initial={{ opacity: 0 }} animate={{ opacity: phase === 'open' ? 1 : 0 }} transition={{ duration: 1.4, ease: 'easeInOut' }} />
          <div className={`absolute top-0 h-full w-px bg-lilac/60 ${s === 'l' ? 'right-0' : 'left-0'}`} />
        </motion.div>
      ))}
      <motion.div className="absolute inset-0" animate={{ opacity: phase === 'idle' ? 1 : 0 }} transition={{ duration: .9, ease: 'easeInOut' }}>
        <Particles kind="med" />
        <Pulse live className="pointer-events-none absolute inset-x-0 top-[58%] h-24 w-full text-medLight/40" />
        <Sprig className="drift absolute -left-6 bottom-[-6%] h-[60%] w-auto text-lilac/25" style={{ ['--r' as string]: '-8deg', ['--t' as string]: '11s' }} />
        <Sprig className="drift absolute -right-8 top-[-8%] h-[55%] w-auto rotate-180 text-lilac/20" style={{ ['--r' as string]: '172deg', ['--t' as string]: '13s' }} />
        <Branch className="drift absolute left-[8%] top-[12%] w-40 text-lilac/25 sm:w-64" style={{ ['--t' as string]: '10s' }} />
        <Stethoscope className="drift absolute bottom-[12%] right-[8%] h-28 w-auto text-medLight/35 sm:h-44" style={{ ['--t' as string]: '12s', ['--dx' as string]: '-10px' }} />
        <div className="safe-pad relative z-10 flex h-full flex-col items-center justify-center px-7 text-center text-ivory">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2, delay: .3 }} className="mb-6 flex flex-col items-center gap-2 text-lilac [@media(max-height:680px)]:hidden"><Asclepius className="h-16 w-auto text-medLight" /><span className="text-xs uppercase tracking-[.35em]">{o.tag.en}</span><Ar v={o.tag} className="text-sm" /></motion.div>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 2, delay: .6, ease: [.22, 1, .36, 1] }}
            className="max-w-[18ch] font-serif text-[clamp(2rem,6.4vw,4.4rem)] font-medium italic leading-[1.1] sm:max-w-[22ch]">{o.line.en}</motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.8, delay: 1.5 }}>
            <Ar keep v={o.line} as="p" className="mt-4 max-w-[28ch] text-lg text-lilac sm:text-2xl" />
          </motion.div>
          <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.6, delay: 1.9, ease: 'easeOut' }} className="hairline my-8 w-40" />
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.6, delay: 2.2 }} className="flex flex-col items-center gap-1 text-ivory/80">
            <En v={o.sub} as="p" className="text-xl tracking-wide" /><Ar v={o.sub} as="p" className="text-lg" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.4, delay: 3 }} className="mt-4 flex flex-col items-center">
            <Tilt max={14}>
              <button onClick={start} aria-label={o.button.en} className="drift block w-[130px] sm:w-[160px] [@media(max-height:680px)]:w-[96px]" style={{ ['--t' as string]: '6s', ['--dy' as string]: '-8px', ['--dx' as string]: '0px', ['--r' as string]: '1.5deg' }} data-hot>
                <GiftBox open={phase !== 'idle'} className="w-full overflow-visible" />
              </button>
            </Tilt>
            <span className="mt-1 font-serif text-lg italic tracking-wide text-ivory/90">{o.button.en}{arabicOn() && <span lang="ar" dir="rtl" className="ar not-italic"> · {o.button.ar}</span>}</span>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}
