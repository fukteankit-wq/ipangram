'use client'

import dynamic from 'next/dynamic'
import LenisProvider from '@/components/LenisProvider'
import Loader from '@/components/Loader'
import Cursor from '@/components/Cursor'
import HudShell from '@/components/HudShell'
import Hero from '@/components/Hero'
import {
  BuildSection,
  AutomateSection,
  ScaleSection,
  SystemsSection,
  IntelligenceSection,
  FutureSection,
  HudFooter,
} from '@/components/HudSections'

const Scene3D = dynamic(() => import('@/components/Scene3D'), { ssr: false })

function App() {
  return (
    <LenisProvider>
      <Loader />
      <Cursor />
      <div className="relative grain">
        <Scene3D />
        <HudShell>
          <main className="relative z-10">
            <Hero />
            <BuildSection />
            <AutomateSection />
            <ScaleSection />
            <SystemsSection />
            <IntelligenceSection />
            <FutureSection />
            <HudFooter />
          </main>
        </HudShell>
      </div>
    </LenisProvider>
  )
}

export default App
