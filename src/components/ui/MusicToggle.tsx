import { useEffect, useState } from 'react'
import { Music2, VolumeX } from 'lucide-react'
import { site } from '../../config/site.config'
import { isPlaying, subscribe, playMusic, pauseMusic } from '../../lib/music'

/** Starts with the opening tap (see Opening). This button pauses / resumes it. */
export default function MusicToggle({ visible }: { visible: boolean }) {
  const [on, setOn] = useState(isPlaying())
  useEffect(() => subscribe(() => setOn(isPlaying())), [])
  useEffect(() => () => pauseMusic(), [])
  if (!site.music.src || !visible) return null
  return (
    <button onClick={() => (on ? pauseMusic() : playMusic())} aria-pressed={on} aria-label={on ? 'Pause music' : 'Play music'}
      style={{ top: 'calc(env(safe-area-inset-top) + 14px)', left: 'calc(env(safe-area-inset-left) + 14px)' }} className="fixed z-50 grid h-10 w-10 place-items-center rounded-full border border-lilac/60 bg-charcoal/55 text-lilac backdrop-blur-md transition hover:bg-charcoal/80">
      {on ? <Music2 size={16} /> : <VolumeX size={16} />}
    </button>
  )
}
