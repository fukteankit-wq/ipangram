'use client'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, Line, OrbitControls } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { useRef, useMemo, useState, useEffect, Suspense } from 'react'
import * as THREE from 'three'
import { motion } from 'framer-motion'
import { Users, Headphones, Workflow, BrainCircuit, BarChart3 } from 'lucide-react'

const SYSTEMS = [
  { id: 'growth', label: 'Customer Growth', short: 'Acquire & convert customers reliably', color: '#818cf8', position: [0, 2.4, 0] },
  { id: 'experience', label: 'Customer Experience', short: 'Delight & retain through every touch', color: '#f472b6', position: [2.3, 0.7, 0] },
  { id: 'operations', label: 'Operations', short: 'How work flows across the org', color: '#22d3ee', position: [1.4, -2, 0] },
  { id: 'productivity', label: 'Productivity', short: 'Empower teams with intelligent tools', color: '#fbbf24', position: [-1.4, -2, 0] },
  { id: 'intelligence', label: 'Op. Intelligence', short: 'Real-time visibility, better decisions', color: '#34d399', position: [-2.3, 0.7, 0] },
]

function Node({ data, active, hovered, onHover, onLeave, onClick, scrollProgress, index }) {
  const ref = useRef()
  const matRef = useRef()
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    const isActive = active || hovered
    const targetScale = isActive ? 1.35 : 1
    ref.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1)
    // pulse
    if (matRef.current) {
      matRef.current.emissiveIntensity = 0.8 + Math.sin(t * 2 + index) * 0.3 + (isActive ? 1.5 : 0)
    }
  })
  return (
    <group position={data.position}>
      <mesh
        ref={ref}
        onPointerOver={(e) => { e.stopPropagation(); onHover(data.id) }}
        onPointerOut={() => onLeave()}
        onClick={(e) => { e.stopPropagation(); onClick(data.id) }}
      >
        <icosahedronGeometry args={[0.45, 1]} />
        <meshStandardMaterial
          ref={matRef}
          color={data.color}
          emissive={data.color}
          emissiveIntensity={1.0}
          roughness={0.2}
          metalness={0.7}
        />
      </mesh>
      {/* halo ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.65, 0.68, 64]} />
        <meshBasicMaterial color={data.color} transparent opacity={(active || hovered) ? 0.8 : 0.3} side={THREE.DoubleSide} />
      </mesh>
      <Html
        position={[0, -0.85, 0]}
        center
        distanceFactor={8}
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        <div className="text-center whitespace-nowrap">
          <div className="font-display text-sm font-semibold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">{data.label}</div>
        </div>
      </Html>
    </group>
  )
}

function Connections({ activeId, hoveredId }) {
  const group = useRef()
  useFrame((state) => {
    if (!group.current) return
    group.current.children.forEach((line, i) => {
      const t = state.clock.elapsedTime
      const mat = line.material
      if (mat) mat.opacity = 0.18 + Math.sin(t * 2 + i) * 0.08
    })
  })
  const pairs = []
  for (let i = 0; i < SYSTEMS.length; i++) {
    for (let j = i + 1; j < SYSTEMS.length; j++) {
      pairs.push([SYSTEMS[i], SYSTEMS[j]])
    }
  }
  return (
    <group ref={group}>
      {pairs.map(([a, b], idx) => {
        const highlighted = [activeId, hoveredId].includes(a.id) || [activeId, hoveredId].includes(b.id)
        return (
          <Line
            key={idx}
            points={[a.position, b.position]}
            color={highlighted ? '#ffffff' : a.color}
            lineWidth={highlighted ? 2 : 1}
            transparent
            opacity={highlighted ? 0.7 : 0.25}
          />
        )
      })}
    </group>
  )
}

function TravelingPulses() {
  const group = useRef()
  const pairs = useMemo(() => {
    const arr = []
    for (let i = 0; i < SYSTEMS.length; i++) {
      for (let j = i + 1; j < SYSTEMS.length; j++) arr.push([SYSTEMS[i], SYSTEMS[j]])
    }
    return arr
  }, [])
  const pulses = useMemo(() => pairs.map((_, i) => ({
    pairIdx: i,
    t: Math.random(),
    speed: 0.2 + Math.random() * 0.3,
    color: pairs[i][i % 2].color,
  })), [pairs])

  useFrame((state, delta) => {
    if (!group.current) return
    group.current.children.forEach((mesh, i) => {
      const p = pulses[i]
      p.t += delta * p.speed
      if (p.t > 1) p.t = 0
      const [a, b] = pairs[p.pairIdx]
      mesh.position.set(
        a.position[0] + (b.position[0] - a.position[0]) * p.t,
        a.position[1] + (b.position[1] - a.position[1]) * p.t,
        a.position[2] + (b.position[2] - a.position[2]) * p.t,
      )
    })
  })

  return (
    <group ref={group}>
      {pulses.map((p, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color={p.color} />
        </mesh>
      ))}
    </group>
  )
}

function CenterCore({ activeId }) {
  const ref = useRef()
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.rotation.x = t * 0.3
    ref.current.rotation.y = t * 0.4
  })
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[0.35, 0]} />
      <meshStandardMaterial color="#ffffff" emissive="#a5b4fc" emissiveIntensity={1.5} roughness={0.1} metalness={0.9} />
    </mesh>
  )
}

export default function SystemNetwork() {
  const [hoveredId, setHoveredId] = useState(null)
  const [activeId, setActiveId] = useState('growth')
  const active = SYSTEMS.find((s) => s.id === activeId) || SYSTEMS[0]

  // auto-rotate active
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveId((current) => {
        const idx = SYSTEMS.findIndex((s) => s.id === current)
        return SYSTEMS[(idx + 1) % SYSTEMS.length].id
      })
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section id="network" className="relative py-32 px-6">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs text-white/60 mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
            Interactive — Drag to rotate · Click any node
          </div>
          <h2 className="font-display text-4xl md:text-6xl font-bold leading-tight tracking-tight">
            Five systems. <span className="gradient-text-purple">One intelligent business.</span>
          </h2>
          <p className="mt-5 text-white/60 max-w-2xl mx-auto">When these systems work together, businesses grow faster, operate more efficiently, and deliver better customer experiences.</p>
        </div>

        <div className="relative grid lg:grid-cols-12 gap-8 items-center">
          {/* 3D Canvas */}
          <div className="lg:col-span-8 relative h-[600px] rounded-3xl glass overflow-hidden">
            <Canvas camera={{ position: [0, 0, 7.5], fov: 45 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
              <ambientLight intensity={0.5} />
              <directionalLight position={[5, 5, 5]} intensity={1.5} />
              <pointLight position={[0, 0, 3]} intensity={2} color="#818cf8" />
              <Suspense fallback={null}>
                <CenterCore activeId={activeId} />
                <Connections activeId={activeId} hoveredId={hoveredId} />
                <TravelingPulses />
                {SYSTEMS.map((s, i) => (
                  <Node
                    key={s.id}
                    data={s}
                    index={i}
                    active={activeId === s.id}
                    hovered={hoveredId === s.id}
                    onHover={(id) => setHoveredId(id)}
                    onLeave={() => setHoveredId(null)}
                    onClick={(id) => setActiveId(id)}
                  />
                ))}
              </Suspense>
              <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.6} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 1.8} />
              <EffectComposer multisampling={0} disableNormalPass>
                <Bloom intensity={1.5} luminanceThreshold={0.25} luminanceSmoothing={0.85} mipmapBlur />
              </EffectComposer>
            </Canvas>
            <div className="absolute bottom-4 left-4 right-4 flex justify-between text-[10px] tracking-[0.3em] text-white/30 uppercase pointer-events-none">
              <span>Real-time Network</span>
              <span>Drag · Click · Explore</span>
            </div>
          </div>

          {/* Detail panel */}
          <div className="lg:col-span-4">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-3xl glass p-8"
            >
              <div className="flex items-center gap-3">
                <div className="h-2.5 w-2.5 rounded-full animate-pulse" style={{ background: active.color, boxShadow: `0 0 24px ${active.color}` }} />
                <span className="text-xs tracking-widest uppercase text-white/50">Active System</span>
              </div>
              <h3 className="font-display text-3xl md:text-4xl font-bold mt-4" style={{ color: active.color }}>{active.label}</h3>
              <p className="mt-3 text-white/70 leading-relaxed">{active.short}.</p>

              <div className="mt-6 space-y-3">
                {SYSTEMS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setActiveId(s.id)}
                    onMouseEnter={() => setHoveredId(s.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    data-cursor="hover"
                    className={`w-full text-left flex items-center gap-3 rounded-xl px-4 py-3 transition ${activeId === s.id ? 'bg-white/10' : 'hover:bg-white/5'}`}
                  >
                    <div className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                    <span className="text-sm text-white/90">{s.label}</span>
                    <span className="ml-auto text-[10px] text-white/30">0{SYSTEMS.indexOf(s)+1}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
