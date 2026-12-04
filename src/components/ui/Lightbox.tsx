import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { asset } from '../../lib/utils'
import type { Bi } from '../../config/site.config'
import { Ar, En } from './Bi'

export type Photo = { src: string; caption: Bi; tilt?: number }

export default function Lightbox({ items, index, onClose, onIndex }: { items: Photo[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  const open = index !== null
  const n = items.length
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndex((index! + 1) % n)
      if (e.key === 'ArrowLeft') onIndex((index! - 1 + n) % n)
    }
    window.addEventListener('keydown', k)
    document.documentElement.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.documentElement.style.overflow = '' }
  }, [open, index, n, onClose, onIndex])
  const it = open ? items[index!] : null
  return (
    <AnimatePresence>
      {it && (
        <motion.div role="dialog" aria-modal="true" aria-label="Photograph" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .4 }}
          className="fixed inset-0 z-[80] grid place-items-center bg-charcoal/95 p-4 backdrop-blur-md" onClick={onClose}>
          <button aria-label="Close" onClick={onClose} style={{ top: 'calc(env(safe-area-inset-top) + 14px)' }} className="absolute right-4 grid h-11 w-11 place-items-center rounded-full border border-lilac/50 text-lilac"><X size={18} /></button>
          <button aria-label="Previous" onClick={e => { e.stopPropagation(); onIndex((index! - 1 + n) % n) }} className="absolute left-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-lilac/50 text-lilac sm:grid"><ChevronLeft size={18} /></button>
          <button aria-label="Next" onClick={e => { e.stopPropagation(); onIndex((index! + 1) % n) }} className="absolute right-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-lilac/50 text-lilac sm:grid"><ChevronRight size={18} /></button>
          <AnimatePresence mode="wait">
            <motion.figure key={index} drag dragDirectionLock dragSnapToOrigin dragElastic={.35}
              onDragEnd={(_, i) => { if (i.offset.x < -70) onIndex((index! + 1) % n); else if (i.offset.x > 70) onIndex((index! - 1 + n) % n); else if (i.offset.y > 110) onClose() }}
              initial={{ opacity: 0, scale: .94, rotate: (it.tilt ?? 0) * 1.5 }} animate={{ opacity: 1, scale: 1, rotate: it.tilt ?? 0 }} exit={{ opacity: 0, scale: .96 }} transition={{ duration: .5, ease: [.22, 1, .36, 1] }}
              onClick={e => e.stopPropagation()} className="paper-ivory max-w-[min(92vw,560px)] p-3 pb-5 shadow-[0_40px_80px_-20px_rgba(0,0,0,.7)] sm:p-4 sm:pb-6">
              <img src={asset(it.src)} alt={it.caption.en || it.caption.ar} className="mx-auto max-h-[68svh] w-auto object-contain" draggable={false} />
              <figcaption className="mt-4 text-center">
                <Ar v={it.caption} as="p" className="hand-ar text-xl text-walnut" /><En v={it.caption} as="p" className="font-script text-2xl text-walnut/80" />
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </motion.div>)}
    </AnimatePresence>
  )
}
