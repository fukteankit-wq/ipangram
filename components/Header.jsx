'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ArrowUpRight } from 'lucide-react'

const nav = [
  { label: 'Challenges', items: ['Generate More Leads', 'Improve Customer Experience', 'Reduce Manual Work', 'Improve Team Productivity', 'Improve Operational Visibility', 'Scale Without Growing Complexity'] },
  { label: 'Capabilities', items: ['Digital Workers', 'Voice AI Workers', 'Workflow Automation', 'Systems Integration', 'AI-Powered Websites', 'Operational Intelligence'] },
  { label: 'Industries', items: ['Healthcare', 'Automotive', 'Professional Services', 'Construction', 'Manufacturing'] },
  { label: 'How We Work' },
  { label: 'Resources' },
  { label: 'About' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'py-3' : 'py-5'}`}
    >
      <div className={`mx-auto max-w-7xl px-6 transition-all duration-500`}>
        <div className={`flex items-center justify-between rounded-2xl px-5 py-3 transition-all duration-500 ${scrolled ? 'glass-strong' : ''}`}>
          <a href="#" className="flex items-center gap-2 group">
            <div className="relative h-8 w-8">
              <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500 animate-pulse" />
              <div className="absolute inset-[2px] rounded-md bg-[#070710] flex items-center justify-center">
                <span className="font-display text-sm font-bold gradient-text">iP</span>
              </div>
            </div>
            <span className="font-display font-semibold tracking-tight text-lg">IPangram<span className="text-indigo-400">.ai</span></span>
          </a>

          <nav className="hidden lg:flex items-center gap-1" onMouseLeave={() => setActive(null)}>
            {nav.map((item) => (
              <div key={item.label} className="relative" onMouseEnter={() => setActive(item.label)}>
                <button className="px-4 py-2 text-sm text-white/70 hover:text-white transition-colors">{item.label}</button>
                <AnimatePresence>
                  {active === item.label && item.items && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-72 rounded-xl glass-strong p-2"
                    >
                      {item.items.map((sub) => (
                        <a key={sub} href="#" className="flex items-center justify-between rounded-lg px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition">
                          {sub}
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100" />
                        </a>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <a href="#contact" className="text-sm text-white/70 hover:text-white px-3 py-2">Contact</a>
            <a href="#assessment" className="group relative inline-flex items-center gap-2 rounded-full bg-white text-black px-5 py-2.5 text-sm font-medium hover:bg-white/90 transition">
              Book Strategy Session
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          <button className="lg:hidden p-2" onClick={() => setOpen(!open)}>
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden mx-6 mt-2 glass-strong rounded-2xl p-4 overflow-hidden"
          >
            {nav.map((item) => (
              <a key={item.label} href="#" className="block px-4 py-3 text-sm text-white/80 hover:text-white border-b border-white/5 last:border-0">{item.label}</a>
            ))}
            <a href="#assessment" className="block mt-3 rounded-full bg-white text-black text-center px-5 py-3 text-sm font-medium">Book Strategy Session</a>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
