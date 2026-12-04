import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronUp } from 'lucide-react'
import { site } from '../config/site.config'
import Particles from '../components/ui/Particles'

const fmtTime = (d: Date) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/i, '')
const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

/** An iPhone-style lock screen: live time, birthday notifications, swipe up to unlock. */
export default function LockScreen({ onDone }: { onDone: () => void }) {
  const [now, setNow] = useState(() => new Date())
  const [leaving, setLeaving] = useState(false)
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(t) }, [])
  const unlock = () => { if (leaving) return; setLeaving(true); setTimeout(onDone, 700) }
  const l = site.lock
  return (
    <motion.div role="dialog" aria-label="Lock screen" className="safe-pad fixed inset-0 z-[74] flex select-none flex-col items-center overflow-hidden text-white"
      style={{ background: 'radial-gradient(ellipse at 30% 12%, rgba(185,163,207,.55), transparent 55%), radial-gradient(ellipse at 85% 85%, rgba(125,163,155,.32), transparent 55%), linear-gradient(180deg,#43355A 0%,#2E2434 55%,#241C2A 100%)', touchAction: 'none' }}
      drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: .45, bottom: 0 }} onDragEnd={(_, i) => { if (i.offset.y < -110 || i.velocity.y < -520) unlock() }}
      initial={{ opacity: 0 }} animate={leaving ? { y: '-104%', opacity: .85 } : { y: 0, opacity: 1 }} transition={leaving ? { duration: .7, ease: [.32, .72, 0, 1] } : { duration: .9 }}>
      <Particles kind="dust" density={.6} />
      <div className="relative z-10 mt-[7svh] text-center" style={{ fontFamily: '-apple-system, "SF Pro Display", system-ui, sans-serif' }}>
        <p className="text-[1.15rem] font-medium opacity-90">{fmtDate(now)}</p>
        <p className="text-[clamp(5rem,26vw,7.5rem)] font-semibold leading-[1] tracking-tight [font-variant-numeric:tabular-nums]">{fmtTime(now)}</p>
      </div>
      <ul className="relative z-10 mt-[5svh] w-[min(92vw,420px)] space-y-2.5" style={{ fontFamily: '-apple-system, system-ui, sans-serif' }}>
        {l.notes.map((n, i) => (
          <motion.li key={i} initial={{ opacity: 0, y: 36, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', damping: 20, stiffness: 190, delay: .9 + i * .75 }}
            className="flex items-center gap-3 rounded-[22px] bg-white/[.16] px-3.5 py-3 shadow-[0_8px_24px_-12px_rgba(0,0,0,.5)] backdrop-blur-xl">
            <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-white/20 text-xl">{n.icon}</span>
            <span className="min-w-0 flex-1 text-left"><span className="flex justify-between text-[.7rem] uppercase tracking-wide opacity-70"><span>{n.app}</span><span>now</span></span>
              <span className="block truncate text-[.98rem] font-semibold leading-tight">{n.title}</span><span className="block truncate text-[.9rem] opacity-85">{n.body}</span></span>
          </motion.li>))}
      </ul>
      <button onClick={unlock} aria-label="Unlock" className="relative z-10 mt-auto flex flex-col items-center pb-3 pt-6" style={{ fontFamily: '-apple-system, system-ui, sans-serif' }}>
        <motion.span animate={{ y: [0, -7, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }} className="flex flex-col items-center opacity-90"><ChevronUp size={22} /><span className="-mt-2 text-[.95rem]">{l.hint}</span></motion.span>
        <span aria-hidden className="mt-5 block h-[5px] w-36 rounded-full bg-white/85" />
      </button>
    </motion.div>
  )
}
