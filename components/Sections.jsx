'use client'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { ArrowRight, Users, Headphones, Workflow, BrainCircuit, BarChart3, Layers, Bot, Phone, Globe, Database, Cpu, LineChart, ArrowUpRight } from 'lucide-react'

const Section = ({ id, children, className = '' }) => (
  <section id={id} className={`relative py-32 px-6 ${className}`}>
    <div className="mx-auto max-w-7xl">{children}</div>
  </section>
)

const Eyebrow = ({ children }) => (
  <div className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs text-white/60 mb-6">
    <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
    {children}
  </div>
)

const Reveal = ({ children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-100px' }}
    transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
  >
    {children}
  </motion.div>
)

export function NarrativeSection() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '-30%'])
  return (
    <Section id="narrative">
      <div ref={ref} className="grid md:grid-cols-12 gap-12 items-start">
        <div className="md:col-span-5 md:sticky md:top-32">
          <Reveal>
            <Eyebrow>The Shift</Eyebrow>
            <h2 className="font-display text-4xl md:text-6xl font-bold leading-[1.05] tracking-tight">
              The way businesses<br/><span className="gradient-text-purple">scale has changed.</span>
            </h2>
          </Reveal>
        </div>
        <motion.div style={{ y }} className="md:col-span-7 space-y-6 text-lg text-white/70 leading-relaxed">
          <Reveal delay={0.1}><p>For decades, growth followed a predictable formula: <span className="text-white">More Customers → More Employees → More Overhead.</span></p></Reveal>
          <Reveal delay={0.2}><p>But today, businesses face rising labour costs, growing customer expectations, operational complexity, and increasing competition.</p></Reveal>
          <Reveal delay={0.3}><p className="text-2xl md:text-3xl font-display gradient-text leading-snug">Adding more people is no longer the most effective path to growth.</p></Reveal>
          <Reveal delay={0.4}><p>The businesses leading their industries are building smarter systems instead — combining people, AI, automation, and software to achieve more with less friction.</p></Reveal>
        </motion.div>
      </div>
    </Section>
  )
}

export function ProblemSection() {
  return (
    <Section id="problem">
      <div className="max-w-5xl mx-auto text-center">
        <Reveal>
          <Eyebrow>The Core Insight</Eyebrow>
          <h2 className="font-display text-5xl md:text-7xl font-bold leading-[0.98] tracking-tight">
            Most businesses don&apos;t have a <span className="text-white/30">technology problem.</span>
          </h2>
          <h2 className="font-display text-5xl md:text-7xl font-bold leading-[0.98] tracking-tight mt-4">
            They have a <span className="gradient-text">systems problem.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-10 text-lg text-white/60 max-w-2xl mx-auto">
            Information lives in different places. Processes rely on manual effort. Teams spend time switching between systems rather than creating value.
          </p>
        </Reveal>
      </div>
    </Section>
  )
}

const systems = [
  { icon: Users, title: 'Customer Growth', desc: 'How you attract, engage, nurture, and convert customers. Without a reliable growth system, opportunities are lost.', color: 'from-indigo-500 to-purple-500' },
  { icon: Headphones, title: 'Customer Experience', desc: 'How customers interact with your business. Great experiences create loyalty. Poor experiences create churn.', color: 'from-pink-500 to-rose-500' },
  { icon: Workflow, title: 'Business Operations', desc: 'How work gets done across your organisation. Efficient systems reduce delays and increase profitability.', color: 'from-cyan-500 to-blue-500' },
  { icon: BrainCircuit, title: 'Workforce Productivity', desc: 'How employees access information, complete tasks, and collaborate. Right systems help teams achieve more.', color: 'from-amber-500 to-orange-500' },
  { icon: BarChart3, title: 'Operational Intelligence', desc: 'How leaders monitor performance and make decisions. Better visibility leads to better outcomes.', color: 'from-emerald-500 to-teal-500' },
]

export function FiveSystems() {
  return (
    <Section id="systems">
      <div className="text-center mb-20">
        <Reveal>
          <Eyebrow>The Five Systems</Eyebrow>
          <h2 className="font-display text-4xl md:text-6xl font-bold leading-tight tracking-tight">
            Every business depends on<br/><span className="gradient-text-purple">five critical systems.</span>
          </h2>
        </Reveal>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {systems.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.08}>
            <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300 }} className="group relative h-full rounded-2xl glass p-8 overflow-hidden">
              <div className={`absolute -top-20 -right-20 h-40 w-40 rounded-full bg-gradient-to-br ${s.color} opacity-20 blur-3xl group-hover:opacity-40 transition`} />
              <div className={`relative inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${s.color}`}>
                <s.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="relative font-display text-2xl font-semibold mt-6">{s.title}</h3>
              <p className="relative mt-3 text-sm text-white/60 leading-relaxed">{s.desc}</p>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

const challenges = [
  { t: 'Generate More Leads', d: 'Create intelligent customer acquisition systems that attract, qualify, and convert more opportunities.' },
  { t: 'Improve Customer Experience', d: 'Deliver faster responses, personalised engagement, and consistent support.' },
  { t: 'Reduce Manual Work', d: 'Automate repetitive tasks and eliminate operational bottlenecks.' },
  { t: 'Improve Team Productivity', d: 'Empower employees with knowledge, automation, and AI assistance.' },
  { t: 'Gain Operational Visibility', d: 'Transform fragmented information into actionable insights.' },
  { t: 'Scale Without Growing Complexity', d: 'Build systems that support sustainable growth without increasing operational burden.' },
]

export function ChallengesSection() {
  return (
    <Section id="challenges">
      <div className="grid md:grid-cols-12 gap-16 items-start">
        <div className="md:col-span-4 md:sticky md:top-32">
          <Reveal>
            <Eyebrow>What We Solve</Eyebrow>
            <h2 className="font-display text-4xl md:text-5xl font-bold leading-tight tracking-tight">The challenges we <span className="gradient-text">help solve.</span></h2>
          </Reveal>
        </div>
        <div className="md:col-span-8 space-y-4">
          {challenges.map((c, i) => (
            <Reveal key={c.t} delay={i * 0.05}>
              <a href="#" className="group relative block rounded-2xl glass p-7 hover:bg-white/[0.05] transition">
                <div className="flex items-start justify-between gap-6">
                  <div className="flex items-start gap-5">
                    <span className="font-display text-xs text-white/30 mt-1.5 tabular-nums">0{i+1}</span>
                    <div>
                      <h3 className="font-display text-2xl font-semibold group-hover:gradient-text transition">{c.t}</h3>
                      <p className="mt-2 text-sm text-white/60 max-w-xl leading-relaxed">{c.d}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-white/40 group-hover:text-white group-hover:rotate-45 transition flex-shrink-0" />
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  )
}

const framework = [
  { tag: 'BUILD', title: 'Create the digital foundation for growth.', items: ['High-Performance Websites', 'Customer Portals', 'SaaS Platforms', 'Mobile Applications', 'Business Applications', 'Digital Experiences'], color: 'from-indigo-500 to-purple-500' },
  { tag: 'AUTOMATE', title: 'Reduce manual work and increase efficiency.', items: ['AI Agents', 'Voice AI Assistants', 'Workflow Automation', 'Knowledge Assistants', 'Digital Employees', 'Process Automation'], color: 'from-pink-500 to-rose-500' },
  { tag: 'SCALE', title: 'Turn technology into competitive advantage.', items: ['Improve Customer Acquisition', 'Increase Productivity', 'Standardise Operations', 'Operational Intelligence', 'Improve Decision Making', 'Accelerate Growth'], color: 'from-cyan-400 to-emerald-400' },
]

export function FrameworkSection() {
  return (
    <Section id="framework">
      <div className="text-center mb-20">
        <Reveal>
          <Eyebrow>Our Framework</Eyebrow>
          <h2 className="font-display text-5xl md:text-7xl font-bold leading-tight tracking-tight">
            <span className="gradient-text">Build. Automate. Scale.</span>
          </h2>
          <p className="mt-6 text-lg text-white/60 max-w-2xl mx-auto">Our framework for creating intelligent businesses.</p>
        </Reveal>
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {framework.map((f, i) => (
          <Reveal key={f.tag} delay={i * 0.12}>
            <div className="group relative rounded-3xl glass p-8 h-full overflow-hidden">
              <div className={`absolute inset-0 bg-gradient-to-br ${f.color} opacity-0 group-hover:opacity-[0.08] transition duration-500`} />
              <div className={`text-xs font-display tracking-[0.3em] bg-gradient-to-r ${f.color} bg-clip-text text-transparent font-semibold`}>{f.tag}</div>
              <h3 className="font-display text-2xl font-semibold mt-3 leading-snug">{f.title}</h3>
              <ul className="mt-8 space-y-3">
                {f.items.map((it) => (
                  <li key={it} className="flex items-center gap-3 text-sm text-white/70">
                    <div className={`h-1 w-1 rounded-full bg-gradient-to-r ${f.color}`} />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

const capabilities = [
  { icon: Bot, t: 'Digital Workers', d: 'Expand your workforce without expanding headcount.' },
  { icon: Phone, t: 'Voice AI Workers', d: 'Every call answered. Every opportunity captured.' },
  { icon: Workflow, t: 'Workflow Automation', d: 'Connect systems and eliminate repetitive work.' },
  { icon: Globe, t: 'AI-Powered Websites', d: 'Turn your website into a growth system.' },
  { icon: Database, t: 'Systems Integration', d: 'Connect the tools that power your business.' },
  { icon: Cpu, t: 'Generative AI Solutions', d: 'Unlock the potential of enterprise AI.' },
  { icon: LineChart, t: 'Operational Intelligence', d: 'Real-time visibility into what matters most.' },
  { icon: Layers, t: 'Custom Software', d: 'Build systems around your business.' },
]

export function CapabilitiesSection() {
  return (
    <Section id="capabilities">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
        <Reveal>
          <Eyebrow>Capabilities</Eyebrow>
          <h2 className="font-display text-4xl md:text-6xl font-bold leading-tight tracking-tight max-w-3xl">
            The building blocks of <span className="gradient-text-purple">intelligent business systems.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="text-white/60 max-w-md">Every business runs on systems. We help you build smarter ones — designed to work together.</p>
        </Reveal>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {capabilities.map((c, i) => (
          <Reveal key={c.t} delay={i * 0.06}>
            <motion.a whileHover={{ y: -4 }} href="#" className="group block rounded-2xl glass p-6 h-full hover:bg-white/[0.05] transition">
              <div className="flex items-center justify-between">
                <c.icon className="w-7 h-7 text-indigo-400" />
                <ArrowUpRight className="w-4 h-4 text-white/30 group-hover:text-white group-hover:rotate-45 transition" />
              </div>
              <h3 className="font-display text-xl font-semibold mt-8">{c.t}</h3>
              <p className="mt-2 text-sm text-white/55 leading-relaxed">{c.d}</p>
            </motion.a>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

const industries = ['Healthcare', 'Automotive', 'Construction', 'Professional Services', 'Manufacturing', 'Retail', 'Hospitality', 'Real Estate']

export function IndustriesSection() {
  return (
    <Section id="industries">
      <div className="text-center mb-16">
        <Reveal>
          <Eyebrow>Industries</Eyebrow>
          <h2 className="font-display text-4xl md:text-6xl font-bold leading-tight tracking-tight">
            Industries we <span className="gradient-text">support.</span>
          </h2>
          <p className="mt-6 text-white/60 max-w-2xl mx-auto">Every industry faces unique operational challenges. Our solutions are tailored to the realities of each sector.</p>
        </Reveal>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {industries.map((ind, i) => (
          <Reveal key={ind} delay={i * 0.05}>
            <motion.div whileHover={{ scale: 1.02 }} className="group relative aspect-square rounded-2xl glass overflow-hidden flex items-end p-6">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-indigo-500/20 group-hover:via-purple-500/10 group-hover:to-pink-500/20 transition duration-500" />
              <div className="absolute top-6 right-6 text-xs text-white/30 tabular-nums">0{i+1}</div>
              <div className="relative">
                <h3 className="font-display text-2xl font-semibold">{ind}</h3>
                <div className="mt-2 flex items-center gap-2 text-xs text-white/50">
                  <ArrowRight className="w-3.5 h-3.5" />
                  Explore solutions
                </div>
              </div>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

const steps = [
  { n: '01', t: 'Discover', d: 'Understand your business, systems, and goals.' },
  { n: '02', t: 'Assess', d: 'Identify opportunities for AI, automation, and optimisation.' },
  { n: '03', t: 'Design', d: 'Create a practical roadmap aligned with business outcomes.' },
  { n: '04', t: 'Build', d: 'Develop and deploy intelligent business systems.' },
  { n: '05', t: 'Optimise', d: 'Continuously improve performance, adoption, and results.' },
]

export function ProcessSection() {
  return (
    <Section id="process">
      <div className="text-center mb-20">
        <Reveal>
          <Eyebrow>How We Work</Eyebrow>
          <h2 className="font-display text-4xl md:text-6xl font-bold leading-tight tracking-tight">
            A proven path to <span className="gradient-text-purple">intelligent operations.</span>
          </h2>
        </Reveal>
      </div>
      <div className="relative">
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent hidden md:block" />
        <div className="space-y-8">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.08}>
              <div className={`grid md:grid-cols-2 gap-8 items-center ${i%2===0 ? '' : 'md:[direction:rtl]'}`}>
                <div className={`${i%2===0 ? '' : 'md:[direction:ltr] md:text-right'}`}>
                  <div className="rounded-2xl glass p-8">
                    <div className="font-display text-6xl font-bold gradient-text">{s.n}</div>
                    <h3 className="font-display text-3xl font-semibold mt-4">{s.t}</h3>
                    <p className="mt-3 text-white/60">{s.d}</p>
                  </div>
                </div>
                <div className="hidden md:flex justify-center">
                  <div className="h-3 w-3 rounded-full bg-indigo-400 ring-8 ring-indigo-400/10" />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  )
}

export function FinalCTA() {
  return (
    <Section id="assessment" className="!py-40">
      <div className="relative rounded-[2.5rem] overflow-hidden glass-strong p-12 md:p-20 text-center">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 opacity-30 blur-[100px]" />
        <Reveal>
          <h2 className="relative font-display text-4xl md:text-7xl font-bold leading-[1.05] tracking-tight max-w-4xl mx-auto">
            The future belongs to businesses with <span className="gradient-text">smarter systems.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="relative mt-8 text-lg text-white/60 max-w-2xl mx-auto">
            The question isn&apos;t whether AI, automation, and intelligent systems will impact your industry. The question is whether you&apos;ll lead the change or react to it.
          </p>
        </Reveal>
        <Reveal delay={0.3}>
          <div className="relative mt-12 flex flex-wrap gap-4 justify-center">
            <a href="#" className="group inline-flex items-center gap-2 rounded-full bg-white text-black px-8 py-4 font-medium hover:scale-[1.02] transition">
              Get AI &amp; Automation Assessment
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </a>
            <a href="#" className="inline-flex items-center gap-2 rounded-full glass px-8 py-4 font-medium text-white hover:bg-white/10 transition">
              Book Strategy Session <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

export function Footer() {
  return (
    <footer className="relative px-6 pt-20 pb-10 border-t border-white/5">
      <div className="mx-auto max-w-7xl">
        <div className="grid md:grid-cols-12 gap-10 pb-16">
          <div className="md:col-span-4">
            <div className="flex items-center gap-2">
              <div className="relative h-8 w-8">
                <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500" />
                <div className="absolute inset-[2px] rounded-md bg-[#070710] flex items-center justify-center">
                  <span className="font-display text-sm font-bold gradient-text">iP</span>
                </div>
              </div>
              <span className="font-display font-semibold tracking-tight text-lg">IPangram<span className="text-indigo-400">.ai</span></span>
            </div>
            <p className="mt-5 text-sm text-white/50 max-w-xs">Helping businesses build smarter systems for growth — through AI, automation, and modern software.</p>
          </div>
          {[
            { h: 'Solutions', items: ['Digital Workers', 'Voice AI', 'Workflow Automation', 'AI-Powered Websites', 'Operational Intelligence'] },
            { h: 'Industries', items: ['Healthcare', 'Automotive', 'Construction', 'Professional Services', 'Manufacturing'] },
            { h: 'Company', items: ['About', 'How We Work', 'Resources', 'Contact', 'Assessment'] },
          ].map((col) => (
            <div key={col.h} className="md:col-span-2 lg:col-span-2">
              <h4 className="text-xs tracking-widest text-white/40 uppercase">{col.h}</h4>
              <ul className="mt-4 space-y-2">
                {col.items.map((it) => (
                  <li key={it}><a href="#" className="text-sm text-white/70 hover:text-white">{it}</a></li>
                ))}
              </ul>
            </div>
          ))}
          <div className="md:col-span-2 lg:col-span-2">
            <h4 className="text-xs tracking-widest text-white/40 uppercase">Get started</h4>
            <a href="#" className="mt-4 inline-flex items-center gap-2 rounded-full bg-white text-black px-5 py-2.5 text-sm font-medium">Book a call <ArrowUpRight className="w-3.5 h-3.5" /></a>
          </div>
        </div>
        <div className="pt-8 border-t border-white/5 flex flex-wrap justify-between items-center gap-4 text-xs text-white/40">
          <div>© {new Date().getFullYear()} IPangram.ai — Build. Automate. Scale.</div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white">Privacy</a>
            <a href="#" className="hover:text-white">Terms</a>
            <a href="#" className="hover:text-white">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
