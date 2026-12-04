import { useCallback, useEffect, useState } from 'react'
import { motion, useAnimationControls } from 'framer-motion'
import { Delete } from 'lucide-react'
import { site } from '../config/site.config'
import Particles from '../components/ui/Particles'
import { Sprig, Asclepius, Stethoscope } from '../components/art/Botanicals'
import { Ar, En, arabicOn } from '../components/ui/Bi'

const LEN = site.pin.length
const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

export default function PinGate({ onUnlock }: { onUnlock: () => void }) {
  const [code, setCode] = useState('')
  const [bad, setBad] = useState(false)
  const [ok, setOk] = useState(false)
  const shake = useAnimationControls()

  const press = useCallback((d: string) => {
    if (ok) return
    setBad(false)
    setCode(c => (c.length < LEN ? c + d : c))
  }, [ok])
  const back = useCallback(() => { if (!ok) { setBad(false); setCode(c => c.slice(0, -1)) } }, [ok])

  useEffect(() => {
    if (code.length !== LEN) return
    if (code === site.pin) { setOk(true); setTimeout(onUnlock, 900) }
    else {
      setBad(true)
      shake.start({ x: [0, -14, 12, -9, 6, 0], transition: { duration: .5 } })
      setTimeout(() => setCode(''), 550)
    }
  }, [code, onUnlock, shake])

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') back() }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [press, back])

  return (
    <motion.div role="dialog" aria-modal="true" aria-label="Enter the code" initial={{ opacity: 1 }} animate={{ opacity: ok ? 0 : 1 }} transition={{ duration: .9, delay: ok ? .1 : 0 }}
      className="fixed inset-0 z-[75] overflow-y-auto text-ivory" style={{ background: 'radial-gradient(ellipse at 18% 18%, rgba(201,181,211,.16), transparent 50%), radial-gradient(ellipse at 50% 40%, #4B3D55 0%, #3A2E42 55%, #241C2A 100%)', pointerEvents: ok ? 'none' : 'auto' }}>
      <Particles kind="dust" />
      <Sprig className="drift pointer-events-none absolute -left-6 bottom-[-6%] h-[55%] w-auto text-lilac/20" style={{ ['--r' as string]: '-8deg', ['--t' as string]: '11s' }} />
      <Stethoscope className="drift pointer-events-none absolute right-[8%] top-[8%] h-28 w-auto text-medLight/25 sm:h-44" style={{ ['--t' as string]: '12s' }} />
      <div className="safe-pad relative z-10 flex min-h-full flex-col items-center justify-center px-6 py-10 text-center">
        <Asclepius className="mb-4 h-16 w-auto text-medLight" />
        <p className="mb-2 text-xs uppercase tracking-[.35em] text-lilac">Doctors’ entrance{arabicOn() && <span lang="ar" className="ar tracking-normal"> · مدخل الأطباء</span>}</p>
        <En v="A birthday gift is waiting for you" as="h1" className="font-serif text-[clamp(1.8rem,5vw,2.8rem)] font-medium italic leading-tight" />
        <p className="mt-2 text-lilac">Enter the 4-digit code{arabicOn() && <span lang="ar" dir="rtl" className="ar"> · أدخلي الرمز</span>}</p>
        <motion.div animate={shake} className="mt-8 flex gap-5" aria-live="polite">
          {Array.from({ length: LEN }).map((_, i) => (
            <span key={i} className={`block h-[15px] w-[15px] rounded-full border-[1.5px] transition-all duration-200 ${bad ? 'border-rose bg-rose/60' : code[i] ? 'border-white bg-white' : 'border-white/70'}`}>
              
            </span>))}
        </motion.div>
        <p className="mt-4 h-10 text-sm text-rose" role="alert">{bad && <><En v="That code isn’t right. Try again." /><br /><Ar v="الرمز غير صحيح، حاولي مرة أخرى." /></>}</p>
        <div className="grid grid-cols-3 gap-x-5 gap-y-4" style={{ fontFamily: '-apple-system, system-ui, sans-serif' }}>
          {keys.map(k => <button key={k} onClick={() => press(k)} className="h-[74px] w-[74px] rounded-full bg-white/[.12] text-[2rem] font-light backdrop-blur-md transition active:bg-white/30" aria-label={k}>{k}</button>)}
          <span />
          <button onClick={() => press('0')} className="h-[74px] w-[74px] rounded-full bg-white/[.12] text-[2rem] font-light backdrop-blur-md transition active:bg-white/30" aria-label="0">0</button>
          <button onClick={back} aria-label="Delete" className="grid h-[74px] w-[74px] place-items-center rounded-full text-lilac transition active:bg-white/20"><Delete size={20} /></button>
        </div>
      </div>
    </motion.div>
  )
}
