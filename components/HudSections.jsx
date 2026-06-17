'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { useRef, useState, useEffect } from 'react'
import { ChevronRight } from 'lucide-react'

/* ================================================================
   ONE-AT-A-TIME zone detection
   — Fires when the viewport's vertical MIDPOINT is inside this section
   — Only ONE section can own the midpoint at any time
   — No more double-reveals!
   ================================================================ */
function useIsAtCenter(ref) {
  const [active, setActive] = useState(false)

  useEffect(() => {
    const check = () => {
      if (!ref.current) return
      const rect = ref.current.getBoundingClientRect()
      const mid  = window.innerHeight * 0.5
      setActive(rect.top < mid && rect.bottom > mid)
    }
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check, { passive: true })
    check()
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [])

  return active
}

/* ================================================================
   CINEMATIC PROJECTION
   — Radial gradient: dark center (readable) → transparent edges
   — 3D office ALWAYS visible at the periphery
   — Content ZOOMS from zone's screen direction
   ================================================================ */
function CinematicReveal({ zoneId, chapter, label, color, originX = 50, headingTop, headingBottom, body, items, cta }) {
  return (
    <motion.div
      key={zoneId}
      className="fixed inset-0 z-[35] flex items-center justify-center overflow-hidden pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45 } }}
      transition={{ duration: 0.38 }}
    >
      {/* ── RADIAL overlay: office visible at edges, dark center for text ── */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(
            ellipse 88% 82% at 50% 52%,
            rgba(1, 4, 22, 0.96) 0%,
            rgba(1, 4, 22, 0.94) 28%,
            rgba(1, 4, 22, 0.72) 54%,
            rgba(1, 4, 22, 0.28) 74%,
            transparent 92%
          )`,
        }}
      />

      {/* ── Zone color aura from screen direction ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(
            ellipse 72% 65% at ${originX}% 52%,
            ${color}20 0%, ${color}07 50%, transparent 80%
          )`,
        }}
      />

      {/* ── Scan line ── */}
      <motion.div
        className="absolute inset-x-0 pointer-events-none"
        style={{
          height: '2px',
          background: `linear-gradient(90deg, transparent 0%, ${color}88 25%, ${color} 50%, ${color}88 75%, transparent 100%)`,
        }}
        initial={{ top: '12%', opacity: 1 }}
        animate={{ top: '88%', opacity: 0 }}
        transition={{ duration: 1.0, ease: 'easeIn', delay: 0.12 }}
      />

      {/* ── MAIN CONTENT — zooms IN from zone screen direction ── */}
      <motion.div
        className="relative z-10 text-center w-full px-6 md:px-10"
        style={{ maxWidth: '920px', transformOrigin: `${originX}% 52%` }}
        initial={{ scale: 0.35, opacity: 0, filter: 'blur(26px)' }}
        animate={{ scale: 1,    opacity: 1, filter: 'blur(0px)' }}
        exit={{   scale: 1.12,  opacity: 0, filter: 'blur(12px)', transition: { duration: 0.42 } }}
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1], delay: 0.06 }}
      >
        {/* Chapter label */}
        <motion.p
          style={{ color, fontSize: '10px', letterSpacing: '0.05em' }}
          className="font-mono uppercase mb-7"
          initial={{ opacity: 0, letterSpacing: '0.05em' }}
          animate={{ opacity: 1, letterSpacing: '0.52em' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, delay: 0.26 }}
        >
          — {chapter} / {label} —
        </motion.p>

        {/* BIG HEADING */}
        <motion.div
          initial={{ opacity: 0, y: 34 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.7, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2
            className="font-display font-black uppercase tracking-tight leading-[1.0]"
            style={{ fontSize: 'clamp(3rem, 10.5vw, 9.5rem)' }}
          >
            <span className="block" style={{ color: 'rgba(255,255,255,0.22)' }}>
              {headingTop}
            </span>
            <span className="block text-white">{headingBottom}</span>
          </h2>
        </motion.div>

        {/* Color rule */}
        <motion.div
          className="rounded-full mx-auto mt-7 mb-6"
          style={{ height: '3px', background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
          initial={{ width: 0 }}
          animate={{ width: 'min(260px, 55vw)' }}
          exit={{ width: 0 }}
          transition={{ duration: 0.5, delay: 0.48 }}
        />

        {/* Body */}
        <motion.p
          className="text-white/50 leading-relaxed mx-auto mb-8"
          style={{ fontSize: 'clamp(0.82rem, 1.3vw, 1.08rem)', maxWidth: '580px' }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.52, delay: 0.46 }}
        >
          {body}
        </motion.p>

        {/* Feature pills */}
        <motion.div
          className="flex flex-wrap justify-center gap-2 mb-7"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.48, delay: 0.62 }}
        >
          {items.map((item) => (
            <span
              key={item}
              className="font-mono uppercase"
              style={{
                fontSize: 'clamp(7.5px, 0.95vw, 10px)',
                letterSpacing: '0.2em',
                padding: '5px 13px',
                borderRadius: '999px',
                border: `1px solid ${color}32`,
                color: `${color}cc`,
                background: `${color}0b`,
              }}
            >
              {item}
            </span>
          ))}
        </motion.div>

        {/* Optional CTAs */}
        {cta && (
          <motion.div
            className="flex flex-wrap justify-center gap-3 pointer-events-auto"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.44, delay: 0.82 }}
          >
            {cta}
          </motion.div>
        )}
      </motion.div>

      {/* ── Lens vignette ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)' }}
      />

      {/* ── Scroll hint ── */}
      <motion.p
        className="absolute left-1/2 -translate-x-1/2 font-mono text-white/20 pointer-events-none"
        style={{ bottom: '9%', fontSize: '9px', letterSpacing: '0.4em' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.75, 0.2] }}
        transition={{ duration: 3.0, delay: 1.2, repeat: Infinity, repeatType: 'mirror' }}
      >
        ↓  SCROLL TO CONTINUE
      </motion.p>

      {/* ── HUD corner brackets ── */}
      {[
        { pos: { top: '9%',    left: '3%'  }, bt: 'Top',    bl: 'Left'  },
        { pos: { top: '9%',    right: '3%' }, bt: 'Top',    bl: 'Right' },
        { pos: { bottom: '9%', left: '3%'  }, bt: 'Bottom', bl: 'Left'  },
        { pos: { bottom: '9%', right: '3%' }, bt: 'Bottom', bl: 'Right' },
      ].map(({ pos, bt, bl }, i) => (
        <motion.div
          key={i}
          className="absolute pointer-events-none"
          style={{
            ...pos, width: 20, height: 20,
            [`border${bt}`]: `1.5px solid ${color}50`,
            [`border${bl}`]: `1.5px solid ${color}50`,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, delay: 0.45 + i * 0.04 }}
        />
      ))}
    </motion.div>
  )
}

/* ================================================================
   SECTIONS — min-h-[100svh] scroll spacers + ONE-AT-A-TIME reveal
   ================================================================ */
export function BuildSection() {
  const ref    = useRef(null)
  const active = useIsAtCenter(ref)
  return (
    <section ref={ref} id="build" className="relative min-h-[100svh]">
      <AnimatePresence>
        {active && (
          <CinematicReveal
            zoneId="build" chapter="NODE 01" label="BUILD"
            color="#3b82f6" originX={78}
            headingTop="First we"
            headingBottom="Build the foundation."
            body="Solid digital infrastructure — websites, portals, SaaS platforms — your entire business stack will stand on."
            items={['HIGH-PERFORMANCE WEBSITES','CUSTOMER PORTALS','SAAS PLATFORMS','MOBILE APPLICATIONS','BUSINESS APPLICATIONS']}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export function AutomateSection() {
  const ref    = useRef(null)
  const active = useIsAtCenter(ref)
  return (
    <section ref={ref} id="automate" className="relative min-h-[100svh]">
      <AnimatePresence>
        {active && (
          <CinematicReveal
            zoneId="automate" chapter="NODE 02" label="AUTOMATE"
            color="#f59e0b" originX={22}
            headingTop="Then we"
            headingBottom="Automate the flows."
            body="Intelligent automation eliminates manual tasks, connects your systems, and lets digital workers handle the repetitive work."
            items={['AI AGENTS','VOICE AI WORKERS','WORKFLOW AUTOMATION','KNOWLEDGE ASSISTANTS','DIGITAL EMPLOYEES']}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export function ScaleSection() {
  const ref    = useRef(null)
  const active = useIsAtCenter(ref)
  return (
    <section ref={ref} id="scale" className="relative min-h-[100svh]">
      <AnimatePresence>
        {active && (
          <CinematicReveal
            zoneId="scale" chapter="NODE 03" label="SCALE"
            color="#60a5fa" originX={78}
            headingTop="Then we"
            headingBottom="Scale without limits."
            body="Resilient cloud infrastructure that scales capacity and operations without proportionally scaling complexity or overhead."
            items={['CUSTOMER ACQUISITION','OPERATIONAL INTELLIGENCE','STANDARDISED OPERATIONS','DECISION SUPPORT','ACCELERATED GROWTH']}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export function SystemsSection() {
  const ref    = useRef(null)
  const active = useIsAtCenter(ref)
  return (
    <section ref={ref} id="systems" className="relative min-h-[100svh]">
      <AnimatePresence>
        {active && (
          <CinematicReveal
            zoneId="systems" chapter="NODE 04" label="SYSTEMS"
            color="#14b8a6" originX={22}
            headingTop="Every business runs on"
            headingBottom="Five core systems."
            body="Five interconnected systems — when properly connected, growth accelerates. When siloed, friction multiplies."
            items={['CUSTOMER GROWTH','CUSTOMER EXPERIENCE','BUSINESS OPERATIONS','WORKFORCE PRODUCTIVITY','OPERATIONAL INTELLIGENCE']}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export function IntelligenceSection() {
  const ref    = useRef(null)
  const active = useIsAtCenter(ref)
  return (
    <section ref={ref} id="intelligence" className="relative min-h-[100svh]">
      <AnimatePresence>
        {active && (
          <CinematicReveal
            zoneId="intelligence" chapter="NODE 05" label="INTELLIGENCE"
            color="#22d3ee" originX={75}
            headingTop="You can't improve"
            headingBottom="What you can't see."
            body="Real-time dashboards, operational analytics, and AI-powered insights transform raw data into confident, clear decisions."
            items={['EXECUTIVE DASHBOARDS','OPERATIONAL ANALYTICS','AI-POWERED INSIGHTS','MULTI-LOCATION VISIBILITY','DECISION SUPPORT']}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export function FutureSection() {
  const ref    = useRef(null)
  const active = useIsAtCenter(ref)
  return (
    <section ref={ref} id="future" className="relative min-h-[100svh]">
      <AnimatePresence>
        {active && (
          <CinematicReveal
            zoneId="future" chapter="DESTINATION" label="FUTURE"
            color="#fbbf24" originX={50}
            headingTop="The future belongs to"
            headingBottom="Smarter businesses."
            body="The question isn't whether AI will reshape your industry — it's whether you'll architect the change or scramble to react."
            items={['DIGITAL TRANSFORMATION','AI-FIRST OPERATIONS','INTELLIGENT AUTOMATION','DATA-DRIVEN GROWTH']}
            cta={
              <>
                <a href="#contact"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg font-mono text-[10px] tracking-[0.25em] font-semibold transition hover:opacity-90"
                  style={{ background: '#fbbf24', color: '#431a00' }}
                >
                  <ChevronRight className="w-3 h-3" />
                  GET AI ASSESSMENT
                </a>
                <a href="#contact"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg font-mono text-[10px] tracking-[0.25em] text-white/75 transition hover:text-white"
                  style={{ border: '1px solid rgba(251,191,36,0.35)' }}
                >
                  <ChevronRight className="w-3 h-3 text-amber-400" />
                  BOOK STRATEGY SESSION
                </a>
              </>
            }
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export function HudFooter() {
  return (
    <footer id="contact" className="relative px-8 md:px-20 py-14 border-t border-slate-200/70 bg-white/55 backdrop-blur-sm">
      <div className="flex flex-wrap justify-between gap-8 items-end">
        <div>
          <div className="font-display font-bold tracking-[0.3em] text-sm text-slate-900">
            IPANGRAM<span className="text-sky-500">.</span>AI
          </div>
          <div className="mt-1.5 font-mono text-[10px] text-slate-400 tracking-widest">
            INTELLIGENT BUSINESS SYSTEMS · NEW ZEALAND
          </div>
        </div>
        <div className="flex gap-8 font-mono text-[10px] text-slate-400 tracking-widest">
          <a href="#" className="hover:text-slate-800 transition-colors">PRIVACY</a>
          <a href="#" className="hover:text-slate-800 transition-colors">TERMS</a>
          <a href="#" className="hover:text-slate-800 transition-colors">COOKIES</a>
        </div>
        <div className="font-mono text-[10px] text-slate-300 tracking-widest">
          © {new Date().getFullYear()} IPANGRAM
        </div>
      </div>
    </footer>
  )
}
