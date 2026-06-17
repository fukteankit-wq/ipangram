'use client'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import { useRef } from 'react'
import { Terminal, Zap, Cloud, Network, Brain, Rocket, ChevronRight } from 'lucide-react'

/* ================================================================
   CINEMATIC ZONE PROJECTION
   — NO CARDS. NO PANELS.
   — Person reaches zone → WHOLE SCREEN becomes a cinematic projection
   — Letterbox bars close (cinema effect)
   — Content ZOOMS IN from the direction of the zone's projection screen
   — BIG bold typography fills the screen
   — Feature pills, body text, then fades as you scroll past
   ================================================================ */
function CinematicReveal({ zoneId, chapter, label, color, originX = 50, headingTop, headingBottom, body, items, cta }) {
  return (
    <motion.div
      key={zoneId}
      className="fixed inset-0 z-[35] flex items-center justify-center overflow-hidden pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
      transition={{ duration: 0.35 }}
    >
      {/* ── DARK CINEMATIC BACKDROP ── */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        style={{ background: 'rgba(1, 3, 14, 0.91)' }}
      />

      {/* ── LETTERBOX BARS — cinema feel ── */}
      <motion.div
        className="absolute top-0 inset-x-0 bg-black z-10"
        initial={{ height: '50%' }}
        animate={{ height: '7%' }}
        exit={{ height: '50%' }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.div
        className="absolute bottom-0 inset-x-0 bg-black z-10"
        initial={{ height: '50%' }}
        animate={{ height: '7%' }}
        exit={{ height: '50%' }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* ── ZONE COLOR GLOW — radiates FROM the zone's screen position ── */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.65, delay: 0.15 }}
        style={{
          background: `radial-gradient(ellipse at ${originX}% 52%, ${color}38 0%, ${color}0c 38%, transparent 68%)`,
        }}
      />

      {/* ── SCAN LINE sweeps once top→bottom ── */}
      <motion.div
        className="absolute inset-x-0 pointer-events-none z-20"
        style={{ height: '2px', background: `linear-gradient(90deg, transparent 0%, ${color}90 30%, ${color} 50%, ${color}90 70%, transparent 100%)` }}
        initial={{ top: '7%', opacity: 0.9 }}
        animate={{ top: '93%', opacity: 0 }}
        transition={{ duration: 1.1, ease: 'linear', delay: 0.18 }}
      />

      {/* ── MAIN CONTENT — zooms in from zone's screen direction ── */}
      <motion.div
        className="relative z-[5] text-center px-6 md:px-10 max-w-6xl w-full"
        initial={{ scale: 0.42, opacity: 0, filter: 'blur(22px)' }}
        animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
        exit={{ scale: 1.08, opacity: 0, filter: 'blur(8px)', transition: { duration: 0.35 } }}
        style={{ transformOrigin: `${originX}% 50%` }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
      >

        {/* Chapter identifier — expands letter-spacing on entry */}
        <motion.div
          initial={{ opacity: 0, letterSpacing: '0.05em' }}
          animate={{ opacity: 1, letterSpacing: '0.52em' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, delay: 0.3 }}
          className="font-mono text-[10px] md:text-[11px] mb-8 uppercase"
          style={{ color }}
        >
          — {chapter} / {label} —
        </motion.div>

        {/* ── BIG HEADING ── the hero of the reveal */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.7, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2
            className="font-display font-black uppercase tracking-tight leading-[1.0]"
            style={{ fontSize: 'clamp(3.2rem, 10vw, 8.5rem)' }}
          >
            <span className="block" style={{ color: 'rgba(255,255,255,0.28)' }}>{headingTop}</span>
            <span className="block text-white">{headingBottom}</span>
          </h2>
        </motion.div>

        {/* Zone color horizontal rule */}
        <motion.div
          className="rounded-full mx-auto my-7"
          style={{ height: '3px', background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
          initial={{ width: 0 }}
          animate={{ width: 'min(280px, 60vw)' }}
          exit={{ width: 0 }}
          transition={{ duration: 0.55, delay: 0.52 }}
        />

        {/* Body text */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, delay: 0.5 }}
          className="text-white/52 text-[0.88rem] md:text-[1.08rem] max-w-2xl mx-auto leading-relaxed mb-9"
        >
          {body}
        </motion.p>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.68 }}
          className="flex flex-wrap justify-center gap-2 mb-8"
        >
          {items.map((item) => (
            <span
              key={item}
              className="font-mono text-[9px] md:text-[10px] tracking-[0.2em] px-3.5 py-1.5 rounded-full uppercase"
              style={{
                border: `1px solid ${color}38`,
                color: `${color}cc`,
                background: `${color}0c`,
              }}
            >
              {item}
            </span>
          ))}
        </motion.div>

        {/* Optional CTA buttons */}
        {cta && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, delay: 0.88 }}
            className="flex flex-wrap justify-center gap-3 pointer-events-auto"
          >
            {cta}
          </motion.div>
        )}
      </motion.div>

      {/* ── LENS VIGNETTE — makes it feel like a cinema lens ── */}
      <div
        className="absolute inset-0 pointer-events-none z-[6]"
        style={{ background: 'radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,0.65) 100%)' }}
      />

      {/* ── SCROLL HINT ── */}
      <motion.div
        className="absolute z-20 left-1/2 -translate-x-1/2 font-mono text-[9px] tracking-[0.42em] text-white/22 pointer-events-none"
        style={{ bottom: '10%' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.85, 0.3] }}
        transition={{ duration: 2.8, delay: 1.4, repeat: Infinity, repeatType: 'mirror' }}
      >
        ↓ SCROLL TO CONTINUE
      </motion.div>

      {/* ── THIN CORNER BRACKETS ── */}
      <div className="absolute z-20 pointer-events-none" style={{ top: '8.5%', left: '3%', width: 22, height: 22, borderTop: `1.5px solid ${color}60`, borderLeft: `1.5px solid ${color}60` }} />
      <div className="absolute z-20 pointer-events-none" style={{ top: '8.5%', right: '3%', width: 22, height: 22, borderTop: `1.5px solid ${color}60`, borderRight: `1.5px solid ${color}60` }} />
      <div className="absolute z-20 pointer-events-none" style={{ bottom: '8.5%', left: '3%', width: 22, height: 22, borderBottom: `1.5px solid ${color}60`, borderLeft: `1.5px solid ${color}60` }} />
      <div className="absolute z-20 pointer-events-none" style={{ bottom: '8.5%', right: '3%', width: 22, height: 22, borderBottom: `1.5px solid ${color}60`, borderRight: `1.5px solid ${color}60` }} />
    </motion.div>
  )
}

/* ================================================================
   SECTION WRAPPER
   — Just a scroll spacer + IntersectionObserver trigger
   — When section is centered in viewport → cinematic reveal fires
   ================================================================ */
function ZoneSection({ id, children }) {
  return (
    <section id={id} className="relative min-h-[100svh]">
      {children}
    </section>
  )
}

/* ================================================================
   EXPORTED SECTIONS — scroll spacers + cinematic overlays
   ================================================================ */
export function BuildSection() {
  const ref    = useRef(null)
  // Triggers when section is in the middle 40% of viewport
  const inView = useInView(ref, { margin: '-30% 0px -30% 0px', once: false })
  return (
    <section ref={ref} id="build" className="relative min-h-[100svh]">
      <AnimatePresence>
        {inView && (
          <CinematicReveal
            zoneId="build"
            chapter="NODE 01" label="BUILD" color="#3b82f6"
            originX={78}
            headingTop="First we"
            headingBottom="Build the foundation."
            body="Solid digital infrastructure — websites, portals, SaaS platforms — your entire business stack will stand on."
            items={['HIGH-PERFORMANCE WEBSITES', 'CUSTOMER PORTALS', 'SAAS PLATFORMS', 'MOBILE APPLICATIONS', 'BUSINESS APPLICATIONS']}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export function AutomateSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { margin: '-30% 0px -30% 0px', once: false })
  return (
    <section ref={ref} id="automate" className="relative min-h-[100svh]">
      <AnimatePresence>
        {inView && (
          <CinematicReveal
            zoneId="automate"
            chapter="NODE 02" label="AUTOMATE" color="#f59e0b"
            originX={22}
            headingTop="Then we"
            headingBottom="Automate the flows."
            body="Intelligent automation eliminates manual tasks, connects your systems, and lets digital workers run the repetitive work."
            items={['AI AGENTS', 'VOICE AI WORKERS', 'WORKFLOW AUTOMATION', 'KNOWLEDGE ASSISTANTS', 'DIGITAL EMPLOYEES']}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export function ScaleSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { margin: '-30% 0px -30% 0px', once: false })
  return (
    <section ref={ref} id="scale" className="relative min-h-[100svh]">
      <AnimatePresence>
        {inView && (
          <CinematicReveal
            zoneId="scale"
            chapter="NODE 03" label="SCALE" color="#60a5fa"
            originX={78}
            headingTop="Then we"
            headingBottom="Scale without limits."
            body="Resilient cloud infrastructure that scales capacity and operations without proportionally scaling complexity or overhead."
            items={['CUSTOMER ACQUISITION', 'OPERATIONAL INTELLIGENCE', 'STANDARDISED OPERATIONS', 'DECISION SUPPORT', 'ACCELERATED GROWTH']}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export function SystemsSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { margin: '-30% 0px -30% 0px', once: false })
  return (
    <section ref={ref} id="systems" className="relative min-h-[100svh]">
      <AnimatePresence>
        {inView && (
          <CinematicReveal
            zoneId="systems"
            chapter="NODE 04" label="SYSTEMS" color="#14b8a6"
            originX={22}
            headingTop="Every business runs on"
            headingBottom="Five core systems."
            body="Like a Network Operations Center monitoring live infrastructure — five interconnected systems working in sync drive accelerated growth."
            items={['CUSTOMER GROWTH', 'CUSTOMER EXPERIENCE', 'BUSINESS OPERATIONS', 'WORKFORCE PRODUCTIVITY', 'OPERATIONAL INTELLIGENCE']}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export function IntelligenceSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { margin: '-30% 0px -30% 0px', once: false })
  return (
    <section ref={ref} id="intelligence" className="relative min-h-[100svh]">
      <AnimatePresence>
        {inView && (
          <CinematicReveal
            zoneId="intelligence"
            chapter="NODE 05" label="INTELLIGENCE" color="#22d3ee"
            originX={75}
            headingTop="You can't improve"
            headingBottom="What you can't see."
            body="Real-time dashboards, operational analytics, and AI-powered insights transform raw data into clear, confident decisions."
            items={['EXECUTIVE DASHBOARDS', 'OPERATIONAL ANALYTICS', 'AI-POWERED INSIGHTS', 'MULTI-LOCATION VISIBILITY', 'DECISION SUPPORT']}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export function FutureSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { margin: '-30% 0px -30% 0px', once: false })
  return (
    <section ref={ref} id="future" className="relative min-h-[100svh]">
      <AnimatePresence>
        {inView && (
          <CinematicReveal
            zoneId="future"
            chapter="DESTINATION" label="FUTURE" color="#fbbf24"
            originX={50}
            headingTop="The future belongs to"
            headingBottom="Smarter businesses."
            body="Every intelligent system converges here. The question isn't whether AI will reshape your industry — it's whether you'll lead the change."
            items={['DIGITAL TRANSFORMATION', 'AI-FIRST OPERATIONS', 'INTELLIGENT AUTOMATION', 'DATA-DRIVEN GROWTH']}
            cta={
              <>
                <a href="#contact"
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg font-mono text-[10px] tracking-[0.28em] text-amber-900 font-semibold transition hover:opacity-90"
                  style={{ background: '#fbbf24' }}
                >
                  <ChevronRight className="w-3 h-3" />
                  GET AI ASSESSMENT
                </a>
                <a href="#contact"
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg font-mono text-[10px] tracking-[0.28em] text-white/80 transition hover:text-white"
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
          <div className="mt-1.5 font-mono text-[10px] text-slate-400 tracking-widest">INTELLIGENT BUSINESS SYSTEMS · NEW ZEALAND</div>
        </div>
        <div className="flex gap-8 font-mono text-[10px] text-slate-400 tracking-widest">
          <a href="#" className="hover:text-slate-800 transition-colors">PRIVACY</a>
          <a href="#" className="hover:text-slate-800 transition-colors">TERMS</a>
          <a href="#" className="hover:text-slate-800 transition-colors">COOKIES</a>
        </div>
        <div className="font-mono text-[10px] text-slate-300 tracking-widest">© {new Date().getFullYear()} IPANGRAM</div>
      </div>
    </footer>
  )
}
