import { useState } from 'react'
import { site } from '../../config/site.config'
import { confetti } from '../../lib/confetti'
import { fireworks } from '../../lib/fireworks'
import { Ar, En } from '../ui/Bi'

const candles = [[108, '#E8B7AA'], [119, '#7DA39B'], [130, '#B9A3CF'], [141, '#E0C88F'], [152, '#E8B7AA']] as const

/** Birthday cake: blow out the candles, make a wish, fireworks. */
export default function Cake() {
  const [out, setOut] = useState(false)
  const [done, setDone] = useState(false)
  const c = site.birthday.cake
  const blow = () => {
    if (out) return
    setOut(true)
    setTimeout(() => { setDone(true); confetti(4200, 95); fireworks(6) }, 1300)
  }
  const relight = () => { setOut(false); setDone(false) }
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center">
      <Ar v={c.title} as="p" className="text-xl text-lilac" /><En v={c.title} as="p" className="font-script text-4xl text-ivory" />
      <button onClick={blow} disabled={out} aria-label={c.button.en} className="group relative mt-4 w-[min(78vw,300px)] disabled:cursor-default" data-hot>
        <svg viewBox="0 0 260 235" className="w-full drop-shadow-[0_26px_30px_rgba(0,0,0,.45)]" aria-hidden>
<defs><radialGradient id="ck-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#ffd98a" stopOpacity=".85"/><stop offset="100%" stopColor="#ffd98a" stopOpacity="0"/></radialGradient><linearGradient id="ck-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff9b4a"/><stop offset="1" stopColor="#ffe29a"/></linearGradient></defs>
          <ellipse cx="130" cy="208" rx="112" ry="16" fill="#E6DCEF" stroke="#B9A3CF" strokeWidth="1"/><ellipse cx="130" cy="203" rx="98" ry="12" fill="#F7F1FB"/>
          <path d="M44 150 V192 C44 204 216 204 216 192 V150 Z" fill="#FBEFE2"/>
          <path d="M44 176 C44 188 216 188 216 176" fill="none" stroke="#B69A69" strokeWidth="1.6"/>
          <path d="M44 151 H216 V152 q-9.56 11 -19.11 0 q-9.56 11 -19.11 0 q-9.56 11 -19.11 0 q-9.56 11 -19.11 0 q-9.56 11 -19.11 0 q-9.56 11 -19.11 0 q-9.56 11 -19.11 0 q-9.56 11 -19.11 0 q-9.56 11 -19.11 0 Z" fill="#B9A3CF"/>
          <ellipse cx="130" cy="150" rx="86" ry="14" fill="#CDBBE0"/>
          <path d="M70 108 V146 C70 158 190 158 190 146 V108 Z" fill="#FBEFE2"/>
          <path d="M70 130 C70 142 190 142 190 130" fill="none" stroke="#B69A69" strokeWidth="1.6"/>
          <path d="M70 109 H190 V110 q-8.57 11 -17.14 0 q-8.57 11 -17.14 0 q-8.57 11 -17.14 0 q-8.57 11 -17.14 0 q-8.57 11 -17.14 0 q-8.57 11 -17.14 0 q-8.57 11 -17.14 0 Z" fill="#E8B7AA"/>
          <ellipse cx="130" cy="108" rx="60" ry="10" fill="#F4CFC5"/>
          <path d="M92 72 V104 C92 116 168 116 168 104 V72 Z" fill="#FBEFE2"/>
          <path d="M92 88 C92 100 168 100 168 88" fill="none" stroke="#B69A69" strokeWidth="1.6"/>
          <path d="M92 73 H168 V74 q-7.60 11 -15.20 0 q-7.60 11 -15.20 0 q-7.60 11 -15.20 0 q-7.60 11 -15.20 0 q-7.60 11 -15.20 0 Z" fill="#B9A3CF"/>
          <ellipse cx="130" cy="72" rx="38" ry="7" fill="#CDBBE0"/>
          <path d="M130 126 v16 M122 134 h16" stroke="#6F9B94" strokeWidth="3.4" strokeLinecap="round" fill="none"/>
          <circle cx="70" cy="150" r="5" fill="#7DA39B"/>
          <circle cx="92" cy="156" r="5" fill="#E8B7AA"/>
          <circle cx="168" cy="156" r="5" fill="#7DA39B"/>
          <circle cx="190" cy="150" r="5" fill="#E8B7AA"/>
          <circle cx="130" cy="163" r="5" fill="#E0C88F"/>
          
          {candles.map(([x, c], i) => {
            const by = 71 + Math.abs(x - 130) * .08
            return (
              <g key={i}>
                <rect x={x - 2.5} y={by - 26} width="5" height="26" rx="1.5" fill={c} />
                <path d={`M${x - 2.5} ${by - 20} l5 5 M${x - 2.5} ${by - 11} l5 5`} stroke="#fff" strokeOpacity=".55" strokeWidth="1.4" />
                <g className={`ck-fire ${out ? 'out' : ''}`} style={{ transitionDelay: `${i * 140}ms` }}>
                  <circle cx={x} cy={by - 36} r="11" fill="url(#ck-glow)" />
                  <path className="ck-flame" d={`M${x} ${by - 27} c5 -6 7 -13 0 -22 c-7 9 -5 16 0 22 z`} fill="url(#ck-flame)" />
                </g>
                <path className={`ck-smoke ${out ? 'puff' : ''}`} style={{ animationDelay: `${i * 140 + 250}ms` }} d={`M${x} ${by - 30} c-6 -8 6 -12 0 -22 c-5 -8 5 -12 1 -20`} fill="none" stroke="#B9A3CF" strokeWidth="1.6" strokeLinecap="round" opacity="0" />
              </g>)
          })}
        </svg>
      </button>
      <div className="mt-4 min-h-[4.5rem] text-center" aria-live="polite">
        {!out && <span className="inline-block border border-lilac/70 px-6 py-2 font-serif italic text-ivory transition group-hover:bg-lilac/20">{c.button.en}{c.button.ar && <> · <Ar v={c.button} /></>}</span>}
        {done && <><En v={c.done} as="p" className="font-script text-3xl text-lilac" /><Ar v={c.done} as="p" className="text-lilac" /><button onClick={relight} className="mt-2 text-sm italic text-ivory/60 underline-offset-4 hover:underline">Light them again</button></>}
      </div>
    </div>
  )
}
