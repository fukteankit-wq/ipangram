'use client'
import { motion } from 'framer-motion'
import { ChevronRight, ArrowUpRight, Terminal, Zap, Cloud, Network, Brain, Rocket } from 'lucide-react'

/* -------------------------------------------------------
   GLASS SECTION WRAPPER — much more readable over 3D
   ------------------------------------------------------- */
const HudSection = ({ id, chapter, label, tag, side = 'left', icon: Icon, children }) => (
  <section id={id} className="relative min-h-[100svh] flex items-center pl-6 pr-6 md:pl-40 md:pr-20 py-32">
    <div className={`max-w-2xl ${side === 'right' ? 'md:ml-auto' : ''}`}>
      {/* glass content card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`
          relative rounded-2xl px-8 py-8
          bg-[rgba(2,7,21,0.72)] backdrop-blur-xl
          border border-white/8
          ${side === 'right' ? 'md:text-right' : ''}
        `}
      >
        {/* top corner accents */}
        <span className="absolute top-0 left-0 w-4 h-4 border-t border-l border-cyan-400/60" />
        <span className="absolute top-0 right-0 w-4 h-4 border-t border-r border-cyan-400/60" />
        <span className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-cyan-400/60" />
        <span className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-cyan-400/60" />

        {/* chapter / label row */}
        <motion.div
          initial={{ opacity: 0, x: side === 'right' ? 10 : -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className={`flex items-center gap-3 mb-6 ${side === 'right' ? 'md:justify-end' : ''}`}
        >
          {Icon && <Icon className="w-4 h-4 text-cyan-400" />}
          <span className="h-px w-6 bg-cyan-400" />
          <span className="font-mono text-[10px] tracking-[0.4em] text-cyan-300">{chapter} / {label}</span>
          <span className="font-mono text-[10px] tracking-[0.3em] text-white/30">{tag}</span>
        </motion.div>

        {children}
      </motion.div>
    </div>
  </section>
)

const BigHeading = ({ children, side = 'left' }) => (
  <motion.h2
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    className="font-display text-[clamp(1.8rem,4.8vw,4.2rem)] font-bold uppercase tracking-tight leading-[1.05]"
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
    className="mt-5 text-sm md:text-base text-white/70 leading-relaxed max-w-xl"
  >
    {children}
  </motion.p>
)

function FeatureList({ items, side = 'left' }) {
  return (
    <div className={`mt-8 space-y-1.5 max-w-md ${side === 'right' ? 'md:ml-auto' : ''}`}>
      {items.map((it, i) => (
        <motion.div
          key={it}
          initial={{ opacity: 0, x: side === 'right' ? 10 : -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.3 + i * 0.07 }}
          className={`flex items-center gap-3 py-2 border-b border-white/6 group ${
            side === 'right' ? 'flex-row-reverse text-right' : ''
          }`}
        >
          <span className="font-mono text-[10px] text-cyan-400 tabular-nums">0{i + 1}</span>
          <ChevronRight className={`w-3 h-3 text-cyan-400/60 group-hover:translate-x-1 transition ${
            side === 'right' ? 'rotate-180' : ''
          }`} />
          <span className="font-mono text-[11px] tracking-[0.22em] text-white/80 group-hover:text-white">{it}</span>
        </motion.div>
      ))}
    </div>
  )
}

/* -------------------------------------------------------
   SECTIONS
   ------------------------------------------------------- */

/* ---- NODE 01 · BUILD  (Server Farm) ---- */
export function BuildSection() {
  return (
    <HudSection id="build" chapter="NODE 01" label="BUILD" tag="SERVER.FARM · RACK-3.2" side="left" icon={Terminal}>
      <BigHeading>
        <span className="block text-white/40">First we</span>
        <span className="block gradient-text">Build the foundation.</span>
      </BigHeading>
      <Para>
        Like the foundational layer of any modern architecture, intelligent systems need solid
        infrastructure. We design and develop high-performance digital platforms — websites, portals,
        applications — that your entire tech stack will stand on.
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

/* ---- NODE 02 · AUTOMATE  (Automation Hub) ---- */
export function AutomateSection() {
  return (
    <HudSection id="automate" chapter="NODE 02" label="AUTOMATE" tag="WORKFLOW.ENGINE · HUB ACTIVE" side="right" icon={Zap}>
      <BigHeading side="right">
        <span className="block text-white/40">Then we</span>
        <span className="block gradient-text">Automate the flows.</span>
      </BigHeading>
      <Para>
        Like automated CI/CD pipelines and orchestration engines running in perfect rhythm, intelligent
        automation lets work flow without friction. Eliminate manual tasks, connect your systems, and
        let your digital workers handle the rest.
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

/* ---- NODE 03 · SCALE  (Cloud Cluster) ---- */
export function ScaleSection() {
  return (
    <HudSection id="scale" chapter="NODE 03" label="SCALE" tag="CLOUD.CLUSTER · NODES 5.2K" side="left" icon={Cloud}>
      <BigHeading>
        <span className="block text-white/40">Then we</span>
        <span className="block gradient-text">Scale without limits.</span>
      </BigHeading>
      <Para>
        The bigger you grow, the more resilient your cloud infrastructure must be. We help businesses
        scale capacity, customers, and operations — without scaling complexity, headcount, or overhead.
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

/* ---- NODE 04 · SYSTEMS  (Network Matrix) ---- */
const SYSTEMS = [
  { n: '01', t: 'CUSTOMER GROWTH',         d: 'Attract, engage, nurture, convert.' },
  { n: '02', t: 'CUSTOMER EXPERIENCE',      d: 'Faster responses, consistent service.' },
  { n: '03', t: 'BUSINESS OPERATIONS',      d: 'How work gets done across the org.' },
  { n: '04', t: 'WORKFORCE PRODUCTIVITY',   d: 'Empower teams with intelligent tools.' },
  { n: '05', t: 'OPERATIONAL INTELLIGENCE', d: 'Real-time visibility, better decisions.' },
]
export function SystemsSection() {
  return (
    <HudSection id="systems" chapter="NODE 04" label="SYSTEMS" tag="NETWORK.MESH · 4 DOMAINS" side="right" icon={Network}>
      <BigHeading side="right">
        <span className="block text-white/40">Every business runs on</span>
        <span className="block gradient-text">Five core systems.</span>
      </BigHeading>
      <Para>
        Like microservices in a distributed architecture, five interconnected business systems work
        together. When they're properly integrated, growth accelerates. When they're siloed, friction
        multiplies.
      </Para>
      <div className="mt-8 grid md:grid-cols-2 gap-2.5 max-w-3xl md:ml-auto">
        {SYSTEMS.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="hud-frame px-4 py-4 group hover:bg-cyan-500/5 transition text-left"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-cyan-400 tracking-widest">{s.n} / SYSTEM</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-white/30 group-hover:text-cyan-300 group-hover:rotate-45 transition" />
            </div>
            <h3 className="mt-2.5 font-display text-sm font-semibold tracking-wide">{s.t}</h3>
            <p className="mt-1 text-xs text-white/50 font-mono tracking-wide">{s.d}</p>
          </motion.div>
        ))}
      </div>
    </HudSection>
  )
}

/* ---- NODE 05 · INTELLIGENCE  (Neural Core) ---- */
export function IntelligenceSection() {
  return (
    <HudSection id="intelligence" chapter="NODE 05" label="INTELLIGENCE" tag="NEURAL.CORE · GRID SHELL" side="left" icon={Brain}>
      <BigHeading>
        <span className="block text-white/40">You can't improve</span>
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

/* ---- DESTINATION · FUTURE  (Tech Nexus) ---- */
export function FutureSection() {
  return (
    <HudSection id="future" chapter="DESTINATION" label="FUTURE" tag="TECH.NEXUS · LUMINOSITY MAX" side="right" icon={Rocket}>
      <BigHeading side="right">
        <span className="block text-white/40">The future belongs to</span>
        <span className="block gradient-text">Smarter businesses.</span>
      </BigHeading>
      <Para>
        Every intelligent system converges on one nexus: competitive advantage. The question isn't
        whether AI, automation, and intelligent systems will reshape your industry. It's whether you'll
        architect the change — or scramble to react to it.
      </Para>
      <div className="mt-8 flex flex-wrap gap-3 md:justify-end">
        <a href="#" data-cursor="hover" className="group hud-frame inline-flex items-center gap-3 px-6 py-3 text-white hover:text-cyan-300 transition">
          <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-mono text-[11px] tracking-[0.3em]">GET AI ASSESSMENT</span>
        </a>
        <a href="#" data-cursor="hover" className="group hud-frame inline-flex items-center gap-3 px-6 py-3 text-white hover:text-cyan-300 transition">
          <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-mono text-[11px] tracking-[0.3em]">BOOK STRATEGY SESSION</span>
        </a>
      </div>
    </HudSection>
  )
}

export function HudFooter() {
  return (
    <footer id="contact" className="relative px-8 md:px-20 py-16 border-t border-white/5">
      <div className="flex flex-wrap justify-between gap-8 items-end">
        <div>
          <div className="font-display font-bold tracking-[0.3em] text-sm">IPANGRAM<span className="text-cyan-400">.</span>AI</div>
          <div className="mt-2 font-mono text-[10px] text-white/40 tracking-widest">INTELLIGENT BUSINESS SYSTEMS · NEW ZEALAND</div>
        </div>
        <div className="flex gap-8 font-mono text-[10px] text-white/40 tracking-widest">
          <a href="#" className="hover:text-white">PRIVACY</a>
          <a href="#" className="hover:text-white">TERMS</a>
          <a href="#" className="hover:text-white">COOKIES</a>
        </div>
        <div className="font-mono text-[10px] text-white/30 tracking-widest">© {new Date().getFullYear()} IPANGRAM</div>
      </div>
    </footer>
  )
}
