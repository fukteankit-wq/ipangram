'use client'

/* Empty scroll spacers — content lives IN the 3D world on blackboards */

export function BuildSection()       { return <section id="build"        className="min-h-[100svh]" /> }
export function AutomateSection()    { return <section id="automate"     className="min-h-[100svh]" /> }
export function ScaleSection()       { return <section id="scale"        className="min-h-[100svh]" /> }
export function SystemsSection()     { return <section id="systems"      className="min-h-[100svh]" /> }
export function IntelligenceSection(){ return <section id="intelligence"  className="min-h-[100svh]" /> }
export function FutureSection()      { return <section id="future"       className="min-h-[100svh]" /> }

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
