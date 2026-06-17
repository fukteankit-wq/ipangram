'use client'

const techs = [
  'OpenAI', 'Anthropic', 'Gemini', 'AWS', 'Microsoft Azure',
  'React', 'React Native', 'LangChain', 'Pinecone', 'Supabase', 'n8n', 'Make',
]

export default function TechMarquee() {
  return (
    <section className="relative py-20 overflow-hidden">
      <div className="text-center mb-10">
        <p className="text-xs tracking-[0.3em] text-white/40 uppercase">Trusted Technology Ecosystem</p>
      </div>
      <div className="relative">
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-[#070710] to-transparent z-10" />
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#070710] to-transparent z-10" />
        <div className="marquee gap-12">
          {[...techs, ...techs].map((t, i) => (
            <div key={i} className="flex items-center gap-3 whitespace-nowrap px-6">
              <div className="h-2 w-2 rounded-full bg-gradient-to-br from-indigo-400 to-pink-400" />
              <span className="font-display text-2xl md:text-3xl font-light text-white/40">{t}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
