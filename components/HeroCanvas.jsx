'use client'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, MeshTransmissionMaterial, Environment } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing'
import { useRef, useEffect, Suspense } from 'react'
import * as THREE from 'three'

/**
 * Hero canvas: floating glass orb at center surrounded by orbiting shards.
 * The orb tracks the cursor with vertex displacement + chromatic aberration.
 */

function GlassCore({ mouse }) {
  const ref = useRef()
  const inner = useRef()
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.rotation.y = t * 0.2 + mouse.current.x * 0.6
    ref.current.rotation.x = mouse.current.y * 0.4
    ref.current.position.x += (mouse.current.x * 0.4 - ref.current.position.x) * 0.05
    ref.current.position.y += (mouse.current.y * 0.3 - ref.current.position.y) * 0.05
    if (inner.current) {
      inner.current.rotation.x = -t * 0.5
      inner.current.rotation.z = t * 0.3
    }
  })
  return (
    <group ref={ref}>
      <Float speed={1.5} rotationIntensity={0.4} floatIntensity={0.5}>
        <mesh>
          <icosahedronGeometry args={[1.1, 4]} />
          <MeshTransmissionMaterial
            samples={6}
            thickness={1.2}
            chromaticAberration={0.4}
            anisotropy={0.3}
            distortion={0.5}
            distortionScale={0.3}
            temporalDistortion={0.2}
            roughness={0.05}
            ior={1.4}
            backside
            color="#e0e7ff"
          />
        </mesh>
        {/* inner glow core */}
        <mesh ref={inner}>
          <icosahedronGeometry args={[0.55, 1]} />
          <meshStandardMaterial color="#818cf8" emissive="#6366f1" emissiveIntensity={3} roughness={0.3} metalness={0.5} />
        </mesh>
      </Float>
    </group>
  )
}

function OrbitingShards({ mouse }) {
  const group = useRef()
  useFrame((state) => {
    if (!group.current) return
    const t = state.clock.elapsedTime
    group.current.rotation.y = t * 0.18 + mouse.current.x * 0.4
    group.current.rotation.x = mouse.current.y * 0.25
  })
  const shards = [
    { p: [-3.6, 1.0, 0.2], c: '#22d3ee', s: 0.28, geo: 'icosa' },
    { p: [3.6, -0.7, 0.5], c: '#f472b6', s: 0.32, geo: 'octa' },
    { p: [3.0, 1.8, -0.8], c: '#fbbf24', s: 0.22, geo: 'tetra' },
    { p: [-2.8, -1.2, 0.4], c: '#a78bfa', s: 0.26, geo: 'dodeca' },
    { p: [0, 2.6, -1], c: '#34d399', s: 0.18, geo: 'icosa' },
    { p: [-1.8, -2.4, 0.6], c: '#fb7185', s: 0.2, geo: 'octa' },
    { p: [2.0, -2.5, -0.4], c: '#60a5fa', s: 0.24, geo: 'tetra' },
  ]
  return (
    <group ref={group}>
      {shards.map((s, i) => (
        <Float key={i} speed={1.5 + i * 0.25} rotationIntensity={1.0} floatIntensity={0.8}>
          <mesh position={s.p}>
            {s.geo === 'icosa' && <icosahedronGeometry args={[s.s, 0]} />}
            {s.geo === 'octa' && <octahedronGeometry args={[s.s, 0]} />}
            {s.geo === 'tetra' && <tetrahedronGeometry args={[s.s, 0]} />}
            {s.geo === 'dodeca' && <dodecahedronGeometry args={[s.s, 0]} />}
            <meshStandardMaterial
              color={s.c}
              emissive={s.c}
              emissiveIntensity={1.8}
              roughness={0.15}
              metalness={0.9}
            />
          </mesh>
        </Float>
      ))}
    </group>
  )
}

/* Thin orbital ring around the core */
function OrbitalRings() {
  const a = useRef(); const b = useRef(); const c = useRef()
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (a.current) { a.current.rotation.x = 1.2; a.current.rotation.z = t * 0.4 }
    if (b.current) { b.current.rotation.x = -0.7; b.current.rotation.y = t * 0.3 }
    if (c.current) { c.current.rotation.x = 0.4; c.current.rotation.y = -t * 0.25 }
  })
  return (
    <>
      <mesh ref={a}><torusGeometry args={[1.7, 0.008, 12, 120]} /><meshBasicMaterial color="#a5b4fc" transparent opacity={0.5} /></mesh>
      <mesh ref={b}><torusGeometry args={[2.0, 0.006, 12, 120]} /><meshBasicMaterial color="#f472b6" transparent opacity={0.4} /></mesh>
      <mesh ref={c}><torusGeometry args={[2.4, 0.005, 12, 120]} /><meshBasicMaterial color="#22d3ee" transparent opacity={0.3} /></mesh>
    </>
  )
}

export default function HeroCanvas() {
  const mouse = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      dpr={[1, 1.5]}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} color="#c4b5fd" />
      <directionalLight position={[-3, -2, 5]} intensity={0.9} color="#f472b6" />
      <pointLight position={[0, 0, 4]} intensity={3} color="#818cf8" distance={10} />

      <Suspense fallback={null}>
        <GlassCore mouse={mouse} />
        <OrbitalRings />
        <OrbitingShards mouse={mouse} />
        <Environment preset="night" />
      </Suspense>

      <EffectComposer multisampling={0} disableNormalPass>
        <Bloom intensity={1.6} luminanceThreshold={0.18} luminanceSmoothing={0.9} mipmapBlur radius={0.85} />
        <ChromaticAberration offset={[0.001, 0.0014]} />
      </EffectComposer>
    </Canvas>
  )
}
