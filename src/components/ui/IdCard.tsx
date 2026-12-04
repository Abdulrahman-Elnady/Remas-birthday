import { useState } from 'react'
import { site } from '../../config/site.config'
import { asset } from '../../lib/utils'
import { Ar, En } from './Bi'

const barcode = 'repeating-linear-gradient(90deg,#3A2E36 0 2px,transparent 2px 4px,#3A2E36 4px 5px,transparent 5px 8px,#3A2E36 8px 11px,transparent 11px 13px)'

/** Hospital ID badge that flips in 3D. Front: photo + name. Back: playful access rights. */
export default function IdCard() {
  const [flip, setFlip] = useState(false)
  const r = site.report
  return (
    <div className="flex flex-col items-center">
      <div aria-hidden className="h-10 w-5 bg-gradient-to-b from-lilac to-lilacDeep [clip-path:polygon(0_0,100%_0,100%_100%,50%_86%,0_100%)]" />
      <button onClick={() => setFlip(f => !f)} aria-pressed={flip} aria-label="Flip the ID badge" className="drift block h-[330px] w-[214px] [perspective:1100px]" style={{ ['--t' as string]: '7s', ['--dy' as string]: '-6px', ['--dx' as string]: '3px', ['--r' as string]: '-1deg' }} data-hot>
        <span className="relative block h-full w-full transition-transform duration-[1000ms] ease-[cubic-bezier(.2,.8,.2,1)] [transform-style:preserve-3d]" style={{ transform: flip ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
          {/* front */}
          <span className="paper-ivory absolute inset-0 flex flex-col items-center overflow-hidden rounded-xl text-center shadow-[0_26px_36px_-18px_rgba(36,28,42,.6),0_0_0_1px_rgba(58,46,54,.2)] [backface-visibility:hidden]">
            <span className="flex h-12 w-full items-center justify-center gap-2 bg-medDeep text-[.62rem] font-semibold uppercase tracking-[.22em] text-ivory"><span aria-hidden className="relative block h-3 w-3"><span className="absolute left-1/2 top-0 h-full w-[3px] -translate-x-1/2 bg-ivory" /><span className="absolute left-0 top-1/2 h-[3px] w-full -translate-y-1/2 bg-ivory" /></span>{r.clinic.en}</span>
            <span aria-hidden className="absolute left-1/2 top-2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-[#FBF6EC] shadow-[inset_0_1px_2px_rgba(0,0,0,.4)]" />
            <span className="mt-5 block h-[108px] w-[108px] overflow-hidden rounded-full ring-[3px] ring-lilac ring-offset-[3px] ring-offset-[#FBF6EC]"><img src={asset(site.hero.portrait)} alt="" width={108} height={108} className="h-full w-full object-cover object-[50%_18%]" /></span>
            <En v={site.finale.doctor} as="span" className="mt-4 font-serif text-3xl italic leading-none text-walnut" />
            <En v={r.id.role} as="span" className="mt-1 text-[.7rem] uppercase tracking-[.25em] text-lilacDeep" />
            <Ar v={r.id.role} as="span" className="text-sm text-olive" />
            <span aria-hidden className="mt-auto mb-4 block h-8 w-[150px]" style={{ background: barcode }} />
          </span>
          {/* back */}
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-xl bg-[#3A2E42] px-5 text-center text-ivory shadow-[0_26px_36px_-18px_rgba(36,28,42,.6)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <span aria-hidden className="absolute -right-8 -top-8 h-40 w-40 opacity-[.12]"><span className="absolute left-1/2 top-0 h-full w-10 -translate-x-1/2 bg-lilac" /><span className="absolute left-0 top-1/2 h-10 w-full -translate-y-1/2 bg-lilac" /></span>
            <span className="text-[.62rem] uppercase tracking-[.3em] text-lilac">Access</span>
            {r.id.back.map((b, i) => <span key={i} className="block"><En v={b} as="span" className="block font-serif text-lg italic leading-tight" /><Ar v={b} as="span" className="block text-sm text-lilac" /></span>)}
            <span aria-hidden className="mt-3 block h-8 w-[150px] opacity-70" style={{ background: barcode.split('#3A2E36').join('#FBF6EC') }} />
          </span>
        </span>
      </button>
      <p className="mt-3 text-sm italic text-olive">Tap to flip</p>
    </div>
  )
}
