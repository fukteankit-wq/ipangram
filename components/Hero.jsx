'use client'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'

/* Text scramble effect */
function Scramble({ text, className = '', duration = 1500, delay = 0 }) {
  const [out, setOut] = useState('')
  useEffect(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let id
    const startAt = performance.now() + delay
    function tick(now) {
      if (now < startAt) { id = requestAnimationFrame(tick); return }
      const elapsed = now - startAt
      const t = Math.min(1, elapsed / duration)
      const resolveUpTo = Math.floor(t * text.length)
      let s = ''
      for (let i = 0; i < text.length; i++) {
        if (i < resolveUpTo) s += text[i]
        else if (text[i] === ' ') s += ' '
        else s += chars[Math.floor(Math.random() * chars.length)]
      }
      setOut(s)
      if (t < 1) id = requestAnimationFrame(tick)
      else setOut(text)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [text, duration, delay])
  return <span className={className}>{out || text.replace(/./g, '\u00a0')}</span>
}

export default function Hero() {
  return (
    <section id="launch" className="relative min-h-[100svh] flex items-end justify-center px-6 pb-32 pt-32">
      <div className="relative z-10 max-w-4xl text-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.0 }}
          className="inline-flex items-center gap-3 mb-8 pointer-events-auto"
        >
          <span className="h-px w-8 bg-sky-400" />
          <span className="font-mono text-[10px] tracking-[0.4em] text-sky-600">MISSION CONTROL / SYSTEM INIT</span>
          <span className="h-px w-8 bg-sky-400" />
        </motion.div>

        <h1 className="font-display text-[clamp(2.5rem,6.5vw,5.5rem)] font-bold leading-[1.0] tracking-tight uppercase">
          <span className="block text-slate-900"><Scramble text="WE BUILD" duration={1000} delay={1100} /></span>
          <span className="block text-slate-900"><Scramble text="INTELLIGENT" duration={1100} delay={1500} /></span>
          <span className="block gradient-text"><Scramble text="BUSINESS SYSTEMS" duration={1200} delay={1900} /></span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 2.8 }}
          className="mt-10 max-w-2xl mx-auto text-sm md:text-base text-slate-600 leading-relaxed"
        >
          Walk through IPangram’s digital office and explore the five intelligent systems that
          power modern businesses. Each zone reveals a piece of the ecosystem.
          Scroll to begin your tour.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 3.1 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4 pointer-events-auto"
        >
          <a
            href="#build"
            className="group inline-flex items-center gap-3 hud-frame px-6 py-3 text-slate-800 hover:text-sky-600 bg-white/70 backdrop-blur-sm"
          >
            <ChevronRight className="w-3.5 h-3.5 text-sky-500" />
            <span className="font-mono text-[11px] tracking-[0.3em]">START OFFICE TOUR</span>
          </a>
        </motion.div>
      </div>
    </section>
  )
}
