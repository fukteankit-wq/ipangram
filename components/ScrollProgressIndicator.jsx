'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

/**
 * Subtle scroll-progress side rail with chapter markers.
 * Indicates the user's position in the cinematic 3D narrative.
 */
const CHAPTERS = [
  { p: 0.00, label: 'Hero' },
  { p: 0.10, label: 'The Shift' },
  { p: 0.25, label: 'Problem' },
  { p: 0.40, label: 'Systems' },
  { p: 0.55, label: 'Network' },
  { p: 0.70, label: 'Framework' },
  { p: 0.85, label: 'Capabilities' },
  { p: 1.00, label: 'Industries' },
]

export default function ScrollProgressIndicator() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      setP(h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay: 2.4 }}
      className="fixed right-6 top-1/2 -translate-y-1/2 z-40 pointer-events-none hidden lg:flex flex-col items-end gap-4"
    >
      {CHAPTERS.map((c, i) => {
        const active = Math.abs(p - c.p) < 0.08 || (i === CHAPTERS.length - 1 && p > 0.92) || (i === 0 && p < 0.05)
        return (
          <div key={c.label} className="flex items-center gap-3">
            <span
              className={`font-display text-[10px] tracking-[0.25em] uppercase transition-all duration-300 ${active ? 'text-white opacity-100 translate-x-0' : 'text-white/30 opacity-0 -translate-x-2'}`}
              style={{ transform: active ? 'translateX(0)' : 'translateX(-8px)' }}
            >
              {c.label}
            </span>
            <div
              className={`rounded-full transition-all duration-500 ${active ? 'h-2 w-2 bg-white' : 'h-1 w-1 bg-white/30'}`}
            />
          </div>
        )
      })}
    </motion.div>
  )
}
