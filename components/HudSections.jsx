'use client'
import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { ChevronRight, ArrowUpRight, Terminal, Zap, Cloud, Network, Brain, Rocket } from 'lucide-react'

/* ================================================================
   PROJECTION CARD — feels like it's being transmitted from the screen
   ================================================================ */
function ProjectionCard({ id, chapter, label, tag, side = 'left', icon: Icon, color = '#0ea5e9', children }) {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-90px' })

  // Card projects from the direction of the IT zone
  const xFrom = side === 'left' ? -55 : 55

  return (
    <section id={id} className={`relative min-h-[100svh] flex items-center pl-5 pr-5 md:pl-36 md:pr-16 py-28`}>
      <div ref={ref} className={`max-w-2xl w-full ${side === 'right' ? 'md:ml-auto' : ''}`}>

        {/* Activation beam — horizontal line that shoots in from zone direction */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={inView ? { scaleX: 1, opacity: [0, 1, 0] } : {}}
          transition={{ duration: 0.55, ease: 'easeOut', times: [0, 0.5, 1] }}
          style={{ originX: side === 'left' ? 1 : 0 }}
          className={`h-[2px] mb-3 rounded-full bg-gradient-to-r ${
            side === 'left'
              ? 'from-transparent via-sky-400 to-sky-400'
              : 'from-sky-400 via-sky-400 to-transparent'
          }`}
        />

        {/* Main card — slides in + blur clears, like a projection focusing */}
        <motion.div
          initial={{ x: xFrom, opacity: 0, filter: 'blur(14px) brightness(1.8)', scale: 0.94 }}
          animate={inView ? { x: 0, opacity: 1, filter: 'blur(0px) brightness(1)', scale: 1 } : {}}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
          className={`relative overflow-hidden rounded-2xl
            bg-white/88 backdrop-blur-2xl
            border border-sky-100/80
            shadow-[0_8px_40px_rgba(14,165,233,0.12),0_0_0_1px_rgba(255,255,255,0.5)]
            ${side === 'right' ? 'md:text-right' : ''}
          `}
        >
          {/* Top progress bar — fills on entry (projection loading indicator) */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : {}}
            transition={{ duration: 1.0, ease: 'easeOut', delay: 0.1 }}
            className="absolute top-0 inset-x-0 h-[3px] rounded-t-2xl"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${color} 40%, ${color} 100%)`,
              originX: side === 'left' ? 0 : 1,
              transformOrigin: side === 'left' ? 'left' : 'right',
            }}
          />

          {/* Scan line that sweeps across once — like a projector focusing */}
          <motion.div
            initial={{ left: side === 'left' ? '-60%' : '160%', opacity: 0.8 }}
            animate={inView ? { left: side === 'left' ? '160%' : '-60%', opacity: 0 } : {}}
            transition={{ duration: 0.95, ease: 'linear', delay: 0.25 }}
            className="absolute top-0 bottom-0 w-28 pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(14,165,233,0.18) 50%, transparent 100%)',
              zIndex: 10,
            }}
          />

          {/* Main content area */}
          <div className="px-8 py-7">
            {/* Chapter label row */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.45 }}
              className={`flex items-center gap-3 mb-5 ${side === 'right' ? 'md:justify-end' : ''}`}
            >
              {Icon && <Icon className="w-4 h-4 flex-shrink-0" style={{ color }} />}
              <span className="h-px w-6 flex-shrink-0" style={{ background: color }} />
              <span className="font-mono text-[10px] tracking-[0.42em] font-semibold" style={{ color }}>
                {chapter} / {label}
              </span>
              <span className="font-mono text-[9px] tracking-[0.28em] text-slate-400 hidden sm:block">{tag}</span>
            </motion.div>

            {/* Children (heading + body) */}
            {children}
          </div>

          {/* Bottom status bar — appears last, "connection confirmed" */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4, delay: 1.05 }}
            className={`px-8 py-3 border-t border-slate-100 flex items-center gap-4 ${side === 'right' ? 'justify-end flex-row-reverse' : ''}`}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </span>
            <span className="font-mono text-[9px] tracking-[0.35em] text-green-600 uppercase">Zone Connected</span>
            <span className="font-mono text-[9px] tracking-[0.28em] text-slate-300 ml-auto">{chapter}</span>
          </motion.div>

          {/* Corner accent brackets */}
          <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 rounded-tl-2xl" style={{ borderColor: color + '99' }} />
          <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 rounded-tr-2xl" style={{ borderColor: color + '99' }} />
          <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 rounded-bl-2xl" style={{ borderColor: color + '99' }} />
          <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 rounded-br-2xl" style={{ borderColor: color + '99' }} />
        </motion.div>
      </div>
    </section>
  )
}

/* Heading with staggered word reveal */
function ZoneHeading({ children, inView, delay = 0.5 }) {
  return (
    <motion.h2
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      className="font-display text-[clamp(1.9rem,4.5vw,4rem)] font-bold uppercase tracking-tight leading-[1.06] text-slate-900"
    >
      {children}
    </motion.h2>
  )
}

/* Body paragraph with fade reveal */
function ZonePara({ children, inView, delay = 0.65 }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay }}
      className="mt-5 text-[0.925rem] leading-relaxed text-slate-600 max-w-xl"
    >
      {children}
    </motion.p>
  )
}

/* Feature list with stagger */
function ZoneFeatures({ items, side = 'left', inView, color = '#0ea5e9' }) {
  return (
    <div className={`mt-7 space-y-1 max-w-md ${side === 'right' ? 'md:ml-auto' : ''}`}>
      {items.map((item, i) => (
        <motion.div
          key={item}
          initial={{ opacity: 0, x: side === 'right' ? 12 : -12 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.38, delay: 0.7 + i * 0.065 }}
          className={`flex items-center gap-3 py-[9px] border-b border-slate-100/80 group cursor-default ${
            side === 'right' ? 'flex-row-reverse text-right' : ''
          }`}
        >
          <span className="font-mono text-[10px] tabular-nums font-semibold flex-shrink-0" style={{ color }}>
            {String(i + 1).padStart(2, '0')}
          </span>
          <ChevronRight
            className={`w-3 h-3 flex-shrink-0 transition-transform group-hover:translate-x-1 ${side === 'right' ? 'rotate-180' : ''}`}
            style={{ color: color + '99' }}
          />
          <span className="font-mono text-[11px] tracking-[0.22em] text-slate-700 group-hover:text-slate-900 transition-colors">
            {item}
          </span>
        </motion.div>
      ))}
    </div>
  )
}

/* Inline ref wrapper so children get inView */
function ZoneSection({ id, chapter, label, tag, side, icon, color, children }) {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-90px' })

  return (
    <ProjectionCard id={id} chapter={chapter} label={label} tag={tag} side={side} icon={icon} color={color}>
      <div ref={ref}>
        {typeof children === 'function' ? children(inView) : children}
      </div>
    </ProjectionCard>
  )
}

/* ================================================================
   SECTIONS
   ================================================================ */

export function BuildSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-90px' })
  return (
    <ProjectionCard id="build" chapter="NODE 01" label="BUILD" tag="DEV.LAB · RACK-3.2" side="left" icon={Terminal} color="#3b82f6">
      <div ref={ref}>
        <ZoneHeading inView={inView} delay={0.5}>
          <span className="block text-slate-400">First we</span>
          <span className="block gradient-text">Build the foundation.</span>
        </ZoneHeading>
        <ZonePara inView={inView} delay={0.65}>
          Like the foundational layer of any modern architecture, intelligent systems need solid
          digital infrastructure. We design and develop high-performance platforms — websites,
          portals, SaaS applications — your entire business stack will stand on.
        </ZonePara>
        <ZoneFeatures inView={inView} color="#3b82f6" items={[
          'HIGH-PERFORMANCE WEBSITES',
          'CUSTOMER PORTALS',
          'SAAS PLATFORMS',
          'MOBILE APPLICATIONS',
          'BUSINESS APPLICATIONS',
        ]} />
      </div>
    </ProjectionCard>
  )
}

export function AutomateSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-90px' })
  return (
    <ProjectionCard id="automate" chapter="NODE 02" label="AUTOMATE" tag="AUTOMATION.CTR · HUB ACTIVE" side="right" icon={Zap} color="#f59e0b">
      <div ref={ref}>
        <ZoneHeading inView={inView} delay={0.5}>
          <span className="block text-slate-400">Then we</span>
          <span className="block gradient-text">Automate the flows.</span>
        </ZoneHeading>
        <ZonePara inView={inView} delay={0.65}>
          Like automated pipelines running in perfect orchestration, intelligent automation lets
          work flow without friction. Eliminate manual tasks, connect your systems, and let
          digital workers handle the repetitive — so your team focuses on what matters.
        </ZonePara>
        <ZoneFeatures inView={inView} side="right" color="#f59e0b" items={[
          'AI AGENTS',
          'VOICE AI WORKERS',
          'WORKFLOW AUTOMATION',
          'KNOWLEDGE ASSISTANTS',
          'DIGITAL EMPLOYEES',
        ]} />
      </div>
    </ProjectionCard>
  )
}

export function ScaleSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-90px' })
  return (
    <ProjectionCard id="scale" chapter="NODE 03" label="SCALE" tag="CLOUD.ROOM · NODES 5.2K" side="left" icon={Cloud} color="#60a5fa">
      <div ref={ref}>
        <ZoneHeading inView={inView} delay={0.5}>
          <span className="block text-slate-400">Then we</span>
          <span className="block gradient-text">Scale without limits.</span>
        </ZoneHeading>
        <ZonePara inView={inView} delay={0.65}>
          The bigger you grow, the more resilient your cloud infrastructure must be. We help
          businesses scale capacity, customers, and operations — without proportionally scaling
          complexity, headcount, or overhead.
        </ZonePara>
        <ZoneFeatures inView={inView} color="#60a5fa" items={[
          'CUSTOMER ACQUISITION SYSTEMS',
          'OPERATIONAL INTELLIGENCE',
          'STANDARDISED OPERATIONS',
          'DECISION SUPPORT',
          'ACCELERATED GROWTH',
        ]} />
      </div>
    </ProjectionCard>
  )
}

const SYSTEMS = [
  { n: '01', t: 'CUSTOMER GROWTH',         d: 'Attract, engage, nurture, convert.' },
  { n: '02', t: 'CUSTOMER EXPERIENCE',      d: 'Faster responses, consistent service.' },
  { n: '03', t: 'BUSINESS OPERATIONS',      d: 'How work gets done across the org.' },
  { n: '04', t: 'WORKFORCE PRODUCTIVITY',   d: 'Empower teams with intelligent tools.' },
  { n: '05', t: 'OPERATIONAL INTELLIGENCE', d: 'Real-time visibility, better decisions.' },
]
export function SystemsSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-90px' })
  return (
    <ProjectionCard id="systems" chapter="NODE 04" label="SYSTEMS" tag="NOC · ALL SYSTEMS GO" side="right" icon={Network} color="#14b8a6">
      <div ref={ref}>
        <ZoneHeading inView={inView} delay={0.5}>
          <span className="block text-slate-400">Every business runs on</span>
          <span className="block gradient-text">Five core systems.</span>
        </ZoneHeading>
        <ZonePara inView={inView} delay={0.65}>
          Like a Network Operations Center monitoring live infrastructure, your five business
          systems need to be connected and visible. When they integrate, growth accelerates.
        </ZonePara>
        <div className="mt-7 grid md:grid-cols-2 gap-2.5 max-w-3xl md:ml-auto">
          {SYSTEMS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 18 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45, delay: 0.7 + i * 0.08 }}
              className="group hud-frame px-4 py-4 bg-white/60 backdrop-blur-sm hover:bg-teal-50/60 transition-colors text-left cursor-default"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-teal-600 tracking-widest">{s.n} / SYSTEM</span>
                <ArrowUpRight className="w-3 h-3 text-slate-300 group-hover:text-teal-500 group-hover:rotate-45 transition-transform" />
              </div>
              <h3 className="mt-2 font-display text-sm font-semibold text-slate-800 tracking-wide">{s.t}</h3>
              <p className="mt-0.5 text-[11px] text-slate-500 font-mono tracking-wide">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </ProjectionCard>
  )
}

export function IntelligenceSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-90px' })
  return (
    <ProjectionCard id="intelligence" chapter="NODE 05" label="INTELLIGENCE" tag="AI.CTR · PROCESSING" side="left" icon={Brain} color="#22d3ee">
      <div ref={ref}>
        <ZoneHeading inView={inView} delay={0.5}>
          <span className="block text-slate-400">You can't improve</span>
          <span className="block gradient-text">What you can't see.</span>
        </ZoneHeading>
        <ZonePara inView={inView} delay={0.65}>
          Intelligent business begins with data visibility. Real-time dashboards, operational
          analytics, and AI-powered insights transform raw data into clarity — enabling confident,
          data-driven decisions at every level of your organisation.
        </ZonePara>
        <ZoneFeatures inView={inView} color="#22d3ee" items={[
          'EXECUTIVE DASHBOARDS',
          'OPERATIONAL ANALYTICS',
          'AI-POWERED INSIGHTS',
          'MULTI-LOCATION VISIBILITY',
          'DECISION SUPPORT',
        ]} />
      </div>
    </ProjectionCard>
  )
}

export function FutureSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-90px' })
  return (
    <ProjectionCard id="future" chapter="DESTINATION" label="FUTURE" tag="INNOVATION.HUB · LIVE" side="right" icon={Rocket} color="#fbbf24">
      <div ref={ref}>
        <ZoneHeading inView={inView} delay={0.5}>
          <span className="block text-slate-400">The future belongs to</span>
          <span className="block gradient-text">Smarter businesses.</span>
        </ZoneHeading>
        <ZonePara inView={inView} delay={0.65}>
          Every intelligent system converges here — the Innovation Hub. The question isn't whether
          AI, automation, and intelligent systems will reshape your industry. It's whether you'll
          architect the change or scramble to react to it.
        </ZonePara>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 1.0 }}
          className="mt-8 flex flex-wrap gap-3 md:justify-end"
        >
          <a href="#" className="group hud-frame inline-flex items-center gap-3 px-6 py-3 text-slate-800 hover:text-amber-600 transition bg-white/70 backdrop-blur-sm">
            <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
            <span className="font-mono text-[11px] tracking-[0.3em]">GET AI ASSESSMENT</span>
          </a>
          <a href="#" className="group hud-frame inline-flex items-center gap-3 px-6 py-3 text-slate-800 hover:text-amber-600 transition bg-white/70 backdrop-blur-sm">
            <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
            <span className="font-mono text-[11px] tracking-[0.3em]">BOOK STRATEGY SESSION</span>
          </a>
        </motion.div>
      </div>
    </ProjectionCard>
  )
}

export function HudFooter() {
  return (
    <footer id="contact" className="relative px-8 md:px-20 py-16 border-t border-slate-200/80 bg-white/55 backdrop-blur-sm">
      <div className="flex flex-wrap justify-between gap-8 items-end">
        <div>
          <div className="font-display font-bold tracking-[0.3em] text-sm text-slate-900">
            IPANGRAM<span className="text-sky-500">.</span>AI
          </div>
          <div className="mt-2 font-mono text-[10px] text-slate-400 tracking-widest">INTELLIGENT BUSINESS SYSTEMS · NEW ZEALAND</div>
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
