'use client'
import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { Terminal, Zap, Cloud, Network, Brain, Rocket, ChevronRight, ArrowUpRight } from 'lucide-react'

/* ================================================================
   COMPACT DARK GLASS PANEL
   — Narrow (~360px), positioned to ONE SIDE only
   — 3D office is ALWAYS FULLY VISIBLE behind
   — Dark semi-transparent background, white text
   — Slides in from zone direction like a projection
   ================================================================ */
function ProjectionPanel({ id, chapter, label, tag, side = 'left', icon: Icon, color = '#0ea5e9', children }) {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section
      id={id}
      className={`relative min-h-[100svh] flex items-center ${
        side === 'right'
          ? 'justify-end pr-4 md:pr-10 lg:pr-14'
          : 'justify-start pl-16 md:pl-20 lg:pl-24'
      }`}
    >
      <div ref={ref} className="w-[290px] sm:w-[330px] md:w-[370px] flex-shrink-0">

        {/* Activation beam — thin line projecting from zone direction */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={inView ? { scaleX: 1, opacity: 1 } : {}}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="h-[2px] mb-1.5"
          style={{
            originX: side === 'left' ? 0 : 1,
            width: '140px',
            marginLeft: side === 'right' ? 'auto' : 0,
            background: `linear-gradient(${side === 'left' ? '90deg' : '270deg'}, ${color}, transparent)`,
          }}
        />

        {/* Main dark glass panel */}
        <motion.div
          initial={{
            x: side === 'left' ? -48 : 48,
            opacity: 0,
            filter: 'blur(14px) brightness(2)',
            scale: 0.95,
          }}
          animate={inView ? {
            x: 0,
            opacity: 1,
            filter: 'blur(0px) brightness(1)',
            scale: 1,
          } : {}}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.06 }}
          className="relative rounded-xl overflow-hidden"
          style={{
            background: 'rgba(4, 7, 18, 0.72)',
            backdropFilter: 'blur(28px)',
            WebkitBackdropFilter: 'blur(28px)',
            border: '1px solid rgba(255,255,255,0.07)',
            boxShadow: `0 0 0 1px rgba(255,255,255,0.03), 0 8px 40px rgba(0,0,0,0.45), 0 0 80px ${color}14`,
          }}
        >
          {/* Zone color top stripe */}
          <div className="h-[2px]" style={{ background: color }} />

          {/* Sweep scan line on entry */}
          <motion.div
            initial={{ left: '-35%' }}
            animate={inView ? { left: '135%' } : {}}
            transition={{ duration: 0.85, ease: 'linear', delay: 0.25 }}
            className="absolute top-0 bottom-0 w-14 pointer-events-none"
            style={{
              background: `linear-gradient(90deg, transparent, ${color}25, transparent)`,
              zIndex: 20,
            }}
          />

          {/* Content area */}
          <div className={`px-4 pt-4 pb-3 ${side === 'right' ? 'text-right' : ''}`}>

            {/* Chapter label row */}
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.42 }}
              className={`flex items-center gap-2 mb-3.5 ${side === 'right' ? 'justify-end flex-row-reverse' : ''}`}
            >
              {Icon && <Icon className="w-3 h-3 flex-shrink-0" style={{ color }} />}
              <span className="h-px w-5 flex-shrink-0" style={{ background: color }} />
              <span className="font-mono text-[9.5px] tracking-[0.38em] font-semibold leading-none" style={{ color }}>
                {chapter} / {label}
              </span>
            </motion.div>

            {/* Children (heading + body) */}
            {children}
          </div>

          {/* Status footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 0.3, delay: 1.1 }}
            className={`px-4 py-2 flex items-center gap-2.5 border-t border-white/5 ${side === 'right' ? 'flex-row-reverse' : ''}`}
          >
            <span className="relative flex h-1.5 w-1.5 flex-shrink-0">
              <span className="animate-ping absolute h-full w-full rounded-full bg-green-400 opacity-70" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-green-400 flex-shrink-0" />
            </span>
            <span className="font-mono text-[8.5px] tracking-[0.3em] text-green-400/75 uppercase">Zone Active</span>
            <span className="ml-auto font-mono text-[8px] text-white/18">{tag}</span>
          </motion.div>
        </motion.div>

        {/* Thin connecting line going toward the 3D zone — extends AWAY from the panel */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={inView ? { scaleX: 1, opacity: 1 } : {}}
          transition={{ duration: 0.55, ease: 'easeOut', delay: 0.55 }}
          className="h-px mt-1.5"
          style={{
            originX: side === 'left' ? 0 : 1,
            width: '100px',
            marginLeft: side === 'right' ? 'auto' : 0,
            background: `linear-gradient(${side === 'left' ? '90deg' : '270deg'}, ${color}60, transparent)`,
          }}
        />
      </div>
    </section>
  )
}

/* Sub-components — white text for dark panels */
function PHeading({ children, inView, delay = 0.52, side = 'left' }) {
  return (
    <motion.h2
      initial={{ opacity: 0, y: 18 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] }}
      className={`font-display text-[1.35rem] md:text-[1.6rem] font-bold uppercase tracking-tight leading-[1.05] ${side === 'right' ? 'text-right' : ''}`}
    >
      {children}
    </motion.h2>
  )
}

function PPara({ children, inView, delay = 0.68, side = 'left' }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 10 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay }}
      className={`mt-2.5 text-[0.78rem] leading-relaxed text-white/55 ${side === 'right' ? 'text-right' : ''}`}
    >
      {children}
    </motion.p>
  )
}

function PFeatures({ items, inView, color, side = 'left' }) {
  return (
    <div className={`mt-3.5 space-y-px ${side === 'right' ? 'text-right' : ''}`}>
      {items.map((item, i) => (
        <motion.div
          key={item}
          initial={{ opacity: 0, x: side === 'right' ? 6 : -6 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.32, delay: 0.68 + i * 0.052 }}
          className={`flex items-center gap-2 py-[5px] border-b border-white/5 group ${side === 'right' ? 'flex-row-reverse' : ''}`}
        >
          <span className="w-1 h-1 rounded-full flex-shrink-0 transition-all group-hover:w-2" style={{ background: color }} />
          <span className="font-mono text-[9.5px] tracking-[0.18em] text-white/65 group-hover:text-white/90 transition-colors">
            {item}
          </span>
        </motion.div>
      ))}
    </div>
  )
}

/* ================================================================
   SECTIONS
   ================================================================ */
export function BuildSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  return (
    <ProjectionPanel id="build" chapter="NODE 01" label="BUILD" tag="DEV.LAB" side="left" icon={Terminal} color="#3b82f6">
      <div ref={ref}>
        <PHeading inView={inView} delay={0.52}>
          <span className="block text-white/32">First we</span>
          <span className="block gradient-text-dark">Build the foundation.</span>
        </PHeading>
        <PPara inView={inView} delay={0.68}>
          Solid digital infrastructure — websites, portals, SaaS platforms — that your entire business stack will stand on.
        </PPara>
        <PFeatures inView={inView} color="#3b82f6" items={[
          'HIGH-PERFORMANCE WEBSITES',
          'CUSTOMER PORTALS',
          'SAAS PLATFORMS',
          'MOBILE APPLICATIONS',
          'BUSINESS APPLICATIONS',
        ]} />
      </div>
    </ProjectionPanel>
  )
}

export function AutomateSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  return (
    <ProjectionPanel id="automate" chapter="NODE 02" label="AUTOMATE" tag="AUTOMATION.CTR" side="right" icon={Zap} color="#f59e0b">
      <div ref={ref}>
        <PHeading inView={inView} delay={0.52} side="right">
          <span className="block text-white/32">Then we</span>
          <span className="block gradient-text-dark">Automate the flows.</span>
        </PHeading>
        <PPara inView={inView} delay={0.68} side="right">
          Intelligent automation eliminates manual tasks, connects systems, and lets digital workers run the repetitive work.
        </PPara>
        <PFeatures inView={inView} color="#f59e0b" side="right" items={[
          'AI AGENTS',
          'VOICE AI WORKERS',
          'WORKFLOW AUTOMATION',
          'KNOWLEDGE ASSISTANTS',
          'DIGITAL EMPLOYEES',
        ]} />
      </div>
    </ProjectionPanel>
  )
}

export function ScaleSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  return (
    <ProjectionPanel id="scale" chapter="NODE 03" label="SCALE" tag="CLOUD.ROOM" side="left" icon={Cloud} color="#60a5fa">
      <div ref={ref}>
        <PHeading inView={inView} delay={0.52}>
          <span className="block text-white/32">Then we</span>
          <span className="block gradient-text-dark">Scale without limits.</span>
        </PHeading>
        <PPara inView={inView} delay={0.68}>
          Resilient cloud infrastructure that scales capacity and operations — without proportionally scaling complexity or overhead.
        </PPara>
        <PFeatures inView={inView} color="#60a5fa" items={[
          'CUSTOMER ACQUISITION',
          'OPERATIONAL INTELLIGENCE',
          'STANDARDISED OPERATIONS',
          'DECISION SUPPORT',
          'ACCELERATED GROWTH',
        ]} />
      </div>
    </ProjectionPanel>
  )
}

const SYSTEMS = [
  { n: '01', t: 'CUSTOMER GROWTH',         d: 'Attract, engage, convert.' },
  { n: '02', t: 'CUSTOMER EXPERIENCE',      d: 'Faster, consistent service.' },
  { n: '03', t: 'BUSINESS OPERATIONS',      d: 'How work gets done.' },
  { n: '04', t: 'WORKFORCE PRODUCTIVITY',   d: 'Intelligent team tools.' },
  { n: '05', t: 'OPERATIONAL INTELLIGENCE', d: 'Visibility & decisions.' },
]
export function SystemsSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  return (
    <ProjectionPanel id="systems" chapter="NODE 04" label="SYSTEMS" tag="NOC" side="right" icon={Network} color="#14b8a6">
      <div ref={ref}>
        <PHeading inView={inView} delay={0.52} side="right">
          <span className="block text-white/32">Every business on</span>
          <span className="block gradient-text-dark">Five core systems.</span>
        </PHeading>
        <div className="mt-3.5 space-y-px">
          {SYSTEMS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, x: 8 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.32, delay: 0.62 + i * 0.06 }}
              className="flex items-center justify-between py-[6px] border-b border-white/5 group text-right"
            >
              <span className="font-mono text-[8.5px] text-white/25 flex-shrink-0">{s.n}</span>
              <div className="flex-1 px-2 text-right">
                <div className="font-display text-[10.5px] font-semibold text-white/80 tracking-wide">{s.t}</div>
                <div className="font-mono text-[8.5px] text-teal-400/55 mt-0.5">{s.d}</div>
              </div>
              <ArrowUpRight className="w-2.5 h-2.5 text-white/15 group-hover:text-teal-400 flex-shrink-0 transition-colors" />
            </motion.div>
          ))}
        </div>
      </div>
    </ProjectionPanel>
  )
}

export function IntelligenceSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  return (
    <ProjectionPanel id="intelligence" chapter="NODE 05" label="INTELLIGENCE" tag="AI.CTR" side="left" icon={Brain} color="#22d3ee">
      <div ref={ref}>
        <PHeading inView={inView} delay={0.52}>
          <span className="block text-white/32">You can't improve</span>
          <span className="block gradient-text-dark">What you can't see.</span>
        </PHeading>
        <PPara inView={inView} delay={0.68}>
          Real-time dashboards, operational analytics, and AI-powered insights transform raw data into confident decisions.
        </PPara>
        <PFeatures inView={inView} color="#22d3ee" items={[
          'EXECUTIVE DASHBOARDS',
          'OPERATIONAL ANALYTICS',
          'AI-POWERED INSIGHTS',
          'MULTI-LOCATION VISIBILITY',
          'DECISION SUPPORT',
        ]} />
      </div>
    </ProjectionPanel>
  )
}

export function FutureSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  return (
    <ProjectionPanel id="future" chapter="DESTINATION" label="FUTURE" tag="INNOVATION.HUB" side="right" icon={Rocket} color="#fbbf24">
      <div ref={ref}>
        <PHeading inView={inView} delay={0.52} side="right">
          <span className="block text-white/32">The future belongs to</span>
          <span className="block gradient-text-dark">Smarter businesses.</span>
        </PHeading>
        <PPara inView={inView} delay={0.68} side="right">
          Every intelligent system converges here. Will you architect the change — or scramble to react to it?
        </PPara>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.45, delay: 1.0 }}
          className="mt-4 flex flex-col gap-2"
        >
          <a href="#" className="flex items-center justify-end gap-2 py-2 border border-white/10 rounded-lg px-3 hover:border-amber-400/40 transition group">
            <span className="font-mono text-[9.5px] tracking-[0.28em] text-white/70 group-hover:text-white/95">GET AI ASSESSMENT</span>
            <ChevronRight className="w-3 h-3 text-amber-400 flex-shrink-0" />
          </a>
          <a href="#" className="flex items-center justify-end gap-2 py-2 border border-white/10 rounded-lg px-3 hover:border-amber-400/40 transition group">
            <span className="font-mono text-[9.5px] tracking-[0.28em] text-white/70 group-hover:text-white/95">BOOK STRATEGY SESSION</span>
            <ChevronRight className="w-3 h-3 text-amber-400 flex-shrink-0" />
          </a>
        </motion.div>
      </div>
    </ProjectionPanel>
  )
}

export function HudFooter() {
  return (
    <footer id="contact" className="relative px-8 md:px-20 py-14 border-t border-slate-200/80 bg-white/50 backdrop-blur-sm">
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
