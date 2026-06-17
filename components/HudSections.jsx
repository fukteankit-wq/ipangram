'use client'
import { motion } from 'framer-motion'
import { ChevronRight, ArrowUpRight } from 'lucide-react'

const HudSection = ({ id, chapter, label, planet, side = 'left', children }) => (
  <section id={id} className="relative min-h-[100svh] flex items-center pl-8 pr-8 md:pl-40 md:pr-20 py-32">
    <div className={`max-w-2xl ${side === 'right' ? 'md:ml-auto md:text-right' : ''}`}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.7 }}
        className={`flex items-center gap-3 mb-6 ${side === 'right' ? 'md:justify-end' : ''}`}
      >
        <span className="h-px w-8 bg-cyan-400" />
        <span className="font-mono text-[10px] tracking-[0.4em] text-cyan-300">{chapter} / {label}</span>
        <span className="font-mono text-[10px] tracking-[0.3em] text-white/30">{planet}</span>
      </motion.div>
      {children}
    </div>
  </section>
)

const BigHeading = ({ children }) => (
  <motion.h2
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-100px' }}
    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    className="font-display text-[clamp(2rem,5.2vw,4.8rem)] font-bold uppercase tracking-tight leading-[1.05]"
  >
    {children}
  </motion.h2>
)

const Para = ({ children, delay = 0.2 }) => (
  <motion.p
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-100px' }}
    transition={{ duration: 0.7, delay }}
    className="mt-6 text-base md:text-lg text-white/65 leading-relaxed max-w-xl"
  >
    {children}
  </motion.p>
)

function FeatureList({ items, side = 'left' }) {
  return (
    <div className={`mt-10 space-y-2 max-w-md ${side === 'right' ? 'md:ml-auto' : ''}`}>
      {items.map((it, i) => (
        <motion.div
          key={it}
          initial={{ opacity: 0, x: side === 'right' ? 10 : -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.3 + i * 0.07 }}
          className={`flex items-center gap-3 py-2.5 border-b border-white/5 group ${side === 'right' ? 'flex-row-reverse text-right' : ''}`}
        >
          <span className="font-mono text-[10px] text-cyan-400 tabular-nums">0{i + 1}</span>
          <ChevronRight className={`w-3 h-3 text-cyan-400/60 group-hover:translate-x-1 transition ${side === 'right' ? 'rotate-180' : ''}`} />
          <span className="font-mono text-xs tracking-[0.25em] text-white/80 group-hover:text-white">{it}</span>
        </motion.div>
      ))}
    </div>
  )
}

/* ---------- BUILD (Planet 01: Rocky Orange) ---------- */
export function BuildSection() {
  return (
    <HudSection id="build" chapter="PLANET 01" label="BUILD" planet="ORANGE ROCKY · MASS 3.2" side="left">
      <BigHeading>
        <span className="block text-white/40">First we</span>
        <span className="block gradient-text">Build the foundation.</span>
      </BigHeading>
      <Para>
        Like building on rock, intelligent systems require solid infrastructure. We design and develop the
        high-performance digital foundation — websites, portals, applications — your business will stand on.
      </Para>
      <FeatureList items={['HIGH-PERFORMANCE WEBSITES', 'CUSTOMER PORTALS', 'SAAS PLATFORMS', 'MOBILE APPLICATIONS', 'BUSINESS APPLICATIONS']} />
    </HudSection>
  )
}

/* ---------- AUTOMATE (Planet 02: Saturn-ringed) ---------- */
export function AutomateSection() {
  return (
    <HudSection id="automate" chapter="PLANET 02" label="AUTOMATE" planet="RINGED GAS · ATMOSPHERE" side="right">
      <BigHeading>
        <span className="block text-white/40">Then we</span>
        <span className="block gradient-text">Automate the flows.</span>
      </BigHeading>
      <Para>
        Like rings orbiting in perfect motion, automation lets work flow without friction. Eliminate manual
        tasks, connect your systems, and let processes run themselves.
      </Para>
      <FeatureList side="right" items={['AI AGENTS', 'VOICE AI WORKERS', 'WORKFLOW AUTOMATION', 'KNOWLEDGE ASSISTANTS', 'DIGITAL EMPLOYEES']} />
    </HudSection>
  )
}

/* ---------- SCALE (Planet 03: Giant Blue) ---------- */
export function ScaleSection() {
  return (
    <HudSection id="scale" chapter="PLANET 03" label="SCALE" planet="GAS GIANT · MASS 5.2" side="left">
      <BigHeading>
        <span className="block text-white/40">Then we</span>
        <span className="block gradient-text">Scale without limits.</span>
      </BigHeading>
      <Para>
        The bigger you grow, the smarter your systems must be. We help businesses scale capacity, customers,
        and operations — without scaling complexity, headcount, or overhead.
      </Para>
      <FeatureList items={['CUSTOMER ACQUISITION SYSTEMS', 'OPERATIONAL INTELLIGENCE', 'STANDARDISED OPERATIONS', 'DECISION SUPPORT', 'ACCELERATED GROWTH']} />
    </HudSection>
  )
}

/* ---------- SYSTEMS (Planet 04: Moons) ---------- */
const SYSTEMS = [
  { n: '01', t: 'CUSTOMER GROWTH', d: 'Attract, engage, nurture, convert.' },
  { n: '02', t: 'CUSTOMER EXPERIENCE', d: 'Faster responses, consistent service.' },
  { n: '03', t: 'BUSINESS OPERATIONS', d: 'How work gets done across the org.' },
  { n: '04', t: 'WORKFORCE PRODUCTIVITY', d: 'Empower teams with intelligent tools.' },
  { n: '05', t: 'OPERATIONAL INTELLIGENCE', d: 'Real-time visibility, better decisions.' },
]
export function SystemsSection() {
  return (
    <HudSection id="systems" chapter="PLANET 04" label="SYSTEMS" planet="TEAL ORBITAL · 4 MOONS" side="right">
      <BigHeading>
        <span className="block text-white/40">Every business runs on</span>
        <span className="block gradient-text">Five orbital systems.</span>
      </BigHeading>
      <Para>
        Like moons in stable orbit, the five business systems work together. When they connect, growth
        accelerates. When they don’t, friction multiplies.
      </Para>
      <div className="mt-10 grid md:grid-cols-2 gap-3 max-w-3xl md:ml-auto">
        {SYSTEMS.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="hud-frame px-5 py-5 group hover:bg-cyan-500/5 transition text-left"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-cyan-400 tracking-widest">{s.n} / SYSTEM</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-white/30 group-hover:text-cyan-300 group-hover:rotate-45 transition" />
            </div>
            <h3 className="mt-3 font-display text-base font-semibold tracking-wide">{s.t}</h3>
            <p className="mt-1 text-xs text-white/50 font-mono tracking-wide">{s.d}</p>
          </motion.div>
        ))}
      </div>
    </HudSection>
  )
}

/* ---------- INTELLIGENCE (Planet 05: Glowing Data) ---------- */
export function IntelligenceSection() {
  return (
    <HudSection id="intelligence" chapter="PLANET 05" label="INTELLIGENCE" planet="LUMINOUS DATA · GRID SHELL" side="left">
      <BigHeading>
        <span className="block text-white/40">You can’t improve</span>
        <span className="block gradient-text">What you can’t see.</span>
      </BigHeading>
      <Para>
        Intelligent business begins with visibility. Real-time dashboards, operational analytics, and
        AI-powered insights turn raw data into clarity and confident decisions.
      </Para>
      <FeatureList items={['EXECUTIVE DASHBOARDS', 'OPERATIONAL ANALYTICS', 'AI-POWERED INSIGHTS', 'MULTI-LOCATION VISIBILITY', 'DECISION SUPPORT']} />
    </HudSection>
  )
}

/* ---------- FUTURE (Star: Final destination) ---------- */
export function FutureSection() {
  return (
    <HudSection id="future" chapter="DESTINATION" label="FUTURE" planet="STAR · LUMINOSITY MAX" side="right">
      <BigHeading>
        <span className="block text-white/40">The future belongs to</span>
        <span className="block gradient-text">Smarter businesses.</span>
      </BigHeading>
      <Para>
        Every intelligent system orbits one star: the future. The question isn’t whether AI, automation, and
        intelligent systems will impact your industry. It’s whether you’ll lead the change or react to it.
      </Para>
      <div className="mt-10 flex flex-wrap gap-4 md:justify-end">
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
