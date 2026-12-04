import { useEffect, useRef, useState } from 'react'
import { Play, RotateCcw, Check, X } from 'lucide-react'
import { site, type Bi } from '../../config/site.config'
import { asset } from '../../lib/utils'
import { confetti } from '../../lib/confetti'
import { holdMusic, releaseMusic } from '../../lib/music'
import { Ar, En } from './Bi'

const g = site.voices.game
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }

/** "Name that song": a few seconds of one of her singers' songs, then pick which one it is.
 *  Shows up by itself once at least two singers have an mp3 in the config. */
export default function NameSong() {
  const songs = site.voices.singers.map((s, i) => ({ ...s, i })).filter(s => !!s.song.src)
  const [phase, setPhase] = useState<'idle' | 'ask' | 'answered' | 'done'>('idle')
  const [order, setOrder] = useState<number[]>([])
  const [n, setN] = useState(0)
  const [score, setScore] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [clipOn, setClipOn] = useState(false)
  const els = useRef<Record<number, HTMLAudioElement>>({})
  const startAt = useRef<Record<number, number>>({})
  const held = useRef(false)

  const hold = () => { if (!held.current) { held.current = true; holdMusic() } }
  const release = () => { if (held.current) { held.current = false; releaseMusic() } }
  const stopAll = () => { Object.values(els.current).forEach(a => a.pause()); setClipOn(false) }
  useEffect(() => () => { Object.values(els.current).forEach(a => a.pause()); release() }, [])

  if (songs.length < 2) return null
  const cur = songs.find(s => s.i === order[n])
  const label = (s: (typeof songs)[number]): Bi => (s.song.title.en || s.song.title.ar ? s.song.title : s.name)

  const begin = () => {
    hold()
    document.querySelectorAll('audio').forEach(a => a.pause())
    songs.forEach(s => { if (!els.current[s.i]) { const a = new Audio(asset(s.song.src)); a.preload = 'auto'; a.load(); els.current[s.i] = a } })
    startAt.current = {}
    setOrder(shuffle(songs.map(s => s.i))); setN(0); setScore(0); setPick(null); setPhase('ask')
  }

  const playClip = () => {
    if (!cur) return
    const a = els.current[cur.i]; if (!a) return
    document.querySelectorAll('audio').forEach(o => o.pause())
    Object.entries(els.current).forEach(([k, o]) => { if (+k !== cur.i) o.pause() })
    const go = () => {
      const d = isFinite(a.duration) ? a.duration : 0
      if (startAt.current[cur.i] === undefined) startAt.current[cur.i] = d > g.clipSeconds + 6 ? d * .15 + Math.random() * Math.max(0, d * .45 - g.clipSeconds) : 0
      a.currentTime = startAt.current[cur.i]
    }
    a.onended = a.onpause = () => setClipOn(false)
    a.ontimeupdate = () => { if (a.currentTime >= startAt.current[cur.i] + g.clipSeconds) { a.pause() } }
    if (a.readyState >= 1) go(); else a.addEventListener('loadedmetadata', go, { once: true })
    a.play().then(() => setClipOn(true)).catch(() => setClipOn(false))
  }

  const answer = (i: number) => {
    if (phase !== 'ask' || !cur) return
    stopAll(); setPick(i)
    if (i === cur.i) setScore(s => s + 1)
    setPhase('answered')
  }
  const next = () => {
    stopAll()
    if (n + 1 < order.length) { setN(n + 1); setPick(null); setPhase('ask'); return }
    setPhase('done'); release()
    const grade = gradeFor(score, order.length)
    if (grade.confetti) confetti(3200, 70)
  }
  const gradeFor = (sc: number, total: number) => g.grades.find(x => sc / total >= x.min) ?? g.grades[g.grades.length - 1]
  const grade = gradeFor(score, order.length || 1)

  return (
    <div className="plate mx-auto mt-24 max-w-md px-6 pb-8 pt-9 text-center" data-name-song>
      <Ar v={g.title} as="h3" className="text-3xl text-walnut" /><En v={g.title} as="h3" className="font-serif text-2xl italic text-olive" />
      {phase === 'idle' && (<>
        <En v={g.intro} as="p" className="mx-auto mt-2 max-w-[30ch] italic text-olive" />
        <button onClick={begin} className="mt-6 inline-flex min-h-[52px] items-center gap-2 bg-lilacDeep px-7 py-3 font-serif text-xl italic text-ivory transition hover:bg-[#5d4d73]" data-hot><Play size={18} aria-hidden />{g.start.en}<Ar v={g.start} className="ms-1 not-italic" /></button>
      </>)}

      {(phase === 'ask' || phase === 'answered') && cur && (<>
        <p className="mt-3 font-mono text-xs tracking-widest text-medDeep">{n + 1} / {order.length}</p>
        <button onClick={playClip} className="mx-auto mt-4 flex min-h-[64px] w-full max-w-[16rem] items-center justify-center gap-3 border border-lilacDeep/60 bg-lilac/25 px-5 py-3 font-serif text-xl italic text-walnut transition hover:bg-lilac/40" data-hot>
          {clipOn ? <span aria-hidden className="flex h-5 items-end gap-1">{[0, 1, 2, 3, 4].map(k => <span key={k} className="h-full w-1"><span className="eq rounded-sm bg-lilacDeep" style={{ animationDelay: `${k * 130}ms` }} /></span>)}</span> : phase === 'answered' ? <RotateCcw size={18} aria-hidden /> : <Play size={18} aria-hidden />}
          {phase === 'answered' ? g.replay.en : g.play.en}
        </button>
        <ul className="mt-5 grid gap-3">
          {songs.map(s => {
            const right = phase === 'answered' && s.i === cur.i, wrong = phase === 'answered' && pick === s.i && s.i !== cur.i
            return (
              <li key={s.i}>
                <button onClick={() => answer(s.i)} disabled={phase === 'answered'} className={`flex min-h-[56px] w-full items-center justify-between gap-3 border px-4 py-2 text-start transition ${right ? 'border-medDeep bg-med/25' : wrong ? 'border-roseDeep bg-rose/30' : 'border-walnut/30 bg-ivory hover:bg-lilac/15'} disabled:cursor-default`} data-hot>
                  <span>
                    <En v={label(s)} as="span" className="block font-serif text-lg leading-tight" /><Ar v={label(s)} as="span" className="block text-sm text-olive" />
                    {phase === 'answered' && right && label(s) !== s.name && <En v={s.name} as="span" className="block text-sm italic text-medDeep" />}
                  </span>
                  {right && <Check size={20} className="shrink-0 text-medDeep" aria-hidden />}{wrong && <X size={20} className="shrink-0 text-roseDeep" aria-hidden />}
                </button>
              </li>)
          })}
        </ul>
        {phase === 'answered' && (<>
          <p className="mt-4 font-script text-2xl text-walnut" aria-live="polite">{pick === cur.i ? g.right.en : g.wrong.en}</p>
          <button onClick={next} className="mt-3 min-h-[48px] bg-lilacDeep px-7 py-2 font-serif text-lg italic text-ivory transition hover:bg-[#5d4d73]" data-hot>{n + 1 < order.length ? g.next.en : '✓'}<Ar v={g.next} className="ms-2 not-italic" /></button>
        </>)}
      </>)}

      {phase === 'done' && (<>
        <p className="mt-5 font-mono text-4xl text-walnut">{score} / {order.length}</p>
        <En v={grade.label} as="p" className="mt-2 font-script text-3xl text-walnut" /><Ar v={grade.label} as="p" className="hand-ar text-lg text-olive" />
        <button onClick={begin} className="mt-6 inline-flex min-h-[52px] items-center gap-2 bg-lilacDeep px-7 py-3 font-serif text-xl italic text-ivory transition hover:bg-[#5d4d73]" data-hot><RotateCcw size={18} aria-hidden />{g.again.en}<Ar v={g.again} className="ms-1 not-italic" /></button>
      </>)}
    </div>
  )
}
