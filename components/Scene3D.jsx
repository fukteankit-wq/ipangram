'use client'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, RoundedBox, Float } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { useRef, useEffect, useState, useMemo, Suspense } from 'react'
import * as THREE from 'three'

const clamp = (x, a, b) => Math.min(Math.max(x, a), b)

/* ================================================================
   OFFICE WALKING PATH — flat, winds between IT zones
   ================================================================ */
const WAYPOINTS = [
  new THREE.Vector3( 0, 0,    0),
  new THREE.Vector3( 1, 0,   -8),
  new THREE.Vector3( 3, 0,  -20),
  new THREE.Vector3( 5, 0,  -35),
  new THREE.Vector3( 6, 0,  -50),
  new THREE.Vector3( 7, 0,  -62),
  new THREE.Vector3( 4, 0,  -75),
  new THREE.Vector3(-1, 0,  -88),
  new THREE.Vector3(-5, 0,  -98),
  new THREE.Vector3(-6, 0, -110),
  new THREE.Vector3(-3, 0, -124),
  new THREE.Vector3( 2, 0, -138),
  new THREE.Vector3( 6, 0, -150),
  new THREE.Vector3( 7, 0, -162),
  new THREE.Vector3( 4, 0, -177),
  new THREE.Vector3(-2, 0, -190),
  new THREE.Vector3(-6, 0, -202),
  new THREE.Vector3(-4, 0, -218),
  new THREE.Vector3( 0, 0, -230),
  new THREE.Vector3( 4, 0, -242),
  new THREE.Vector3( 2, 0, -255),
  new THREE.Vector3( 0, 0, -268),
]
const CURVE = new THREE.CatmullRomCurve3(WAYPOINTS, false, 'catmullrom', 0.5)

const IT_ZONES = {
  devLab:            new THREE.Vector3( 12, 0,  -54),
  automationCenter:  new THREE.Vector3(-12, 0,  -97),
  cloudRoom:         new THREE.Vector3( 13, 0, -144),
  networkOps:        new THREE.Vector3(-12, 0, -193),
  aiCenter:          new THREE.Vector3(  9, 0, -237),
  innovationHub:     new THREE.Vector3(  0, 0, -270),
}

/* ================================================================
   PREMIUM REUSABLE COMPONENTS
   ================================================================ */

function PremiumDesk({ position = [0,0,0], rotation = 0, screenColor = '#0ea5e9', hasSecondMonitor = true }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Desk surface — glossy clearcoat */}
      <RoundedBox args={[1.65, 0.04, 0.78]} radius={0.016} smoothness={3} position={[0, 0.72, 0]}>
        <meshStandardMaterial color="#eff3f8" roughness={0.12} metalness={0.02} />
      </RoundedBox>
      {/* Left panel */}
      <RoundedBox args={[0.032, 0.72, 0.78]} radius={0.01} position={[-0.81, 0.36, 0]}>
        <meshStandardMaterial color="#dde4ef" roughness={0.25} metalness={0.35} />
      </RoundedBox>
      {/* Right panel */}
      <RoundedBox args={[0.032, 0.72, 0.78]} radius={0.01} position={[ 0.81, 0.36, 0]}>
        <meshStandardMaterial color="#dde4ef" roughness={0.25} metalness={0.35} />
      </RoundedBox>
      {/* Back cross-brace */}
      <RoundedBox args={[1.59, 0.038, 0.032]} radius={0.01} position={[0, 0.36, -0.38]}>
        <meshStandardMaterial color="#dde4ef" roughness={0.25} metalness={0.35} />
      </RoundedBox>

      {/* Primary monitor */}
      <group position={[0.14, 1.08, -0.28]}>
        <RoundedBox args={[0.66, 0.42, 0.028]} radius={0.01} smoothness={2}>
          <meshStandardMaterial color="#111827" roughness={0.12} metalness={0.75} />
        </RoundedBox>
        <mesh position={[0, 0, 0.016]}>
          <boxGeometry args={[0.62, 0.38, 0.001]} />
          <meshBasicMaterial color={screenColor} toneMapped={false} />
        </mesh>
        {/* Code lines on screen */}
        {[0.1, 0.0, -0.1, -0.15].map((y, j) => (
          <mesh key={j} position={[j%2 ? 0.05 : -0.08, y, 0.017]}>
            <boxGeometry args={[j%2 ? 0.3 : 0.45, 0.025, 0.001]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.35} />
          </mesh>
        ))}
        <mesh position={[0, -0.28, 0.04]}>
          <cylinderGeometry args={[0.024, 0.038, 0.18, 10]} />
          <meshStandardMaterial color="#374151" roughness={0.3} metalness={0.8} />
        </mesh>
        <RoundedBox args={[0.22, 0.015, 0.2]} radius={0.008} position={[0, -0.38, 0.05]}>
          <meshStandardMaterial color="#1f2937" roughness={0.3} metalness={0.7} />
        </RoundedBox>
      </group>

      {/* Secondary monitor */}
      {hasSecondMonitor && (
        <group position={[-0.44, 1.04, -0.28]} rotation={[0, 0.42, 0]}>
          <RoundedBox args={[0.58, 0.37, 0.028]} radius={0.01}>
            <meshStandardMaterial color="#111827" roughness={0.12} metalness={0.75} />
          </RoundedBox>
          <mesh position={[0, 0, 0.016]}>
            <boxGeometry args={[0.54, 0.33, 0.001]} />
            <meshBasicMaterial color={screenColor === '#0ea5e9' ? '#1d4ed8' : screenColor} toneMapped={false} />
          </mesh>
          <mesh position={[0, -0.24, 0.04]}>
            <cylinderGeometry args={[0.02, 0.034, 0.14, 10]} />
            <meshStandardMaterial color="#374151" roughness={0.3} metalness={0.8} />
          </mesh>
        </group>
      )}

      {/* Keyboard */}
      <RoundedBox args={[0.36, 0.013, 0.135]} radius={0.006} position={[0.12, 0.729, 0.08]}>
        <meshStandardMaterial color="#c8d4e0" roughness={0.8} metalness={0.08} />
      </RoundedBox>
      {/* Mouse */}
      <RoundedBox args={[0.072, 0.016, 0.112]} radius={0.034} position={[0.52, 0.729, 0.08]}>
        <meshStandardMaterial color="#94a3b8" roughness={0.55} metalness={0.1} />
      </RoundedBox>
      {/* Under-desk LED strip */}
      <mesh position={[0, 0.692, 0.39]}>
        <boxGeometry args={[1.5, 0.01, 0.007]} />
        <meshBasicMaterial color={screenColor} toneMapped={false} />
      </mesh>

      {/* Ergonomic chair */}
      <group position={[0, 0, 0.72]}>
        <RoundedBox args={[0.5, 0.04, 0.48]} radius={0.02} position={[0, 0.46, 0]}>
          <meshStandardMaterial color="#0f172a" roughness={0.82} metalness={0.06} />
        </RoundedBox>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.036, 0.118, 0.26, 12]} />
          <meshStandardMaterial color="#64748b" roughness={0.3} metalness={0.85} />
        </mesh>
        {/* Chair base arms (5-star) */}
        {[0,72,144,216,288].map((deg, i) => (
          <mesh key={i} position={[Math.cos(deg*Math.PI/180)*0.24, 0.065, Math.sin(deg*Math.PI/180)*0.24]}>
            <cylinderGeometry args={[0.022, 0.022, 0.06, 6]} />
            <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.75} />
          </mesh>
        ))}
        {/* Back rest */}
        <RoundedBox args={[0.48, 0.54, 0.045]} radius={0.022} position={[0, 0.76, -0.21]}>
          <meshStandardMaterial color="#0f172a" roughness={0.82} metalness={0.06} />
        </RoundedBox>
        {/* Lumbar support strip */}
        <mesh position={[0, 0.52, -0.19]}>
          <boxGeometry args={[0.3, 0.04, 0.005]} />
          <meshBasicMaterial color={screenColor} transparent opacity={0.6} toneMapped={false} />
        </mesh>
        {/* Armrests */}
        {[-1,1].map(s => (
          <group key={s} position={[s * 0.21, 0.58, -0.08]}>
            <mesh>
              <boxGeometry args={[0.038, 0.26, 0.038]} />
              <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.4} />
            </mesh>
            <RoundedBox args={[0.085, 0.014, 0.24]} radius={0.007} position={[0, 0.135, 0]}>
              <meshStandardMaterial color="#1e293b" roughness={0.85} />
            </RoundedBox>
          </group>
        ))}
      </group>
    </group>
  )
}

function PremiumServerRack({ position = [0,0,0], ledColor = '#22d3ee', accent = '#0ea5e9' }) {
  const ledRef = useRef()
  useFrame((s) => {
    if (ledRef.current && ledRef.current.material) {
      const t = s.clock.elapsedTime
      ledRef.current.material.opacity = 0.55 + Math.sin(t * 2.2) * 0.25
    }
  })
  return (
    <group position={position}>
      {/* Main chassis */}
      <RoundedBox args={[0.72, 2.1, 0.65]} radius={0.018} position={[0, 1.05, 0]}>
        <meshStandardMaterial color="#0d1117" roughness={0.18} metalness={0.88} />
      </RoundedBox>
      {/* Front bezel */}
      <mesh position={[0, 1.05, 0.329]}>
        <boxGeometry args={[0.66, 2.0, 0.01]} />
        <meshStandardMaterial color="#111827" roughness={0.12} metalness={0.92} />
      </mesh>
      {/* Server blade rows */}
      {Array.from({length: 11}).map((_, i) => (
        <group key={i}>
          <RoundedBox args={[0.6, 0.155, 0.015]} radius={0.005} position={[0, 1.8 - i * 0.18, 0.332]}>
            <meshStandardMaterial color="#1a2535" roughness={0.15} metalness={0.88} />
          </RoundedBox>
          {/* LED status */}
          <mesh position={[ 0.26, 1.8 - i * 0.18, 0.342]}>
            <boxGeometry args={[0.04, 0.07, 0.006]} />
            <meshBasicMaterial color={i % 5 === 0 ? '#4ade80' : ledColor} toneMapped={false} />
          </mesh>
          {/* Activity light */}
          <mesh position={[ 0.2, 1.8 - i * 0.18, 0.342]}>
            <boxGeometry args={[0.018, 0.018, 0.005]} />
            <meshBasicMaterial color={i % 3 === 1 ? accent : '#1e293b'} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* Side LED strip */}
      <mesh ref={ledRef} position={[0.345, 1.05, 0.2]}>
        <boxGeometry args={[0.012, 1.9, 0.01]} />
        <meshBasicMaterial color={ledColor} toneMapped={false} transparent opacity={0.7} />
      </mesh>
      {/* Bottom clearance */}
      <RoundedBox args={[0.72, 0.08, 0.65]} radius={0.01} position={[0, 0.04, 0]}>
        <meshStandardMaterial color="#1a2535" roughness={0.4} metalness={0.6} />
      </RoundedBox>
    </group>
  )
}

function PremiumPlant({ position = [0,0,0], height = 1 }) {
  return (
    <group position={position}>
      {/* pot */}
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.14, 0.1, 0.44, 10]} />
        <meshStandardMaterial color="#8b6248" roughness={0.9} metalness={0.0} />
      </mesh>
      {/* soil */}
      <mesh position={[0, 0.44, 0]} rotation={[-Math.PI/2, 0, 0]}>
        <circleGeometry args={[0.13, 10]} />
        <meshStandardMaterial color="#3d2b1a" roughness={1.0} />
      </mesh>
      {/* stem */}
      <mesh position={[0, 0.44 + height * 0.5, 0]}>
        <cylinderGeometry args={[0.022, 0.035, height, 8]} />
        <meshStandardMaterial color="#2d6a2f" roughness={0.9} />
      </mesh>
      {/* leaves — layered cones */}
      {[0.6, 0.8, 1.0].map((h, i) => (
        <mesh key={i} position={[0, 0.44 + height * h, 0]}>
          <coneGeometry args={[0.38 - i * 0.08, 0.5 + i * 0.1, 8]} />
          <meshStandardMaterial color={['#22c55e', '#16a34a', '#15803d'][i]} roughness={0.95} />
        </mesh>
      ))}
    </group>
  )
}

/* ================================================================
   WALKING TECH CHARACTER
   ================================================================ */
function WalkingCharacter({ progress }) {
  const characterRef = useRef()
  const bodyRef      = useRef()
  const leftLegRef   = useRef()
  const rightLegRef  = useRef()
  const leftArmRef   = useRef()
  const rightArmRef  = useRef()
  const headRef      = useRef()
  const walkAcc      = useRef(0)
  const prevProg     = useRef(0)
  const tmpPos       = useMemo(() => new THREE.Vector3(), [])
  const tmpTangent   = useMemo(() => new THREE.Vector3(), [])
  const tmpLook      = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, delta) => {
    if (!characterRef.current) return
    const t = state.clock.elapsedTime
    const p = progress.current
    CURVE.getPointAt(clamp(p, 0, 1), tmpPos)
    CURVE.getTangentAt(clamp(p, 0.0001, 0.9999), tmpTangent)
    characterRef.current.position.copy(tmpPos)
    tmpLook.copy(tmpPos).add(tmpTangent)
    characterRef.current.lookAt(tmpLook)

    const dp = p - prevProg.current
    prevProg.current = p
    walkAcc.current += Math.abs(dp) * 240

    const swing = Math.sin(walkAcc.current) * 0.62
    if (leftLegRef.current)  leftLegRef.current.rotation.x  =  swing
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing
    if (leftArmRef.current)  leftArmRef.current.rotation.x  = -swing * 0.52
    if (rightArmRef.current) rightArmRef.current.rotation.x =  swing * 0.52
    if (bodyRef.current) {
      bodyRef.current.position.y  = Math.abs(Math.sin(walkAcc.current)) * 0.04
      bodyRef.current.rotation.y  = Math.sin(walkAcc.current + Math.PI/2) * 0.035
    }
    if (headRef.current) headRef.current.rotation.y = Math.sin(t * 0.38) * 0.055
  })

  const SUIT  = '#1e3a5f'
  const DARK  = '#0f172a'
  const METAL = '#94a3b8'
  const VISOR = '#22d3ee'
  const TRIM  = '#0ea5e9'

  return (
    <group ref={characterRef}>
      <group ref={bodyRef}>
        {/* TORSO */}
        <RoundedBox args={[0.30, 0.42, 0.20]} radius={0.025} position={[0, 0.46, 0]}>
          <meshStandardMaterial color={SUIT} roughness={0.4} metalness={0.65} />
        </RoundedBox>
        {/* chest badge */}
        <mesh position={[0, 0.48, 0.102]}>
          <boxGeometry args={[0.13, 0.08, 0.005]} />
          <meshBasicMaterial color={TRIM} toneMapped={false} />
        </mesh>
        {/* shoulder pads */}
        {[-1,1].map(s => (
          <RoundedBox key={s} args={[0.09, 0.09, 0.24]} radius={0.02} position={[s * 0.195, 0.60, 0]}>
            <meshStandardMaterial color={DARK} roughness={0.3} metalness={0.9} />
          </RoundedBox>
        ))}

        {/* HEAD */}
        <group ref={headRef} position={[0, 0.77, 0]}>
          <RoundedBox args={[0.245, 0.245, 0.245]} radius={0.025}>
            <meshStandardMaterial color={METAL} roughness={0.18} metalness={0.92} />
          </RoundedBox>
          {/* visor */}
          <mesh position={[0, 0.01, 0.124]}>
            <boxGeometry args={[0.175, 0.115, 0.008]} />
            <meshBasicMaterial color={VISOR} transparent opacity={0.92} toneMapped={false} />
          </mesh>
          {/* antenna */}
          <mesh position={[0.075, 0.165, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.16, 6]} />
            <meshStandardMaterial color={METAL} roughness={0.3} metalness={0.9} />
          </mesh>
          <mesh position={[0.075, 0.25, 0]}>
            <sphereGeometry args={[0.019, 8, 8]} />
            <meshBasicMaterial color={TRIM} toneMapped={false} />
          </mesh>
          <pointLight position={[0, 0, 0.32]} intensity={0.28} color={VISOR} distance={0.65} decay={2} />
        </group>

        {/* ARMS */}
        {[
          { ref: leftArmRef,  x:  0.21, color: SUIT },
          { ref: rightArmRef, x: -0.21, color: SUIT },
        ].map(({ ref, x, color }, i) => (
          <group key={i} ref={ref} position={[x, 0.57, 0]}>
            <mesh position={[0, -0.17, 0]}>
              <cylinderGeometry args={[0.048, 0.036, 0.36, 10]} />
              <meshStandardMaterial color={color} roughness={0.4} metalness={0.65} />
            </mesh>
            <RoundedBox args={[0.075, 0.075, 0.075]} radius={0.02} position={[0, -0.38, 0]}>
              <meshStandardMaterial color={DARK} roughness={0.5} metalness={0.6} />
            </RoundedBox>
          </group>
        ))}

        {/* HIP */}
        <RoundedBox args={[0.27, 0.1, 0.18]} radius={0.018} position={[0, 0.25, 0]}>
          <meshStandardMaterial color={DARK} roughness={0.4} metalness={0.8} />
        </RoundedBox>

        {/* LEGS */}
        {[
          { ref: leftLegRef,  x:  0.09 },
          { ref: rightLegRef, x: -0.09 },
        ].map(({ ref, x }, i) => (
          <group key={i} ref={ref} position={[x, 0.20, 0]}>
            <mesh position={[0, -0.21, 0]}>
              <cylinderGeometry args={[0.066, 0.053, 0.44, 10]} />
              <meshStandardMaterial color={SUIT} roughness={0.4} metalness={0.65} />
            </mesh>
            {/* knee cap */}
            <RoundedBox args={[0.082, 0.072, 0.045]} radius={0.018} position={[0, -0.14, 0.052]}>
              <meshStandardMaterial color={DARK} roughness={0.3} metalness={0.9} />
            </RoundedBox>
            {/* boot */}
            <RoundedBox args={[0.105, 0.085, 0.165]} radius={0.025} position={[0, -0.455, 0.042]}>
              <meshStandardMaterial color={DARK} roughness={0.5} metalness={0.65} />
            </RoundedBox>
          </group>
        ))}
      </group>
      <pointLight intensity={0.22} color={TRIM} distance={1.8} decay={2} />
    </group>
  )
}

/* ================================================================
   FOOTSTEP TRAIL
   ================================================================ */
function DigitalTrail({ progress }) {
  const COUNT = 55
  const ref   = useRef()
  const data  = useMemo(() => ({
    positions: new Float32Array(COUNT * 3),
    ages:      new Float32Array(COUNT).fill(1),
  }), [])
  const head       = useRef(0)
  const tmpPos     = useMemo(() => new THREE.Vector3(), [])
  const tmpTangent = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, delta) => {
    if (!ref.current) return
    const p = progress.current
    CURVE.getPointAt(clamp(p, 0, 1), tmpPos)
    CURVE.getTangentAt(clamp(p, 0.0001, 0.9999), tmpTangent)
    const spawn = tmpPos.clone().add(tmpTangent.clone().multiplyScalar(-0.2))
    spawn.y = 0.018
    spawn.x += (Math.random() - 0.5) * 0.08
    spawn.z += (Math.random() - 0.5) * 0.08
    const i = head.current
    data.positions[i*3] = spawn.x; data.positions[i*3+1] = spawn.y; data.positions[i*3+2] = spawn.z
    data.ages[i] = 0
    head.current = (i + 1) % COUNT
    for (let k = 0; k < COUNT; k++) data.ages[k] = Math.min(1, data.ages[k] + delta * 1.1)
    ref.current.geometry.attributes.position.needsUpdate = true
    ref.current.geometry.attributes.aAge.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={COUNT} array={data.positions} itemSize={3} />
        <bufferAttribute attach="attributes-aAge"      count={COUNT} array={data.ages}      itemSize={1} />
      </bufferGeometry>
      <shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending}
        vertexShader={`attribute float aAge; varying float vAge; void main() { vAge=aAge; vec4 mv=modelViewMatrix*vec4(position,1.0); float life=clamp(1.0-aAge,0.0,1.0); gl_PointSize=(1.5+7.0*life)*(90.0/-mv.z); gl_Position=projectionMatrix*mv; }`}
        fragmentShader={`varying float vAge; void main() { vec2 uv=gl_PointCoord-0.5; float a=smoothstep(0.5,0.0,length(uv)); float life=clamp(1.0-vAge,0.0,1.0); gl_FragColor=vec4(0.08,0.65,0.9,a*life*0.55); }`}
      />
    </points>
  )
}

/* ================================================================
   OFFICE STRUCTURE
   ================================================================ */
function OfficeFloor() {
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(55, 28, '#b4bfd0', '#c4ccda')
    g.position.set(0, 0.002, -134)
    return g
  }, [])
  return (
    <>
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0, -134]}>
        <planeGeometry args={[55, 285]} />
        <meshStandardMaterial color="#d8e2ed" roughness={0.12} metalness={0.0} />
      </mesh>
      <primitive object={grid} />
    </>
  )
}

function OfficeCeiling() {
  return (
    <mesh rotation={[Math.PI/2, 0, 0]} position={[0, 4.2, -134]}>
      <planeGeometry args={[55, 285]} />
      <meshStandardMaterial color="#f2f5f9" roughness={0.95} side={THREE.BackSide} />
    </mesh>
  )
}

function CeilingLights() {
  const zPositions = useMemo(() => Array.from({length: 24}, (_, i) => -(i * 12 + 3)), [])
  return (
    <group>
      {zPositions.map((z, i) => (
        <group key={i}>
          {/* Fixture housing */}
          <RoundedBox args={[10, 0.06, 0.55]} radius={0.02} position={[0, 4.16, z]}>
            <meshStandardMaterial color="#e8ecf2" roughness={0.3} metalness={0.4} />
          </RoundedBox>
          {/* Emissive light panel */}
          <mesh position={[0, 4.12, z]}>
            <boxGeometry args={[9.5, 0.02, 0.42]} />
            <meshBasicMaterial color="#f8fbff" toneMapped={false} />
          </mesh>
          <pointLight position={[0, 3.9, z]} intensity={0.7} color="#f5f8ff" distance={10} decay={2} />
        </group>
      ))}
    </group>
  )
}

function OfficeColumns() {
  const cols = useMemo(() => {
    const list = []
    for (let z = -5; z > -275; z -= 16) {
      list.push({ x: -10, z })
      list.push({ x:  10, z })
    }
    return list
  }, [])
  return (
    <group>
      {cols.map(({ x, z }, i) => (
        <group key={i} position={[x, 0, z]}>
          {/* Column */}
          <RoundedBox args={[0.36, 4.2, 0.36]} radius={0.02}>
            <meshStandardMaterial color="#dde5f0" roughness={0.3} metalness={0.15} />
          </RoundedBox>
          {/* Base trim */}
          <RoundedBox args={[0.44, 0.06, 0.44]} radius={0.01} position={[0, 0.03, 0]}>
            <meshStandardMaterial color="#c8d4e0" roughness={0.25} metalness={0.3} />
          </RoundedBox>
          {/* Cap trim */}
          <RoundedBox args={[0.44, 0.04, 0.44]} radius={0.01} position={[0, 4.18, 0]}>
            <meshStandardMaterial color="#c8d4e0" roughness={0.25} metalness={0.3} />
          </RoundedBox>
          {/* Column accent strip */}
          <mesh position={[x > 0 ? -0.182 : 0.182, 2.1, 0]}>
            <boxGeometry args={[0.006, 3.5, 0.36]} />
            <meshBasicMaterial color="#0ea5e9" transparent opacity={0.35} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function OfficeWalls() {
  /* Long side walls with windows */
  const windowZ = useMemo(() => Array.from({length: 16}, (_, i) => -(i * 18 + 10)), [])
  return (
    <group>
      {/* Left and right walls */}
      {[-22, 22].map((x, wi) => (
        <group key={wi}>
          <mesh position={[x, 2.1, -134]} rotation={[0, x > 0 ? -Math.PI/2 : Math.PI/2, 0]}>
            <planeGeometry args={[285, 4.2]} />
            <meshStandardMaterial color="#edf2f7" roughness={0.88} />
          </mesh>
          {/* Window panes in wall */}
          {windowZ.map((z, j) => (
            <group key={j} position={[x + (x > 0 ? -0.05 : 0.05), 2.2, z]}>
              <RoundedBox args={[0.06, 1.8, 2.4]} radius={0.02}>
                <meshStandardMaterial color="#a8d8f0" transparent opacity={0.28} roughness={0.0} metalness={0.05} />
              </RoundedBox>
              {/* Window frame */}
              <RoundedBox args={[0.08, 1.88, 2.5]} radius={0.025}>
                <meshStandardMaterial color="#c8d4e0" roughness={0.2} metalness={0.5} wireframe={false} />
              </RoundedBox>
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

function GlassPartition({ z, label, color }) {
  return (
    <group position={[0, 0, z]}>
      {[-16, 16].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <RoundedBox args={[9.5, 3.8, 0.055]} radius={0.018} position={[0, 1.9, 0]}>
            <meshStandardMaterial color="#b8d4ea" transparent opacity={0.12} roughness={0.0} metalness={0.05} />
          </RoundedBox>
          {/* Frame */}
          <mesh position={[0, 1.9, 0]}>
            <boxGeometry args={[9.5, 0.05, 0.06]} />
            <meshStandardMaterial color="#c8d8e8" roughness={0.2} metalness={0.6} />
          </mesh>
          <mesh position={[0, 3.8, 0]}>
            <boxGeometry args={[9.5, 0.05, 0.06]} />
            <meshStandardMaterial color="#c8d8e8" roughness={0.2} metalness={0.6} />
          </mesh>
        </group>
      ))}
      {/* Top beam spanning full width */}
      <mesh position={[0, 4.18, 0]}>
        <boxGeometry args={[50, 0.05, 0.06]} />
        <meshStandardMaterial color="#c8d4e0" roughness={0.2} metalness={0.5} />
      </mesh>
      {/* Floor LED threshold strip */}
      <mesh position={[0, 0.008, 0]}>
        <boxGeometry args={[50, 0.018, 0.065]} />
        <meshBasicMaterial color={color} transparent opacity={0.65} toneMapped={false} />
      </mesh>
    </group>
  )
}

/* ================================================================
   OFFICE LOBBY (start)
   ================================================================ */
function OfficeLobby() {
  return (
    <group position={[0, 0, -3]}>
      {/* Reception desk */}
      <RoundedBox args={[2.8, 1.12, 0.65]} radius={0.04} position={[0, 0.56, 0]}>
        <meshStandardMaterial color="#f0f4f8" roughness={0.18} metalness={0.08} />
      </RoundedBox>
      {/* Front face trim */}
      <mesh position={[0, 0.55, 0.327]}>
        <boxGeometry args={[2.75, 1.0, 0.01]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.1} metalness={0.4} />
      </mesh>
      {/* Monitor on desk */}
      <group position={[0.3, 1.22, -0.18]}>
        <RoundedBox args={[0.6, 0.38, 0.025]} radius={0.01}>
          <meshStandardMaterial color="#111827" roughness={0.12} metalness={0.75} />
        </RoundedBox>
        <mesh position={[0, 0, 0.015]}>
          <boxGeometry args={[0.56, 0.34, 0.001]} />
          <meshBasicMaterial color="#0ea5e9" toneMapped={false} />
        </mesh>
      </group>
      {/* Logo backlit panel */}
      <group position={[0, 1.9, -0.8]}>
        <RoundedBox args={[3.8, 0.72, 0.08]} radius={0.025}>
          <meshStandardMaterial color="#0f172a" roughness={0.15} metalness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0, 0.042]}>
          <boxGeometry args={[3.5, 0.42, 0.001]} />
          <meshBasicMaterial color="#0ea5e9" transparent opacity={0.22} toneMapped={false} />
        </mesh>
        {/* "IPANGRAM" simplified as lines */}
        {[-1.2, -0.6, 0, 0.6, 1.2].map((x, i) => (
          <mesh key={i} position={[x, 0, 0.044]}>
            <boxGeometry args={[0.35, 0.04, 0.001]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.9} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* Plants flanking */}
      <PremiumPlant position={[-5, 0, 1]} height={1.2} />
      <PremiumPlant position={[ 5, 0, 1]} height={1.0} />
      <pointLight position={[0, 3.0, 0]} intensity={1.1} color="#f0f8ff" distance={14} decay={2} />
    </group>
  )
}

/* ================================================================
   ZONE 1 — DEVELOPMENT LAB  (BUILD)
   ================================================================ */
function DevLab() {
  return (
    <group position={IT_ZONES.devLab.toArray()}>
      {/* Zone floor indicator */}
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[6, 6.35, 72]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.30} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Zone sign above entrance */}
      <group position={[1, 3.5, 6]}>
        <RoundedBox args={[3.5, 0.55, 0.07]} radius={0.025}>
          <meshStandardMaterial color="#0f172a" roughness={0.15} metalness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0, 0.038]}>
          <boxGeometry args={[3.3, 0.36, 0.001]} />
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.85} toneMapped={false} />
        </mesh>
      </group>

      {/* L-shaped desk cluster */}
      <PremiumDesk position={[ 0,    0,  0]}   rotation={-0.12} screenColor="#60a5fa" />
      <PremiumDesk position={[ 3,    0, -2.2]} rotation={0.18}  screenColor="#3b82f6" />
      <PremiumDesk position={[-2.2,  0, -3.2]} rotation={0.28}  screenColor="#93c5fd" hasSecondMonitor={false} />

      {/* Large presentation wall */}
      <group position={[5.8, 1.6, -1.5]} rotation={[0, -Math.PI/2, 0]}>
        <RoundedBox args={[4.5, 2.6, 0.07]} radius={0.025}>
          <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.6} />
        </RoundedBox>
        <mesh position={[0, 0, 0.038]}>
          <boxGeometry args={[4.2, 2.3, 0.001]} />
          <meshBasicMaterial color="#0c4a9e" toneMapped={false} />
        </mesh>
        {/* Code on screen */}
        {[0.8, 0.55, 0.3, 0.05, -0.2, -0.45, -0.7].map((y, j) => (
          <mesh key={j} position={[(j%2 ? 0.2 : -0.3), y, 0.04]}>
            <boxGeometry args={[j%2 ? 2.2 : 3.2, 0.045, 0.001]} />
            <meshBasicMaterial color={j%3===0 ? '#38bdf8' : j%3===1 ? '#818cf8' : '#34d399'} transparent opacity={0.85} toneMapped={false} />
          </mesh>
        ))}
        {/* Screen glow */}
        <pointLight position={[0, 0, 0.5]} intensity={0.5} color="#3b82f6" distance={5} decay={2} />
      </group>

      {/* Whiteboard */}
      <group position={[5.7, 1.5, 3]} rotation={[0, -Math.PI/2, 0]}>
        <RoundedBox args={[2.8, 1.8, 0.05]} radius={0.02}>
          <meshStandardMaterial color="#f8fafc" roughness={0.95} />
        </RoundedBox>
        <mesh position={[0.3, 0.3, 0.028]}>
          <boxGeometry args={[1.8, 0.04, 0.001]} />
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.6} />
        </mesh>
      </group>

      {/* Plants */}
      <PremiumPlant position={[-4.5, 0, 0.5]} height={1.1} />
      <PremiumPlant position={[5.5, 0, -5]}   height={0.9} />

      <pointLight position={[0, 3.0, -1]} intensity={0.9} color="#dbeafe" distance={16} decay={2} />
    </group>
  )
}

/* ================================================================
   ZONE 2 — AUTOMATION CENTER  (AUTOMATE)
   ================================================================ */
function AutomationCenter() {
  const consoleRef = useRef()
  useFrame((s) => {
    const t = s.clock.elapsedTime
    if (consoleRef.current) consoleRef.current.rotation.y = t * 0.1
  })

  return (
    <group position={IT_ZONES.automationCenter.toArray()}>
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[6, 6.35, 72]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.30} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Central control console — hexagonal */}
      <group ref={consoleRef}>
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[1.55, 1.7, 1.44, 6]} />
          <meshStandardMaterial color="#0d1117" roughness={0.15} metalness={0.9} />
        </mesh>
        {/* Top hex panel */}
        <mesh position={[0, 1.45, 0]} rotation={[-Math.PI/2, 0, 0]}>
          <circleGeometry args={[1.55, 6]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.5} toneMapped={false} />
        </mesh>
        {/* 6 console screens */}
        {Array.from({length: 6}).map((_, i) => {
          const a = (i / 6) * Math.PI * 2
          return (
            <group key={i} position={[Math.cos(a)*1.72, 0.85, Math.sin(a)*1.72]} rotation={[0, -a, 0]}>
              <RoundedBox args={[0.6, 0.42, 0.028]} radius={0.01}>
                <meshStandardMaterial color="#111827" roughness={0.12} metalness={0.75} />
              </RoundedBox>
              <mesh position={[0, 0, 0.016]}>
                <boxGeometry args={[0.55, 0.38, 0.001]} />
                <meshBasicMaterial color={['#f59e0b','#fbbf24','#ef4444','#f59e0b','#10b981','#3b82f6'][i]} toneMapped={false} />
              </mesh>
            </group>
          )
        })}
      </group>

      {/* Server cabinets at back wall */}
      <group position={[-5, 0, -3.5]}>
        <PremiumServerRack position={[0,    0, 0]} ledColor="#f59e0b" accent="#fbbf24" />
        <PremiumServerRack position={[0.88, 0, 0]} ledColor="#f59e0b" accent="#f59e0b" />
      </group>

      {/* Workflow status wall */}
      <group position={[-5.8, 1.5, 1]} rotation={[0, Math.PI/2, 0]}>
        <RoundedBox args={[4, 2.2, 0.07]} radius={0.02}>
          <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.6} />
        </RoundedBox>
        {[-1.0, -0.2, 0.6].map((x, j) => (
          <mesh key={j} position={[x, 0, 0.038]}>
            <boxGeometry args={[1.1, 1.8, 0.001]} />
            <meshBasicMaterial color={['#92400e', '#78350f', '#451a03'][j]} toneMapped={false} />
          </mesh>
        ))}
        <pointLight position={[0, 0, 0.5]} intensity={0.6} color="#fef3c7" distance={6} decay={2} />
      </group>

      <PremiumPlant position={[4, 0, -4]} height={1.2} />
      <pointLight position={[0, 3.0, 0]} intensity={1.0} color="#fef9c3" distance={16} decay={2} />
    </group>
  )
}

/* ================================================================
   ZONE 3 — SERVER / CLOUD ROOM  (SCALE)
   ================================================================ */
function CloudRoom() {
  return (
    <group position={IT_ZONES.cloudRoom.toArray()}>
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[6.5, 6.85, 72]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.30} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Glass door entrance to server room */}
      <group position={[0.5, 0, 4]}>
        <RoundedBox args={[1.6, 3.8, 0.055]} radius={0.02} position={[0, 1.9, 0]}>
          <meshStandardMaterial color="#a8d4f0" transparent opacity={0.25} roughness={0.0} />
        </RoundedBox>
        <mesh position={[0, 3.82, 0]}>
          <boxGeometry args={[1.7, 0.05, 0.07]} />
          <meshStandardMaterial color="#c0ccd8" roughness={0.2} metalness={0.6} />
        </mesh>
        {/* door handle */}
        <mesh position={[0.7, 1.9, 0.04]}>
          <boxGeometry args={[0.04, 0.3, 0.04]} />
          <meshStandardMaterial color="#64748b" roughness={0.2} metalness={0.9} />
        </mesh>
      </group>

      {/* Server rack rows: 2 rows × 4 racks */}
      {[
        [0,   0,  0], [0.95, 0,  0], [1.9, 0,  0], [2.85, 0,  0],
        [0,   0, -1.6], [0.95, 0, -1.6], [1.9, 0, -1.6], [2.85, 0, -1.6],
      ].map(([x, y, z], i) => (
        <PremiumServerRack
          key={i}
          position={[x - 1.42, y, z]}
          ledColor={i % 4 === 0 ? '#4ade80' : '#22d3ee'}
          accent="#60a5fa"
        />
      ))}

      {/* Overhead cable management tray */}
      <mesh position={[1.43, 2.3, -0.8]}>
        <boxGeometry args={[3.5, 0.08, 2.0]} />
        <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.7} />
      </mesh>
      {/* Cable bundles */}
      {[-0.6, 0, 0.6].map((z, i) => (
        <mesh key={i} position={[1.43, 2.2, z]}>
          <cylinderGeometry args={[0.04, 0.04, 0.42, 6]} />
          <meshStandardMaterial color={['#0ea5e9', '#475569', '#60a5fa'][i]} roughness={0.8} metalness={0.3} />
        </mesh>
      ))}

      {/* Environmental monitoring screen */}
      <group position={[4.5, 1.5, 0]}>
        <RoundedBox args={[0.8, 0.55, 0.04]} radius={0.015} rotation={[0, -Math.PI/2, 0]}>
          <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.7} />
        </RoundedBox>
        <mesh position={[-0.022, 0, 0]} rotation={[0, -Math.PI/2, 0]}>
          <boxGeometry args={[0.74, 0.48, 0.001]} />
          <meshBasicMaterial color="#0369a1" toneMapped={false} />
        </mesh>
      </group>

      <pointLight position={[1.5, 3.0, -0.8]} intensity={0.9} color="#bfdbfe" distance={16} decay={2} />
    </group>
  )
}

/* ================================================================
   ZONE 4 — NETWORK OPS CENTER  (SYSTEMS)
   ================================================================ */
function NetworkOpsCenter() {
  const wallScreensRef = useRef([])
  useFrame((s) => {
    const t = s.clock.elapsedTime
    wallScreensRef.current.forEach((m, i) => {
      if (m && m.material) m.material.emissiveIntensity = 0.3 + Math.sin(t * 0.8 + i * 0.6) * 0.15
    })
  })

  return (
    <group position={IT_ZONES.networkOps.toArray()}>
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[6, 6.35, 72]} />
        <meshBasicMaterial color="#14b8a6" transparent opacity={0.30} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Curved NOC desk */}
      <mesh position={[0, 0.56, 0]}>
        <torusGeometry args={[2.2, 0.38, 10, 36, Math.PI]} />
        <meshStandardMaterial color="#f0f4f8" roughness={0.15} metalness={0.06} />
      </mesh>
      {/* Desk top surface */}
      <mesh position={[0, 0.77, -0.5]} rotation={[-Math.PI/2, 0, 0]}>
        <ringGeometry args={[1.82, 2.58, 36, 1, 0, Math.PI]} />
        <meshStandardMaterial color="#f0f4f8" roughness={0.12} metalness={0.04} />
      </mesh>

      {/* NOC operator monitors */}
      {[-2.0, -0.65, 0.65, 2.0].map((x, i) => {
        const ang = (x / 2.2) * (Math.PI / 4)
        return (
          <group key={i} position={[x, 1.1, -(2.2 - Math.abs(x) * 0.3)]} rotation={[0, ang, 0]}>
            <RoundedBox args={[0.58, 0.40, 0.025]} radius={0.01}>
              <meshStandardMaterial color="#111827" roughness={0.12} metalness={0.75} />
            </RoundedBox>
            <mesh position={[0, 0, 0.014]}>
              <boxGeometry args={[0.54, 0.36, 0.001]} />
              <meshBasicMaterial color="#0d9488" toneMapped={false} />
            </mesh>
          </group>
        )
      })}

      {/* Large NOC video wall (3×2 grid of screens) */}
      <group position={[0, 1.7, -4.5]}>
        <RoundedBox args={[6.5, 3.2, 0.07]} radius={0.025}>
          <meshStandardMaterial color="#0a0f1a" roughness={0.12} metalness={0.6} />
        </RoundedBox>
        {[-1.9, 0, 1.9].map((x, ci) => (
          [1.2, 0.1].map((y, ri) => (
            <mesh key={`${ci}-${ri}`} ref={el => wallScreensRef.current[ci*2+ri] = el}
              position={[x, y - 0.55, 0.038]}>
              <boxGeometry args={[1.7, 1.05, 0.001]} />
              <meshStandardMaterial color="#0f4c3a" emissive="#14b8a6" emissiveIntensity={0.3} toneMapped={false} />
            </mesh>
          ))
        ))}
        {/* Network topology lines on center top screen */}
        {[-0.5, 0, 0.5].map((x, i) => (
          <mesh key={i} position={[x, 0.65, 0.04]}>
            <boxGeometry args={[0.6, 0.03, 0.001]} />
            <meshBasicMaterial color="#5eead4" transparent opacity={0.8} toneMapped={false} />
          </mesh>
        ))}
        <pointLight position={[0, 0, 0.6]} intensity={0.7} color="#ccfbf1" distance={7} decay={2} />
      </group>

      <PremiumPlant position={[4, 0, -4]} height={1.3} />
      <PremiumPlant position={[-4, 0, 2]} height={0.9} />
      <pointLight position={[0, 3.0, -1]} intensity={0.9} color="#ccfbf1" distance={16} decay={2} />
    </group>
  )
}

/* ================================================================
   ZONE 5 — AI ANALYTICS CENTER  (INTELLIGENCE)
   ================================================================ */
function AIAnalyticsCenter() {
  const coreRef   = useRef()
  const orbitRef  = useRef()

  useFrame((s) => {
    const t = s.clock.elapsedTime
    if (coreRef.current) {
      const sc = 1 + Math.sin(t * 2.2) * 0.1
      coreRef.current.scale.setScalar(sc)
    }
    if (orbitRef.current) orbitRef.current.rotation.y = t * 0.35
  })

  return (
    <group position={IT_ZONES.aiCenter.toArray()}>
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[5.5, 5.85, 72]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.30} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Large data visualization wall */}
      <group position={[5.5, 1.8, 0]} rotation={[0, -Math.PI/2, 0]}>
        <RoundedBox args={[6.0, 3.2, 0.07]} radius={0.025}>
          <meshStandardMaterial color="#0a0f1a" roughness={0.12} metalness={0.6} />
        </RoundedBox>
        {/* 5 data panels */}
        {[-2.0, -0.9, 0.15, 1.15, 2.1].map((x, j) => (
          <mesh key={j} position={[x, 0, 0.038]}>
            <boxGeometry args={[0.8, 2.6, 0.001]} />
            <meshBasicMaterial color={['#0e7490','#0369a1','#0891b2','#0c4a6e','#164e63'][j]} toneMapped={false} />
          </mesh>
        ))}
        {/* Neural dots overlay */}
        {Array.from({length: 14}).map((_, i) => {
          const a = (i/14)*Math.PI*2
          return (
            <mesh key={`nd${i}`} position={[Math.cos(a)*1.6, Math.sin(a)*1.0, 0.04]}>
              <circleGeometry args={[0.038, 8]} />
              <meshBasicMaterial color="#22d3ee" toneMapped={false} />
            </mesh>
          )
        })}
        <pointLight position={[0, 0, 0.6]} intensity={0.8} color="#cffafe" distance={7} decay={2} />
      </group>

      {/* AI workstations */}
      <PremiumDesk position={[-1, 0, 1]}   rotation={ 0.1} screenColor="#22d3ee" />
      <PremiumDesk position={[ 2, 0, 2.5]} rotation={-0.15} screenColor="#0ea5e9" />

      {/* Floating AI sphere above center */}
      <Float speed={2.2} floatIntensity={0.4} rotationIntensity={0.6}>
        <group ref={orbitRef} position={[0, 2.6, 0]}>
          <mesh ref={coreRef}>
            <icosahedronGeometry args={[0.55, 2]} />
            <meshStandardMaterial color="#0ea5e9" emissive="#22d3ee" emissiveIntensity={0.5} roughness={0.1} metalness={0.6} wireframe={false} />
          </mesh>
          {/* Orbit ring */}
          <mesh rotation={[Math.PI/3, 0, 0]}>
            <torusGeometry args={[0.88, 0.018, 8, 80]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.7} toneMapped={false} />
          </mesh>
          <mesh rotation={[-Math.PI/5, 0.5, 0]}>
            <torusGeometry args={[0.72, 0.012, 6, 60]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.5} toneMapped={false} />
          </mesh>
        </group>
      </Float>

      <PremiumPlant position={[-4, 0, 3]} height={1.4} />
      <pointLight position={[2, 3.0, 1]} intensity={0.9} color="#cffafe" distance={16} decay={2} />
    </group>
  )
}

/* ================================================================
   ZONE 6 — INNOVATION HUB  (FUTURE)
   ================================================================ */
function InnovationHub() {
  const displayRef = useRef()
  useFrame((s) => {
    const t = s.clock.elapsedTime
    if (displayRef.current && displayRef.current.material) {
      displayRef.current.material.emissiveIntensity = 0.3 + Math.sin(t * 0.7) * 0.1
    }
  })

  const buildingShapes = useMemo(() => [
    { x: -18, z: -295, w: 8, h: 12, d: 6 }, { x: -8, z: -300, w: 6, h: 18, d: 5 },
    { x: 2,   z: -298, w: 5, h: 8,  d: 5 }, { x: 10, z: -296, w: 7, h: 14, d: 6 },
    { x: 20,  z: -302, w: 9, h: 10, d: 7 },
  ], [])

  return (
    <group position={IT_ZONES.innovationHub.toArray()}>
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[7, 7.35, 72]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.35} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Round meeting table — premium */}
      <group position={[0, 0, 2]}>
        <mesh position={[0, 0.78, 0]}>
          <cylinderGeometry args={[2.4, 2.4, 0.065, 48]} />
          <meshStandardMaterial color="#f0f4f8" roughness={0.08} metalness={0.06} />
        </mesh>
        {/* Table edge detail */}
        <mesh position={[0, 0.75, 0]}>
          <torusGeometry args={[2.4, 0.035, 8, 64]} />
          <meshStandardMaterial color="#c8d4e0" roughness={0.2} metalness={0.5} />
        </mesh>
        {/* Pedestal */}
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.14, 0.22, 0.76, 16]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.85} />
        </mesh>
        {/* 8 executive chairs */}
        {Array.from({length: 8}).map((_, i) => {
          const a = (i/8)*Math.PI*2
          const cx = Math.cos(a)*3.2, cz = Math.sin(a)*3.2
          return (
            <group key={i} position={[cx, 0, cz]} rotation={[0, a + Math.PI, 0]}>
              <RoundedBox args={[0.5, 0.04, 0.50]} radius={0.02} position={[0, 0.46, 0]}>
                <meshStandardMaterial color="#0f172a" roughness={0.82} metalness={0.05} />
              </RoundedBox>
              <mesh position={[0, 0.22, 0]}>
                <cylinderGeometry args={[0.036, 0.115, 0.26, 12]} />
                <meshStandardMaterial color="#64748b" roughness={0.3} metalness={0.85} />
              </mesh>
              <RoundedBox args={[0.48, 0.52, 0.045]} radius={0.02} position={[0, 0.74, -0.22]}>
                <meshStandardMaterial color="#0f172a" roughness={0.82} metalness={0.05} />
              </RoundedBox>
            </group>
          )
        })}
      </group>

      {/* City view window wall */}
      <group position={[0, 2.1, -7]}>
        <RoundedBox args={[16, 4.2, 0.06]} radius={0.02}>
          <meshStandardMaterial color="#a8d8f2" transparent opacity={0.22} roughness={0.0} metalness={0.05} />
        </RoundedBox>
        {/* Window frames */}
        {[-5, -1.5, 1.5, 5].map((x, i) => (
          <mesh key={i} position={[x, 0, 0.034]}>
            <boxGeometry args={[0.06, 4.2, 0.01]} />
            <meshStandardMaterial color="#b0c4d8" roughness={0.2} metalness={0.5} />
          </mesh>
        ))}
        {/* Daylight glow */}
        <pointLight position={[0, 0, 1.5]} intensity={0.4} color="#dbeafe" distance={12} decay={2} />
      </group>

      {/* City buildings outside window */}
      {buildingShapes.map((b, i) => (
        <group key={i} position={[b.x, b.h/2 + 0.01, b.z]}>
          <RoundedBox args={[b.w, b.h, b.d]} radius={0.1}>
            <meshStandardMaterial color="#b8ccd8" roughness={0.6} metalness={0.2} />
          </RoundedBox>
          {/* Window lights on buildings */}
          {Array.from({length: Math.floor(b.h/1.5)}).map((_, j) => (
            <mesh key={j} position={[0, (j - b.h/3) * 1.5, b.d/2 + 0.05]}>
              <boxGeometry args={[b.w * 0.6, 0.25, 0.01]} />
              <meshBasicMaterial color="#fef9c3" transparent opacity={0.4} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Large presentation screen */}
      <group position={[0, 1.8, -5.5]}>
        <RoundedBox ref={displayRef} args={[9, 3.0, 0.07]} radius={0.03}>
          <meshStandardMaterial color="#0a0f1a" roughness={0.12} metalness={0.6} emissive="#fbbf24" emissiveIntensity={0.3} />
        </RoundedBox>
        {[-2.8, 0, 2.8].map((x, j) => (
          <mesh key={j} position={[x, 0, 0.038]}>
            <boxGeometry args={[2.5, 2.5, 0.001]} />
            <meshBasicMaterial color={['#92400e','#a16207','#78350f'][j]} toneMapped={false} />
          </mesh>
        ))}
        <pointLight position={[0, 0, 0.8]} intensity={0.8} color="#fef9c3" distance={10} decay={2} />
      </group>

      {/* Corner plants */}
      {[[-7,0,-5],[7,0,-5],[-7,0,6],[7,0,6]].map(([x,y,z], i) => (
        <PremiumPlant key={i} position={[x,y,z]} height={1.0 + i*0.1} />
      ))}

      <pointLight position={[0, 3.5, 1]} intensity={1.2} color="#fef9c3" distance={18} decay={2} />
      <pointLight position={[0, 2.0, -5]} intensity={0.6} color="#fef3c7" distance={12} decay={2} />
    </group>
  )
}

/* ================================================================
   CANVAS TEXTURE for blackboard content
   ================================================================ */
function makeBoardTexture({ chapter, label, color, headingTop, headingBottom, body, items }) {
  const W = 1800, H = 1100
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const cx = cv.getContext('2d')

  // Blackboard background
  cx.fillStyle = '#050c05'
  cx.fillRect(0, 0, W, H)

  // Edge vignette
  const grd = cx.createRadialGradient(W/2, H/2, H*0.28, W/2, H/2, H*0.75)
  grd.addColorStop(0, 'rgba(0,0,0,0)')
  grd.addColorStop(1, 'rgba(0,0,0,0.50)')
  cx.fillStyle = grd; cx.fillRect(0, 0, W, H)

  // Chapter label
  cx.font = 'bold 28px Arial, sans-serif'
  cx.fillStyle = color
  cx.textAlign = 'center'
  cx.fillText(`${chapter}  ·  ${label}`, W/2, 72)

  // Divider
  cx.strokeStyle = color + '50'; cx.lineWidth = 2
  cx.beginPath(); cx.moveTo(W/2 - 150, 96); cx.lineTo(W/2 + 150, 96); cx.stroke()

  // Heading top (dim)
  cx.font = 'bold 90px Impact, Arial Black, sans-serif'
  cx.fillStyle = 'rgba(255,255,255,0.18)'
  cx.fillText(headingTop.toUpperCase(), W/2, 235)

  // Heading bottom (bright)
  const hLen = headingBottom.length
  const hSz  = hLen > 22 ? 78 : hLen > 16 ? 92 : 108
  cx.font = `bold ${hSz}px Impact, Arial Black, sans-serif`
  cx.fillStyle = '#ffffff'
  cx.fillText(headingBottom.toUpperCase(), W/2, 360)

  // Color bar
  cx.fillStyle = color; cx.fillRect(W/2 - 180, 392, 360, 4)

  // Body (word-wrap, max 2 lines)
  cx.font = '33px Arial, sans-serif'; cx.fillStyle = 'rgba(255,255,255,0.46)'
  let words = body.split(' '), line = '', by = 458
  for (let i = 0; i < words.length; i++) {
    const test = line + words[i] + ' '
    if (cx.measureText(test).width > 1380 && i > 0) {
      cx.fillText(line.trim(), W/2, by); line = words[i] + ' '; by += 46
      if (by > 540) break
    } else { line = test }
  }
  if (by <= 540) cx.fillText(line.trim(), W/2, by)

  // Feature items — 2 columns
  cx.font = 'bold 27px Arial, sans-serif'
  const mid = Math.ceil(items.length / 2)
  items.forEach((item, i) => {
    const col = i < mid ? 0 : 1
    const row = i < mid ? i : i - mid
    cx.fillStyle = color + 'cc'; cx.textAlign = 'left'
    cx.fillText('›  ' + item, col === 0 ? 130 : W/2 + 55, 610 + row * 58)
  })

  const tex = new THREE.CanvasTexture(cv)
  tex.minFilter = THREE.LinearFilter
  tex.generateMipmaps = false
  return tex
}

/* ================================================================
   ZONE BLACKBOARD — physical screen with canvas texture
   Uses useEffect + direct material ref for reliable texture rendering
   ================================================================ */
function ZoneBlackboard({ position, rotationY = 0, color, chapter, label, headingTop, headingBottom, body, items }) {
  const boardMeshRef = useRef()

  useEffect(() => {
    if (!boardMeshRef.current) return

    const W = 1800, H = 1200
    const cv = document.createElement('canvas')
    cv.width = W; cv.height = H
    const cx = cv.getContext('2d')

    // ── Background ──
    cx.fillStyle = '#040b04'
    cx.fillRect(0, 0, W, H)

    // Vignette
    const grd = cx.createRadialGradient(W/2, H/2, H*0.22, W/2, H/2, H*0.72)
    grd.addColorStop(0, 'rgba(0,0,0,0)')
    grd.addColorStop(1, 'rgba(0,0,0,0.5)')
    cx.fillStyle = grd; cx.fillRect(0, 0, W, H)

    // ── Chapter label ──
    cx.font = 'bold 30px Arial, sans-serif'
    cx.fillStyle = color; cx.textAlign = 'center'
    cx.fillText(`${chapter}  ·  ${label}`, W/2, 78)

    // Rule
    cx.strokeStyle = color + '45'; cx.lineWidth = 2
    cx.beginPath(); cx.moveTo(W/2-130, 102); cx.lineTo(W/2+130, 102); cx.stroke()

    // ── Heading top (ghost) ──
    cx.font = 'bold 88px Impact, Arial Black, sans-serif'
    cx.fillStyle = 'rgba(255,255,255,0.16)'
    cx.fillText(headingTop.toUpperCase(), W/2, 240)

    // ── Heading bottom (bright) ──
    const hLen = headingBottom.length
    const hSz  = hLen > 24 ? 72 : hLen > 18 ? 86 : 100
    cx.font = `bold ${hSz}px Impact, Arial Black, sans-serif`
    cx.fillStyle = '#ffffff'
    cx.fillText(headingBottom.toUpperCase(), W/2, 368)

    // Color bar
    cx.fillStyle = color; cx.fillRect(W/2 - 200, 400, 400, 5)

    // ── Body text (word wrap) ──
    cx.font = '34px Arial, sans-serif'; cx.fillStyle = 'rgba(255,255,255,0.48)'
    let words = body.split(' '), line = '', by = 466
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + ' '
      if (cx.measureText(test).width > 1420 && i > 0) {
        cx.fillText(line.trim(), W/2, by); line = words[i] + ' '; by += 48
        if (by > 562) break
      } else line = test
    }
    if (by <= 562) cx.fillText(line.trim(), W/2, by)

    // ── Feature items 2-col ──
    cx.font = 'bold 28px Arial, sans-serif'
    const mid = Math.ceil(items.length / 2)
    items.forEach((item, i) => {
      const col = i < mid ? 0 : 1
      const row = i < mid ? i : i - mid
      cx.fillStyle = color + 'cc'; cx.textAlign = 'left'
      cx.fillText('›  ' + item, col === 0 ? 130 : W/2 + 60, 628 + row * 60)
    })

    // Apply texture directly — guaranteed to work
    const tex = new THREE.CanvasTexture(cv)
    tex.minFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    boardMeshRef.current.material.map = tex
    boardMeshRef.current.material.needsUpdate = true
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Wooden/metal frame */}
      <RoundedBox args={[6.6, 4.6, 0.15]} radius={0.06}>
        <meshStandardMaterial color="#2b1603" roughness={0.88} metalness={0.06} />
      </RoundedBox>
      {/* Dark board surface — texture applied via ref in useEffect */}
      <mesh ref={boardMeshRef} position={[0, 0, 0.082]}>
        <planeGeometry args={[6.2, 4.3]} />
        <meshBasicMaterial color="#040b04" />
      </mesh>
      {/* Zone accent top stripe */}
      <mesh position={[0, 2.08, 0.085]}>
        <planeGeometry args={[6.2, 0.07]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {/* Soft glow toward viewer */}
      <pointLight position={[0, 0, 2.5]} intensity={0.55} color={color} distance={10} decay={2} />
    </group>
  )
}

/* ================================================================
   ALL ZONE BOARDS — elevated above furniture (Y=3.0), facing corridor
   ================================================================ */
function AllZoneBoards() {
  return (
    <>
      {/* DevLab board — right side, faces -X. Raised above desk level */}
      <ZoneBlackboard
        position={[13, 3.0, -54]} rotationY={Math.PI / 2}
        chapter="NODE 01" label="BUILD" color="#3b82f6"
        headingTop="First we" headingBottom="Build the foundation."
        body="Solid digital infrastructure — websites, portals, SaaS platforms — your entire business stack will stand on."
        items={['HIGH-PERFORMANCE WEBSITES','CUSTOMER PORTALS','SAAS PLATFORMS','MOBILE APPLICATIONS','BUSINESS APPLICATIONS']}
      />
      {/* AutomationCenter board — left side, faces +X */}
      <ZoneBlackboard
        position={[-13, 3.0, -97]} rotationY={-Math.PI / 2}
        chapter="NODE 02" label="AUTOMATE" color="#f59e0b"
        headingTop="Then we" headingBottom="Automate the flows."
        body="Intelligent automation eliminates manual tasks, connects systems, and lets digital workers handle the rest."
        items={['AI AGENTS','VOICE AI WORKERS','WORKFLOW AUTOMATION','KNOWLEDGE ASSISTANTS','DIGITAL EMPLOYEES']}
      />
      {/* CloudRoom board — right side */}
      <ZoneBlackboard
        position={[13, 3.0, -144]} rotationY={Math.PI / 2}
        chapter="NODE 03" label="SCALE" color="#60a5fa"
        headingTop="Then we" headingBottom="Scale without limits."
        body="Resilient cloud infrastructure scales capacity and operations without proportionally scaling complexity or overhead."
        items={['CUSTOMER ACQUISITION','OPERATIONAL INTELLIGENCE','STANDARDISED OPERATIONS','DECISION SUPPORT','ACCELERATED GROWTH']}
      />
      {/* NetworkOps board — left side */}
      <ZoneBlackboard
        position={[-13, 3.0, -193]} rotationY={-Math.PI / 2}
        chapter="NODE 04" label="SYSTEMS" color="#14b8a6"
        headingTop="Every business runs on" headingBottom="Five core systems."
        body="Five interconnected systems — when properly connected, growth accelerates. When siloed, friction multiplies."
        items={['CUSTOMER GROWTH','CUSTOMER EXPERIENCE','BUSINESS OPERATIONS','WORKFORCE PRODUCTIVITY','OPERATIONAL INTELLIGENCE']}
      />
      {/* AICenter board — right side */}
      <ZoneBlackboard
        position={[10, 3.0, -237]} rotationY={Math.PI / 2}
        chapter="NODE 05" label="INTELLIGENCE" color="#22d3ee"
        headingTop="You can't improve" headingBottom="What you can't see."
        body="Real-time dashboards, operational analytics, and AI-powered insights transform raw data into confident decisions."
        items={['EXECUTIVE DASHBOARDS','OPERATIONAL ANALYTICS','AI-POWERED INSIGHTS','MULTI-LOCATION VISIBILITY','DECISION SUPPORT']}
      />
      {/* InnovationHub board — center back wall, faces camera */}
      <ZoneBlackboard
        position={[0, 3.0, -278]} rotationY={0}
        chapter="DESTINATION" label="FUTURE" color="#fbbf24"
        headingTop="The future belongs to" headingBottom="Smarter businesses."
        body="The question isn't whether AI will reshape your industry — it's whether you'll architect the change."
        items={['DIGITAL TRANSFORMATION','AI-FIRST OPERATIONS','INTELLIGENT AUTOMATION','DATA-DRIVEN GROWTH']}
      />
    </>
  )
}

/* ================================================================
   BOARD CAMERA CONFIGURATIONS — camera zooms to face each board
   Boards are at Y=3.0. Camera at Y=1.6 looks slightly upward.
   X positions keep camera in corridor (clear of furniture).
   ================================================================ */
const BOARD_CAMS = [
  { range: [0.14, 0.29], pos: new THREE.Vector3( 4, 1.6,  -54), look: new THREE.Vector3( 13, 3.0,  -54) },
  { range: [0.31, 0.46], pos: new THREE.Vector3(-4, 1.6,  -97), look: new THREE.Vector3(-13, 3.0,  -97) },
  { range: [0.48, 0.63], pos: new THREE.Vector3( 4, 1.6, -144), look: new THREE.Vector3( 13, 3.0, -144) },
  { range: [0.65, 0.79], pos: new THREE.Vector3(-4, 1.6, -193), look: new THREE.Vector3(-13, 3.0, -193) },
  { range: [0.81, 0.93], pos: new THREE.Vector3( 3, 1.6, -237), look: new THREE.Vector3( 10, 3.0, -237) },
  { range: [0.93, 1.00], pos: new THREE.Vector3( 0, 1.6, -260), look: new THREE.Vector3(  0, 3.0, -278) },
]

/* ================================================================
   CHASE CAMERA — follows character, zooms to blackboards
   ================================================================ */
function ChaseCamera({ progress }) {
  const tmpPos    = useMemo(() => new THREE.Vector3(), [])
  const tmpTan    = useMemo(() => new THREE.Vector3(), [])
  const normalPos = useMemo(() => new THREE.Vector3(), [])
  const normalLk  = useMemo(() => new THREE.Vector3(), [])
  const blendPos  = useMemo(() => new THREE.Vector3(), [])
  const blendLk   = useMemo(() => new THREE.Vector3(), [])

  useFrame((state) => {
    const p = progress.current
    const t = state.clock.elapsedTime

    // ── Normal follow camera ──
    CURVE.getPointAt(clamp(p, 0, 1), tmpPos)
    CURVE.getTangentAt(clamp(p, 0.0001, 0.9999), tmpTan)
    const back = tmpTan.clone().multiplyScalar(-4.8)
    const sway = Math.sin(t * 0.22 + p * 12) * 0.16
    const side = new THREE.Vector3(-tmpTan.z, 0, tmpTan.x).normalize()
    normalPos.copy(tmpPos).add(back).addScaledVector(new THREE.Vector3(0,1,0), 1.62).addScaledVector(side, sway)
    normalLk.copy(tmpPos).add(tmpTan.clone().multiplyScalar(7.5)).add(new THREE.Vector3(0, 0.85, 0))

    // ── Check if we're in a board zoom range ──
    let zoom = 0, bc = null
    for (const b of BOARD_CAMS) {
      if (p >= b.range[0] && p <= b.range[1]) {
        const n = (p - b.range[0]) / (b.range[1] - b.range[0]) // 0→1
        zoom = Math.sin(n * Math.PI)   // smooth 0 → 1 → 0
        bc = b
        break
      }
    }

    if (bc && zoom > 0.01) {
      // Blend toward board camera
      blendPos.copy(normalPos).lerp(bc.pos, zoom)
      blendLk.copy(normalLk).lerp(bc.look, zoom)
    } else {
      blendPos.copy(normalPos)
      blendLk.copy(normalLk)
    }

    state.camera.position.lerp(blendPos, 0.08)
    state.camera.lookAt(blendLk)
  })
  return null
}

/* ================================================================
   OFFICE ATMOSPHERE (subtle dust motes)
   ================================================================ */
function OfficeDust({ count = 450 }) {
  const ref    = useRef()
  const matRef = useRef()
  const { positions, randoms } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const rnd = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i*3]   = (Math.random()-0.5)*42
      pos[i*3+1] = 0.3 + Math.random()*3.2
      pos[i*3+2] = -Math.random()*282
      rnd[i] = Math.random()
    }
    return { positions: pos, randoms: rnd }
  }, [count])

  useFrame((s) => { if (matRef.current) matRef.current.uniforms.uTime.value = s.clock.elapsedTime })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-aRandom"  count={count} array={randoms}   itemSize={1} />
      </bufferGeometry>
      <shaderMaterial ref={matRef} transparent depthWrite={false}
        uniforms={{ uTime: { value: 0 } }}
        vertexShader={`attribute float aRandom; uniform float uTime; void main() { vec3 p=position; p.y+=sin(uTime*(0.3+aRandom*0.4)+aRandom*6.28)*0.07; p.x+=sin(uTime*(0.2+aRandom*0.3)+aRandom*3.14)*0.055; vec4 mv=modelViewMatrix*vec4(p,1.0); gl_PointSize=(0.7+aRandom*1.3)*(75.0/-mv.z); gl_Position=projectionMatrix*mv; }`}
        fragmentShader={`void main() { vec2 uv=gl_PointCoord-0.5; float a=smoothstep(0.5,0.0,length(uv)); gl_FragColor=vec4(0.75,0.85,0.96,a*0.22); }`}
      />
    </points>
  )
}

/* ================================================================
   MAIN SCENE
   ================================================================ */
export default function Scene3D() {
  const progress  = useRef(0)
  const [mounted,  setMounted]  = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    setMounted(true)
    setIsMobile(window.innerWidth < 768)
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      progress.current = h > 0 ? clamp(window.scrollY / h, 0, 1) : 0
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!mounted) return null

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Canvas
        camera={{ position: [0, 1.62, 6], fov: 50, near: 0.1, far: 400 }}
        gl={{ antialias: !isMobile, alpha: false, powerPreference: 'high-performance' }}
        dpr={isMobile ? [1, 1] : [1, 1.5]}
      >
        <color attach="background" args={['#eef2f9']} />
        <fog attach="fog" args={['#e4eaf6', 38, 180]} />

        {/* Premium HDRI environment — neutral office lighting for all materials */}
        <Environment preset="city" />

        {/* Supplemental directional light for crisp shadows */}
        <directionalLight
          position={[8, 14, -40]}
          intensity={0.7}
          color="#fff8f0"
        />
        <directionalLight position={[-10, 8, -100]} intensity={0.3} color="#f0f8ff" />

        <Suspense fallback={null}>
          <ChaseCamera progress={progress} />
          <WalkingCharacter progress={progress} />
          <DigitalTrail progress={progress} />

          {/* Office structure */}
          <OfficeFloor />
          <OfficeCeiling />
          <CeilingLights />
          <OfficeColumns />
          <OfficeWalls />
          <OfficeLobby />

          {/* Glass partitions between zones */}
          <GlassPartition z={-72}  label="DEV LAB"    color="#3b82f6" />
          <GlassPartition z={-120} label="AUTOMATION"  color="#f59e0b" />
          <GlassPartition z={-167} label="CLOUD ROOM"  color="#60a5fa" />
          <GlassPartition z={-215} label="NETWORK OPS" color="#14b8a6" />
          <GlassPartition z={-255} label="AI CENTER"   color="#22d3ee" />

          {/* IT Ecosystem zones */}
          <DevLab />
          <AutomationCenter />
          <CloudRoom />
          <NetworkOpsCenter />
          <AIAnalyticsCenter />
          <InnovationHub />

          {/* Zone blackboards — camera zooms to these when in range */}
          <AllZoneBoards />

          <OfficeDust count={isMobile ? 160 : 450} />
        </Suspense>

        {!isMobile && (
          <EffectComposer multisampling={0} disableNormalPass>
            <Bloom intensity={0.35} luminanceThreshold={0.88} luminanceSmoothing={0.9} mipmapBlur radius={0.55} />
            <Vignette eskil={false} offset={0.12} darkness={0.25} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  )
}
