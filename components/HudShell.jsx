'use client'
import { useState, useEffect } from 'react'
import { Volume2, VolumeX, MessageCircle, ChevronDown } from 'lucide-react'
import { motion } from 'framer-motion'

const SECTIONS = [
  { id: 'launch',       label: 'LAUNCH' },
  { id: 'build',        label: 'BUILD' },
  { id: 'automate',     label: 'AUTOMATE' },
  { id: 'scale',        label: 'SCALE' },
  { id: 'systems',      label: 'SYSTEMS' },
  { id: 'intelligence', label: 'INTEL' },
  { id: 'future',       label: 'FUTURE' },
]

export default function HudShell({ children }) {
  const [active, setActive] = useState('launch')
  const [sound,  setSound]  = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + 200
      let cur = SECTIONS[0].id
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id)
        if (el && el.offsetTop <= y) cur = s.id
      }
      setActive(cur)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      {/* TOP-LEFT logo */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.2 }}
        className="fixed top-6 left-8 z-40"
      >
        <a href="#" className="font-display font-bold text-lg tracking-[0.25em] text-slate-900 hover:text-sky-600 transition">
          IPANGRAM<span className="text-sky-500">.</span>AI
        </a>
      </motion.div>

      {/* TOP-RIGHT controls */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.3 }}
        className="fixed top-6 right-8 z-40 flex items-center gap-3"
      >
        <HudButton onClick={() => alert('Login coming')}>
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="8" r="4"/>
            <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>
          </svg>
          <span className="font-mono text-[11px] tracking-[0.2em]">LOGIN</span>
        </HudButton>
        <HudButton onClick={() => {}}>
          <div className="grid grid-cols-2 gap-[3px]">
            <span className="block w-1 h-1 bg-slate-700" />
            <span className="block w-1 h-1 bg-slate-700" />
            <span className="block w-1 h-1 bg-slate-700" />
            <span className="block w-1 h-1 bg-slate-700" />
          </div>
          <span className="font-mono text-[11px] tracking-[0.2em]">MENU</span>
        </HudButton>
      </motion.div>

      {/* LEFT-SIDE vertical chapter nav */}
      <motion.nav
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 1.6 }}
        className="fixed left-8 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col gap-3"
      >
        {SECTIONS.map((s) => {
          const isActive = active === s.id
          return (
            <a
              key={s.id}
              href={`#${s.id}`}
              data-cursor="hover"
              className="group flex items-center gap-3 py-1"
            >
              <span
                className={`block transition-all duration-300 ${
                  isActive
                    ? 'w-3.5 h-3.5 border-2 border-sky-500 bg-sky-100'
                    : 'w-1.5 h-1.5 border border-slate-400'
                }`}
                style={{ transform: isActive ? 'rotate(45deg)' : 'rotate(0)' }}
              />
              <span className={`font-mono text-[11px] tracking-[0.3em] transition-colors ${
                isActive
                  ? 'text-sky-600 font-semibold'
                  : 'text-slate-400 group-hover:text-slate-700'
              }`}>
                {s.label}
              </span>
            </a>
          )
        })}
      </motion.nav>

      {/* BOTTOM-LEFT sound toggle */}
      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.8 }}
        onClick={() => setSound(s => !s)}
        className="fixed bottom-6 left-8 z-40 flex items-center gap-3 px-4 py-2 hud-frame text-slate-600 hover:text-sky-600"
      >
        {sound ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        <span className="font-mono text-[11px] tracking-[0.25em]">SOUND {sound ? 'ON' : 'OFF'}</span>
      </motion.button>

      {/* BOTTOM-CENTER scroll indicator */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 2 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 text-slate-500"
      >
        <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 2, repeat: Infinity }}>
          <ChevronDown className="w-3.5 h-3.5 text-sky-500" />
        </motion.div>
        <span className="font-mono text-[11px] tracking-[0.3em]">SCROLL TO EXPLORE</span>
      </motion.div>

      {/* BOTTOM-RIGHT chat */}
      <motion.a
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 2.2 }}
        href="#contact"
        className="fixed bottom-6 right-8 z-40 flex items-center gap-3 px-4 py-2 hud-frame text-slate-700 hover:text-sky-600"
      >
        <span className="font-mono text-[11px] tracking-[0.25em]">CHAT WITH US</span>
        <MessageCircle className="w-3.5 h-3.5" />
      </motion.a>

      {children}
    </>
  )
}

function HudButton({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      className="hud-frame flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:text-sky-600 bg-white/60 backdrop-blur-sm"
    >
      {children}
    </button>
  )
}
