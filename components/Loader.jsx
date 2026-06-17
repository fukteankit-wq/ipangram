'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Loader() {
  const [count,   setCount]   = useState(0)
  const [done,    setDone]    = useState(false)
  const [scramble, setScramble] = useState('')

  useEffect(() => {
    let raf, start
    const dur    = 2400
    const chars  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    const target = 'LOADING OFFICE'
    const step = (t) => {
      if (!start) start = t
      const p     = Math.min(1, (t - start) / dur)
      const eased = 1 - Math.pow(1 - p, 3)
      setCount(Math.round(eased * 100))
      const resolveUpTo = Math.floor(eased * target.length)
      let s = ''
      for (let i = 0; i < target.length; i++) {
        if (i < resolveUpTo) s += target[i]
        else if (target[i] === ' ') s += ' '
        else s += chars[Math.floor(Math.random() * chars.length)]
      }
      setScramble(s)
      if (p < 1) raf = requestAnimationFrame(step)
      else setTimeout(() => setDone(true), 500)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8, ease: [0.85, 0, 0.15, 1] } }}
          className="fixed inset-0 z-[200] bg-[#f0f4ff] flex flex-col items-center justify-center overflow-hidden"
        >
          {/* subtle grid */}
          <div className="absolute inset-0 opacity-[0.06]" style={{
            backgroundImage:
              'linear-gradient(rgba(14,165,233,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.5) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }} />

          <div className="relative flex flex-col items-center gap-10">
            <div className="font-display font-bold text-2xl tracking-[0.3em] text-slate-900">
              IPANGRAM<span className="text-sky-500">.</span>AI
            </div>

            <div className="flex items-end gap-2 font-display">
              <div className="text-[8rem] leading-none font-bold tabular-nums text-slate-900">{count}</div>
              <div className="text-2xl text-sky-500 mb-3 font-mono">%</div>
            </div>

            <div className="w-80 h-px bg-slate-200 overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: `${count}%` }}
                transition={{ ease: 'linear', duration: 0.1 }}
                className="h-full bg-sky-400"
              />
            </div>

            <div className="font-mono text-xs tracking-[0.4em] text-sky-500">{scramble}</div>
          </div>

          {/* corner brackets */}
          <div className="absolute top-6 left-6 w-4 h-4 border-t-2 border-l-2 border-sky-300" />
          <div className="absolute top-6 right-6 w-4 h-4 border-t-2 border-r-2 border-sky-300" />
          <div className="absolute bottom-6 left-6 w-4 h-4 border-b-2 border-l-2 border-sky-300" />
          <div className="absolute bottom-6 right-6 w-4 h-4 border-b-2 border-r-2 border-sky-300" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
