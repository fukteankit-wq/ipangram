'use client'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import { useRef } from 'react'
import { ChevronRight } from 'lucide-react'

/* ================================================================
   CINEMATIC ZONE PROJECTION  v3
   
   ✅  3D OFFICE ALWAYS VISIBLE — no black overlay
   ✅  Content ZOOMS IN from the zone's screen direction
   ✅  Person still visible walking in the 3D background
   ✅  Radial gradient: dark center (readable text) + transparent edges
   ✅  When scroll: content zooms BACK out → office returns fully
   ================================================================ */
function CinematicReveal({ zoneId, chapter, label, color, originX = 50, headingTop, headingBottom, body, items, cta }) {
  return (
    <motion.div
      key={zoneId}
      className="fixed inset-0 z-[35] flex items-center justify-center overflow-hidden pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45 } }}
      transition={{ duration: 0.4 }}
    >
      {/* ── RADIAL GRADIENT: dark center → transparent edges
           The 3D office is VISIBLE at top, bottom, and sides!
           Only the CENTER where text lives is darkened.
      ── */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45 }}
        style={{
          background: `radial-gradient(
            ellipse 90% 80% at 50% 52%,
            rgba(1, 4, 22, 0.95) 0%,
            rgba(1, 4, 22, 0.93) 30%,
            rgba(1, 4, 22, 0.75) 55%,
            rgba(1, 4, 22, 0.30) 75%,
            transparent 92%
          )`,
        }}
      />

      {/* ── Zone color aura — radiates FROM the zone screen's position ── */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        style={{
          background: `radial-gradient(
            ellipse 70% 65% at ${originX}% 52%,
            ${color}22 0%,
            ${color}08 50%,
            transparent 80%
          )`,
        }}
      />

      {/* ── Horizontal scan line sweeps once (projector activating) ── */}
      <motion.div
        className="absolute inset-x-0 pointer-events-none z-20"
        style={{
          height: '2px',
          background: `linear-gradient(90deg, transparent 0%, ${color}80 25%, ${color} 50%, ${color}80 75%, transparent 100%)`,
        }}
        initial={{ top: '15%', opacity: 1 }}
        animate={{ top: '85%', opacity: 0 }}
        transition={{ duration: 1.0, ease: 'easeIn', delay: 0.15 }}
      />

      {/* ── MAIN CONTENT — zooms IN from the zone's screen position ── */}
      <motion.div
        className="relative z-10 text-center w-full px-6 md:px-10"
        style={{ maxWidth: '900px', transformOrigin: `${originX}% 52%` }}
        initial={{ scale: 0.38, opacity: 0, filter: 'blur(24px)' }}
        animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
        exit={{ scale: 1.1, opacity: 0, filter: 'blur(10px)', transition: { duration: 0.4 } }}
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1], delay: 0.07 }}
      >

        {/* Chapter ID — letter-spacing expands on entry */}
        <motion.p
          className="font-mono uppercase mb-7"
          style={{ color, fontSize: '10px', letterSpacing: '0.05em' }}
          initial={{ opacity: 0, letterSpacing: '0.05em' }}
          animate={{ opacity: 1, letterSpacing: '0.55em' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, delay: 0.28 }}
        >
          — {chapter} / {label} —
        </motion.p>

        {/* ── THE BIG HEADING — hero of the projection ── */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.72, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2
            className="font-display font-black uppercase tracking-tight leading-[1.0] mb-0"
            style={{ fontSize: 'clamp(3rem, 10.5vw, 9rem)' }}
          >
            <span className="block" style={{ color: 'rgba(255,255,255,0.25)' }}>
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
          transition={{ duration: 0.5, delay: 0.5 }}
        />

        {/* Body */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, delay: 0.48 }}
          className="text-white/52 leading-relaxed mx-auto mb-8"
          style={{ fontSize: 'clamp(0.82rem, 1.4vw, 1.1rem)', maxWidth: '600px' }}
        >
          {body}
        </motion.p>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.65 }}
          className="flex flex-wrap justify-center gap-2 mb-7"
        >
          {items.map((item) => (
            <span
              key={item}
              className="font-mono uppercase"
              style={{
                fontSize: 'clamp(8px, 1vw, 10.5px)',
                letterSpacing: '0.2em',
                padding: '5px 14px',
                borderRadius: '999px',
                border: `1px solid ${color}35`,
                color: `${color}cc`,
                background: `${color}0c`,
              }}
            >
              {item}
            </span>
          ))}
        </motion.div>

        {/* Optional CTAs */}
        {cta && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, delay: 0.85 }}
            className="flex flex-wrap justify-center gap-3 pointer-events-auto"
          >
            {cta}
          </motion.div>
        )}
      </motion.div>

      {/* ── Scroll hint ── */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 font-mono text-white/22 pointer-events-none z-20"
        style={{ bottom: '8%', fontSize: '9px', letterSpacing: '0.42em' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.8, 0.25] }}
        transition={{ duration: 3, delay: 1.3, repeat: Infinity, repeatType: 'mirror' }}
      >
        ↓ SCROLL TO CONTINUE
      </motion.div>

      {/* ── Thin corner brackets (HUD-style frame) ── */}
      {[
        { top: '12%', left: '3%', bt: 'borderTop', bl: 'borderLeft' },
        { top: '12%', right: '3%', bt: 'borderTop', bl: 'borderRight' },
        { bottom: '12%', left: '3%', bt: 'borderBottom', bl: 'borderLeft' },
        { bottom: '12%', right: '3%', bt: 'borderBottom', bl: 'borderRight' },
      ].map((corner, i) => (
        <motion.div
          key={i}
          className="absolute pointer-events-none z-20"
          style={{
            ...corner,
            width: 20, height: 20,
            [corner.bt]: `1.5px solid ${color}55`,
            [corner.bl]: `1.5px solid ${color}55`,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, delay: 0.5 + i * 0.04 }}
        />
      ))}
    </motion.div>
  )
}

/* ================================================================
   SECTIONS — just scroll spacers + zone activation trigger
   ================================================================ */
export function BuildSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { margin: '-30% 0px -30% 0px', once: false })
  return (
    <section ref={ref} id="build" className="relative min-h-[100svh]">
      <AnimatePresence>
        {inView && (
          <CinematicReveal
            zoneId="build"
            chapter="NODE 01" label="BUILD" color="#3b82f6" originX={78}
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
            chapter="NODE 02" label="AUTOMATE" color="#f59e0b" originX={22}
            headingTop="Then we"
            headingBottom="Automate the flows."
            body="Intelligent automation eliminates manual tasks, connects your systems, and lets digital workers handle the repetitive work."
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
            chapter="NODE 03" label="SCALE" color="#60a5fa" originX={78}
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
            chapter="NODE 04" label="SYSTEMS" color="#14b8a6" originX={22}
            headingTop="Every business runs on"
            headingBottom="Five core systems."
            body="Five interconnected business systems — when properly connected, growth accelerates. When siloed, friction multiplies."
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
            chapter="NODE 05" label="INTELLIGENCE" color="#22d3ee" originX={75}
            headingTop="You can't improve"
            headingBottom="What you can't see."
            body="Real-time dashboards, operational analytics, and AI-powered insights transform raw data into confident, clear decisions."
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
            chapter="DESTINATION" label="FUTURE" color="#fbbf24" originX={50}
            headingTop="The future belongs to"
            headingBottom="Smarter businesses."
            body="The question isn't whether AI will reshape your industry — it's whether you'll architect the change or scramble to react."
            items={['DIGITAL TRANSFORMATION', 'AI-FIRST OPERATIONS', 'INTELLIGENT AUTOMATION', 'DATA-DRIVEN GROWTH']}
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
