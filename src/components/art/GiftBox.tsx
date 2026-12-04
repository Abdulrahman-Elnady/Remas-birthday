import { motion } from 'framer-motion'

/** Isometric gift box. When `open`, the lid flies off and light pours out. */
export default function GiftBox({ open, className = '' }: { open: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 200 230" className={className} aria-hidden>

<defs>
  <radialGradient id="gb-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#fff6d8" stopOpacity=".95"/><stop offset="60%" stopColor="#ffd98a" stopOpacity=".45"/><stop offset="100%" stopColor="#ffd98a" stopOpacity="0"/></radialGradient>
  <linearGradient id="gb-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ffe9a8" stopOpacity=".9"/><stop offset="1" stopColor="#ffe9a8" stopOpacity="0"/></linearGradient>
  <clipPath id="gb-lidtop"><polygon points="34,92 100,59 166,92 100,125"/></clipPath>
</defs>
<ellipse cx="100" cy="208" rx="64" ry="12" fill="#241C2A" fillOpacity=".28"/>
<polygon points="40,110 100,140 100,200 40,170" fill="#A58FC0"/>
<polygon points="100,140 160,110 160,170 100,200" fill="#8B76A8"/>
<polygon points="64,122 76,128 76,188 64,182" fill="#E0C88F"/>
<polygon points="124,128 136,122 136,182 124,188" fill="#C9B070"/>
<polygon points="40,110 100,80 160,110 100,140" fill="#3A2E42"/>
<motion.g initial={false} animate={{ opacity: open ? 1 : 0 }} transition={{ duration: .9, delay: .2 }}>
  <ellipse cx="100" cy="110" rx="46" ry="20" fill="url(#gb-glow)"/>
  <polygon points="62,112 138,112 196,-30 4,-30" fill="url(#gb-beam)"/>
</motion.g>
<motion.g initial={false} animate={open ? { y: -96, x: -38, rotate: -24, opacity: 0 } : { y: 0, x: 0, rotate: 0, opacity: 1 }} transition={{ duration: 1.15, ease: [.22, 1, .36, 1] }} style={{ transformBox: 'fill-box', transformOrigin: '50% 60%' }}>
  <polygon points="34,92 100,125 100,147 34,114" fill="#CDBBE0"/>
  <polygon points="100,125 166,92 166,114 100,147" fill="#B19BC8"/>
  <polygon points="61,105.5 73,111.5 73,133.5 61,127.5" fill="#E8D49C"/>
  <polygon points="127,111.5 139,105.5 139,127.5 127,133.5" fill="#D2BA7A"/>
  <polygon points="34,92 100,59 166,92 100,125" fill="#DDD0EA"/>
  <g clipPath="url(#gb-lidtop)"><path d="M67 75.5 L133 108.5 M133 75.5 L67 108.5" stroke="#E8D49C" strokeWidth="13"/></g>
  <g fill="none" stroke="#C9B070" strokeWidth="5" strokeLinecap="round"><path d="M100 90 C80 70 70 76 78 84 C84 90 94 90 100 90 Z"/><path d="M100 90 C120 70 130 76 122 84 C116 90 106 90 100 90 Z"/></g>
  <circle cx="100" cy="90" r="6" fill="#E8D49C" stroke="#C9B070" strokeWidth="1.5"/>
</motion.g>

    </svg>
  )
}
