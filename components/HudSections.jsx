'use client'
import { motion } from 'framer-motion'
import { ChevronRight, ArrowUpRight, Terminal, Zap, Cloud, Network, Brain, Rocket } from 'lucide-react'

/* Light glass content card */
const HudSection = ({ id, chapter, label, tag, side = 'left', icon: Icon, children }) => (
  <section id={id} className="relative min-h-[100svh] flex items-center pl-6 pr-6 md:pl-40 md:pr-20 py-32">
    <div className={`max-w-2xl ${side === 'right' ? 'md:ml-auto' : ''}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`
          relative rounded-2xl px-8 py-8
          bg-white/82 backdrop-blur-xl
          border border-sky-100
          shadow-lg shadow-sky-100/40
          ${side === 'right' ? 'md:text-right' : ''}
        `}
      >
        {/* corner accents */}
        <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-sky-400/70 rounded-tl-lg" />
        <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-sky-400/70 rounded-tr-lg" />
        <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-sky-400/70 rounded-bl-lg" />
        <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-sky-400/70 rounded-br-lg" />

        {/* chapter label */}
        <motion.div
          initial={{ opacity: 0, x: side === 'right' ? 10 : -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className={`flex items-center gap-3 mb-6 ${ side === 'right' ? 'md:justify-end' : '' }`}
        >
          {Icon && <Icon className="w-4 h-4 text-sky-500" />}
          <span className="h-px w-6 bg-sky-400" />
          <span className="font-mono text-[10px] tracking-[0.4em] text-sky-600">{chapter} / {label}</span>
          <span className="font-mono text-[10px] tracking-[0.3em] text-slate-400">{tag}</span>
        </motion.div>

        {children}
      </motion.div>
    </div>
  </section>
)

const BigHeading = ({ children }) => (
  <motion.h2
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    className="font-display text-[clamp(1.8rem,4.8vw,4.2rem)] font-bold uppercase tracking-tight leading-[1.05] text-slate-900"
  >
    {children}
  </motion.h2>
)

const Para = ({ children, delay = 0.2 }) => (
  <motion.p
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.7, delay }}
    className="mt-5 text-sm md:text-base text-slate-600 leading-relaxed max-w-xl"
  >
    {children}
  </motion.p>
)

function FeatureList({ items, side = 'left' }) {
  return (
    <div className={`mt-8 space-y-1.5 max-w-md ${ side === 'right' ? 'md:ml-auto' : '' }`}>
      {items.map((it, i) => (
        <motion.div
          key={it}
          initial={{ opacity: 0, x: side === 'right' ? 10 : -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.3 + i * 0.07 }}
          className={`flex items-center gap-3 py-2 border-b border-slate-100 group ${
            side === 'right' ? 'flex-row-reverse text-right' : ''
          }`}
        >
          <span className="font-mono text-[10px] text-sky-500 tabular-nums">0{i + 1}</span>
          <ChevronRight className={`w-3 h-3 text-sky-400 group-hover:translate-x-1 transition ${
            side === 'right' ? 'rotate-180' : ''
          }`} />
          <span className="font-mono text-[11px] tracking-[0.22em] text-slate-700 group-hover:text-slate-900">{it}</span>
        </motion.div>
      ))}
    </div>
  )
}

/* ---- NODE 01 · BUILD ---- */
export function BuildSection() {
  return (
    <HudSection id="build" chapter="NODE 01" label="BUILD" tag="DEV.LAB · ACTIVE" side="left" icon={Terminal}>
      <BigHeading>
        <span className="block text-slate-400">First we</span>
        <span className="block gradient-text">Build the foundation.</span>
      </BigHeading>
      <Para>
        Like the foundational layer of any modern architecture, intelligent systems need solid
        digital infrastructure. We design and develop high-performance platforms — websites, portals,
        SaaS applications — that your entire business stack will stand on.
      </Para>
      <FeatureList items={[
        'HIGH-PERFORMANCE WEBSITES',
        'CUSTOMER PORTALS',
        'SAAS PLATFORMS',
        'MOBILE APPLICATIONS',
        'BUSINESS APPLICATIONS',
      ]} />
    </HudSection>
  )
}

/* ---- NODE 02 · AUTOMATE ---- */
export function AutomateSection() {
  return (
    <HudSection id="automate" chapter="NODE 02" label="AUTOMATE" tag="AUTOMATION.CTR · RUNNING" side="right" icon={Zap}>
      <BigHeading>
        <span className="block text-slate-400">Then we</span>
        <span className="block gradient-text">Automate the flows.</span>
      </BigHeading>
      <Para>
        Like automated pipelines running in perfect orchestration, intelligent automation lets work
        flow without friction. Eliminate manual tasks, connect your systems, and let digital workers
        handle the repetitive work — so your team focuses on what matters.
      </Para>
      <FeatureList side="right" items={[
        'AI AGENTS',
        'VOICE AI WORKERS',
        'WORKFLOW AUTOMATION',
        'KNOWLEDGE ASSISTANTS',
        'DIGITAL EMPLOYEES',
      ]} />
    </HudSection>
  )
}

/* ---- NODE 03 · SCALE ---- */
export function ScaleSection() {
  return (
    <HudSection id="scale" chapter="NODE 03" label="SCALE" tag="CLOUD.ROOM · ONLINE" side="left" icon={Cloud}>
      <BigHeading>
        <span className="block text-slate-400">Then we</span>
        <span className="block gradient-text">Scale without limits.</span>
      </BigHeading>
      <Para>
        The bigger you grow, the more resilient your infrastructure must be. We help businesses
        scale capacity, customers, and operations — without proportionally scaling complexity,
        headcount, or overhead.
      </Para>
      <FeatureList items={[
        'CUSTOMER ACQUISITION SYSTEMS',
        'OPERATIONAL INTELLIGENCE',
        'STANDARDISED OPERATIONS',
        'DECISION SUPPORT',
        'ACCELERATED GROWTH',
      ]} />
    </HudSection>
  )
}

/* ---- NODE 04 · SYSTEMS ---- */
const SYSTEMS = [
  { n: '01', t: 'CUSTOMER GROWTH',         d: 'Attract, engage, nurture, convert.' },
  { n: '02', t: 'CUSTOMER EXPERIENCE',      d: 'Faster responses, consistent service.' },
  { n: '03', t: 'BUSINESS OPERATIONS',      d: 'How work gets done across the org.' },
  { n: '04', t: 'WORKFORCE PRODUCTIVITY',   d: 'Empower teams with intelligent tools.' },
  { n: '05', t: 'OPERATIONAL INTELLIGENCE', d: 'Real-time visibility, better decisions.' },
]
export function SystemsSection() {
  return (
    <HudSection id="systems" chapter="NODE 04" label="SYSTEMS" tag="NOC · ALL SYSTEMS GO" side="right" icon={Network}>
      <BigHeading>
        <span className="block text-slate-400">Every business runs on</span>
        <span className="block gradient-text">Five core systems.</span>
      </BigHeading>
      <Para>
        Like a Network Operations Center monitoring live infrastructure, your five business systems
        need to be connected and visible. When they integrate, growth accelerates. When they're
        siloed, friction multiplies.
      </Para>
      <div className="mt-8 grid md:grid-cols-2 gap-2.5 max-w-3xl md:ml-auto">
        {SYSTEMS.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="hud-frame px-4 py-4 group hover:bg-sky-50 transition text-left bg-white/60 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-sky-500 tracking-widest">{s.n} / SYSTEM</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-sky-500 group-hover:rotate-45 transition" />
            </div>
            <h3 className="mt-2.5 font-display text-sm font-semibold tracking-wide text-slate-800">{s.t}</h3>
            <p className="mt-1 text-xs text-slate-500 font-mono tracking-wide">{s.d}</p>
          </motion.div>
        ))}
      </div>
    </HudSection>
  )
}

/* ---- NODE 05 · INTELLIGENCE ---- */
export function IntelligenceSection() {
  return (
    <HudSection id="intelligence" chapter="NODE 05" label="INTELLIGENCE" tag="AI.CTR · PROCESSING" side="left" icon={Brain}>
      <BigHeading>
        <span className="block text-slate-400">You can't improve</span>
        <span className="block gradient-text">What you can't see.</span>
      </BigHeading>
      <Para>
        Intelligent business begins with data visibility. Real-time dashboards, operational analytics,
        and AI-powered insights transform raw data into clarity — enabling confident, data-driven
        decisions at every level of your organisation.
      </Para>
      <FeatureList items={[
        'EXECUTIVE DASHBOARDS',
        'OPERATIONAL ANALYTICS',
        'AI-POWERED INSIGHTS',
        'MULTI-LOCATION VISIBILITY',
        'DECISION SUPPORT',
      ]} />
    </HudSection>
  )
}

/* ---- DESTINATION · FUTURE ---- */
export function FutureSection() {
  return (
    <HudSection id="future" chapter="DESTINATION" label="FUTURE" tag="INNOVATION.HUB · LIVE" side="right" icon={Rocket}>
      <BigHeading>
        <span className="block text-slate-400">The future belongs to</span>
        <span className="block gradient-text">Smarter businesses.</span>
      </BigHeading>
      <Para>
        Every intelligent system converges here — the Innovation Hub. The question isn't whether
        AI, automation, and intelligent systems will reshape your industry. It's whether you'll
        architect the change or scramble to react to it.
      </Para>
      <div className="mt-8 flex flex-wrap gap-3 md:justify-end">
        <a href="#" className="group hud-frame inline-flex items-center gap-3 px-6 py-3 text-slate-800 hover:text-sky-600 transition bg-white/70 backdrop-blur-sm">
          <ChevronRight className="w-3.5 h-3.5 text-sky-500" />
          <span className="font-mono text-[11px] tracking-[0.3em]">GET AI ASSESSMENT</span>
        </a>
        <a href="#" className="group hud-frame inline-flex items-center gap-3 px-6 py-3 text-slate-800 hover:text-sky-600 transition bg-white/70 backdrop-blur-sm">
          <ChevronRight className="w-3.5 h-3.5 text-sky-500" />
          <span className="font-mono text-[11px] tracking-[0.3em]">BOOK STRATEGY SESSION</span>
        </a>
      </div>
    </HudSection>
  )
}

export function HudFooter() {
  return (
    <footer id="contact" className="relative px-8 md:px-20 py-16 border-t border-slate-200 bg-white/60 backdrop-blur-sm">
      <div className="flex flex-wrap justify-between gap-8 items-end">
        <div>
          <div className="font-display font-bold tracking-[0.3em] text-sm text-slate-900">
            IPANGRAM<span className="text-sky-500">.</span>AI
          </div>
          <div className="mt-2 font-mono text-[10px] text-slate-400 tracking-widest">INTELLIGENT BUSINESS SYSTEMS · NEW ZEALAND</div>
        </div>
        <div className="flex gap-8 font-mono text-[10px] text-slate-400 tracking-widest">
          <a href="#" className="hover:text-slate-800">PRIVACY</a>
          <a href="#" className="hover:text-slate-800">TERMS</a>
          <a href="#" className="hover:text-slate-800">COOKIES</a>
        </div>
        <div className="font-mono text-[10px] text-slate-300 tracking-widest">© {new Date().getFullYear()} IPANGRAM</div>
      </div>
    </footer>
  )
}
