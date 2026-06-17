'use client'
import { Canvas, useFrame, extend } from '@react-three/fiber'
import { shaderMaterial } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { useRef, useEffect, useState, useMemo, Suspense } from 'react'
import * as THREE from 'three'

const clamp = (x, a, b) => Math.min(Math.max(x, a), b)
const lerp = (a, b, t) => a + (b - a) * t

/* ===================================================
   STAR FIELD SHADER  (keep the gorgeous space backdrop)
   =================================================== */
const StarFieldMaterial = shaderMaterial(
  { uTime: 0, uSize: 1.6 },
  /* vertex */
  `attribute float aRandom;
  attribute vec3 aColor;
  varying float vRandom;
  varying vec3 vColor;
  uniform float uTime;
  uniform float uSize;
  void main() {
    vRandom = aRandom;
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float tw = 0.5 + 0.5 * sin(uTime * (1.0 + aRandom * 2.0) + aRandom * 6.28);
    float pulse = mix(0.35, 1.0, tw);
    gl_PointSize = uSize * (0.7 + aRandom * 2.5) * pulse * (340.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }`,
  /* fragment */
  `varying float vRandom;
  varying vec3 vColor;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float alpha = smoothstep(0.5, 0.0, d);
    vec3 col = vColor * (0.8 + smoothstep(0.18, 0.0, d) * 1.6);
    float cross = (smoothstep(0.02, 0.0, abs(uv.x)) + smoothstep(0.02, 0.0, abs(uv.y))) * step(0.7, vRandom);
    col += vColor * cross * 0.6;
    gl_FragColor = vec4(col, alpha);
  }`
)

extend({ StarFieldMaterial })

/* ===================================================
   PATH  — keeps same journey structure
   =================================================== */
const WAYPOINTS = [
  new THREE.Vector3( 0,  0,    0),
  new THREE.Vector3( 0,  2,   -3),
  new THREE.Vector3( 0,  6,  -10),
  new THREE.Vector3( 1,  8,  -22),
  new THREE.Vector3( 5,  7,  -42),
  new THREE.Vector3( 8,  4,  -58),
  new THREE.Vector3(-3,  3,  -82),
  new THREE.Vector3(-9,  1, -100),
  new THREE.Vector3( 4,  6, -130),
  new THREE.Vector3(10,  8, -148),
  new THREE.Vector3(-6, -1, -178),
  new THREE.Vector3(-9, -2, -196),
  new THREE.Vector3( 3,  4, -222),
  new THREE.Vector3( 6,  3, -238),
  new THREE.Vector3( 0,  1, -262),
]
const CURVE = new THREE.CatmullRomCurve3(WAYPOINTS, false, 'catmullrom', 0.5)

/* ===================================================
   IT ECOSYSTEM NODE POSITIONS
   same positions as the old planets — now IT structures
   =================================================== */
const IT_NODES = {
  serverFarm:    new THREE.Vector3( 11,  7,  -52),
  automationHub: new THREE.Vector3(-12,  1,  -92),
  cloudCluster:  new THREE.Vector3( 13,  9, -140),
  networkMatrix: new THREE.Vector3(-13, -3, -188),
  neuralCore:    new THREE.Vector3(  9,  4, -232),
  techNexus:     new THREE.Vector3(  0,  1, -270),
}

/* ===================================================
   WALKING TECH CHARACTER  (replaces rocket)
   =================================================== */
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

  const tmpPos     = useMemo(() => new THREE.Vector3(), [])
  const tmpTangent = useMemo(() => new THREE.Vector3(), [])
  const tmpLook    = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, delta) => {
    if (!characterRef.current) return
    const t = state.clock.elapsedTime
    const p = progress.current

    // --- position on path ---
    CURVE.getPointAt(clamp(p, 0, 1), tmpPos)
    CURVE.getTangentAt(clamp(p, 0.0001, 0.9999), tmpTangent)
    characterRef.current.position.copy(tmpPos)
    tmpLook.copy(tmpPos).add(tmpTangent)
    characterRef.current.lookAt(tmpLook)

    // --- walk cycle accumulates as user scrolls ---
    const dp = p - prevProg.current
    prevProg.current = p
    walkAcc.current += Math.abs(dp) * 220

    const swing = Math.sin(walkAcc.current) * 0.6
    if (leftLegRef.current)  leftLegRef.current.rotation.x  =  swing
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing
    if (leftArmRef.current)  leftArmRef.current.rotation.x  = -swing * 0.55
    if (rightArmRef.current) rightArmRef.current.rotation.x =  swing * 0.55

    // slight body bob
    if (bodyRef.current) {
      bodyRef.current.position.y = Math.abs(Math.sin(walkAcc.current)) * 0.04
    }
    // idle head micro-movement
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.45) * 0.06
    }
  })

  const DARK    = '#0f172a'
  const SUIT    = '#1e293b'
  const TRIM    = '#22d3ee'
  const METAL   = '#94a3b8'
  const VISOR   = '#00d4ff'

  return (
    <group ref={characterRef}>
      <group ref={bodyRef}>

        {/* ---- TORSO ---- */}
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[0.30, 0.40, 0.20]} />
          <meshStandardMaterial color={SUIT} roughness={0.3} metalness={0.85} />
        </mesh>
        {/* chest emissive panel */}
        <mesh position={[0, 0.49, 0.101]}>
          <boxGeometry args={[0.13, 0.16, 0.01]} />
          <meshBasicMaterial color={TRIM} toneMapped={false} />
        </mesh>
        {/* shoulder pads */}
        {[-1, 1].map(s => (
          <mesh key={s} position={[s * 0.19, 0.60, 0]}>
            <boxGeometry args={[0.08, 0.08, 0.22]} />
            <meshStandardMaterial color={DARK} roughness={0.3} metalness={0.9} />
          </mesh>
        ))}

        {/* ---- HEAD ---- */}
        <group ref={headRef} position={[0, 0.76, 0]}>
          {/* helmet */}
          <mesh>
            <boxGeometry args={[0.24, 0.24, 0.24]} />
            <meshStandardMaterial color={METAL} roughness={0.2} metalness={0.9} />
          </mesh>
          {/* visor */}
          <mesh position={[0, 0.01, 0.121]}>
            <boxGeometry args={[0.17, 0.11, 0.01]} />
            <meshBasicMaterial color={VISOR} transparent opacity={0.85} toneMapped={false} />
          </mesh>
          {/* antenna */}
          <mesh position={[0.07, 0.16, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.16, 6]} />
            <meshStandardMaterial color={METAL} roughness={0.3} metalness={0.9} />
          </mesh>
          <mesh position={[0.07, 0.245, 0]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshBasicMaterial color={TRIM} toneMapped={false} />
          </mesh>
          {/* visor glow */}
          <pointLight position={[0, 0, 0.3]} intensity={0.4} color={VISOR} distance={0.7} decay={2} />
        </group>

        {/* ---- LEFT ARM pivot ---- */}
        <group ref={leftArmRef} position={[0.21, 0.56, 0]}>
          <mesh position={[0, -0.17, 0]}>
            <cylinderGeometry args={[0.048, 0.035, 0.34, 8]} />
            <meshStandardMaterial color={SUIT} roughness={0.3} metalness={0.8} />
          </mesh>
          {/* glove */}
          <mesh position={[0, -0.36, 0]}>
            <boxGeometry args={[0.07, 0.07, 0.07]} />
            <meshStandardMaterial color={DARK} roughness={0.5} metalness={0.6} />
          </mesh>
        </group>

        {/* ---- RIGHT ARM pivot ---- */}
        <group ref={rightArmRef} position={[-0.21, 0.56, 0]}>
          <mesh position={[0, -0.17, 0]}>
            <cylinderGeometry args={[0.048, 0.035, 0.34, 8]} />
            <meshStandardMaterial color={SUIT} roughness={0.3} metalness={0.8} />
          </mesh>
          {/* glove */}
          <mesh position={[0, -0.36, 0]}>
            <boxGeometry args={[0.07, 0.07, 0.07]} />
            <meshStandardMaterial color={DARK} roughness={0.5} metalness={0.6} />
          </mesh>
        </group>

        {/* ---- HIP ---- */}
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.26, 0.10, 0.17]} />
          <meshStandardMaterial color={DARK} roughness={0.4} metalness={0.8} />
        </mesh>

        {/* ---- LEFT LEG pivot ---- */}
        <group ref={leftLegRef} position={[0.09, 0.20, 0]}>
          <mesh position={[0, -0.21, 0]}>
            <cylinderGeometry args={[0.065, 0.052, 0.42, 8]} />
            <meshStandardMaterial color={SUIT} roughness={0.4} metalness={0.75} />
          </mesh>
          {/* knee pad */}
          <mesh position={[0, -0.14, 0.05]}>
            <boxGeometry args={[0.08, 0.07, 0.04]} />
            <meshStandardMaterial color={DARK} roughness={0.3} metalness={0.9} />
          </mesh>
          {/* boot */}
          <mesh position={[0, -0.45, 0.04]}>
            <boxGeometry args={[0.10, 0.08, 0.16]} />
            <meshStandardMaterial color={DARK} roughness={0.5} metalness={0.65} />
          </mesh>
        </group>

        {/* ---- RIGHT LEG pivot ---- */}
        <group ref={rightLegRef} position={[-0.09, 0.20, 0]}>
          <mesh position={[0, -0.21, 0]}>
            <cylinderGeometry args={[0.065, 0.052, 0.42, 8]} />
            <meshStandardMaterial color={SUIT} roughness={0.4} metalness={0.75} />
          </mesh>
          {/* knee pad */}
          <mesh position={[0, -0.14, 0.05]}>
            <boxGeometry args={[0.08, 0.07, 0.04]} />
            <meshStandardMaterial color={DARK} roughness={0.3} metalness={0.9} />
          </mesh>
          {/* boot */}
          <mesh position={[0, -0.45, 0.04]}>
            <boxGeometry args={[0.10, 0.08, 0.16]} />
            <meshStandardMaterial color={DARK} roughness={0.5} metalness={0.65} />
          </mesh>
        </group>

      </group>

      {/* character ambient glow */}
      <pointLight intensity={0.35} color={TRIM} distance={2.2} decay={2} />
    </group>
  )
}

/* ===================================================
   DIGITAL FOOTPRINT TRAIL  (replaces exhaust)
   =================================================== */
function DigitalTrail({ progress }) {
  const COUNT = 80
  const ref = useRef()
  const data = useMemo(() => ({
    positions: new Float32Array(COUNT * 3),
    ages: new Float32Array(COUNT).fill(1),
  }), [])
  const head = useRef(0)
  const tmpPos     = useMemo(() => new THREE.Vector3(), [])
  const tmpTangent = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, delta) => {
    if (!ref.current) return
    const p = progress.current
    CURVE.getPointAt(clamp(p, 0, 1), tmpPos)
    CURVE.getTangentAt(clamp(p, 0.0001, 0.9999), tmpTangent)

    const spawn = tmpPos.clone().add(tmpTangent.clone().multiplyScalar(-0.25))
    spawn.y -= 0.38
    spawn.x += (Math.random() - 0.5) * 0.12
    spawn.z += (Math.random() - 0.5) * 0.12

    const i = head.current
    data.positions[i * 3]     = spawn.x
    data.positions[i * 3 + 1] = spawn.y
    data.positions[i * 3 + 2] = spawn.z
    data.ages[i] = 0
    head.current = (i + 1) % COUNT

    for (let k = 0; k < COUNT; k++) data.ages[k] = Math.min(1, data.ages[k] + delta * 0.9)
    ref.current.geometry.attributes.position.needsUpdate = true
    ref.current.geometry.attributes.aAge.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={COUNT} array={data.positions} itemSize={3} />
        <bufferAttribute attach="attributes-aAge"      count={COUNT} array={data.ages}      itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={`
          attribute float aAge;
          varying float vAge;
          void main() {
            vAge = aAge;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            float life = clamp(1.0 - aAge, 0.0, 1.0);
            gl_PointSize = (2.0 + 8.0 * life) * (120.0 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }
        `}
        fragmentShader={`
          varying float vAge;
          void main() {
            vec2 uv = gl_PointCoord - 0.5;
            float d = length(uv);
            float a = smoothstep(0.5, 0.0, d);
            float life = clamp(1.0 - vAge, 0.0, 1.0);
            vec3 col = vec3(0.13, 0.83, 0.94) * life * 1.6;
            gl_FragColor = vec4(col, a * life * 0.65);
          }
        `}
      />
    </points>
  )
}

/* ===================================================
   IT ECOSYSTEM OBJECTS
   =================================================== */

/* ---------- 01 · SERVER FARM  (BUILD) ---------- */
function ServerFarm() {
  const glowRingRef = useRef()
  const holoRef     = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (glowRingRef.current) {
      const s = 1 + Math.sin(t * 1.1) * 0.035
      glowRingRef.current.scale.setScalar(s)
    }
    if (holoRef.current) {
      holoRef.current.rotation.y = t * 0.22
      holoRef.current.position.y = 2.3 + Math.sin(t * 0.8) * 0.12
    }
  })

  const racks = [
    [-1.5, 0, 0], [0, 0, 0], [1.5, 0, 0],
    [-1.5, 0, -1.8], [0, 0, -1.8], [1.5, 0, -1.8],
  ]

  return (
    <group position={IT_NODES.serverFarm.toArray()}>
      {/* circular platform */}
      <mesh position={[0, -1.5, -0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[4.0, 4.0, 0.12, 32]} />
        <meshStandardMaterial color="#050d1e" roughness={0.15} metalness={0.95} />
      </mesh>
      {/* glow ring */}
      <mesh ref={glowRingRef} position={[0, -1.43, -0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.2, 3.55, 64]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.35} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* racks */}
      {racks.map(([x, y, z], ri) => (
        <group key={ri} position={[x, y, z]}>
          {/* chassis */}
          <mesh>
            <boxGeometry args={[1.1, 2.6, 0.75]} />
            <meshStandardMaterial color="#08131f" roughness={0.25} metalness={0.92} />
          </mesh>
          {/* server blades */}
          {Array.from({ length: 8 }).map((_, bi) => (
            <group key={bi}>
              <mesh position={[0, 0.9 - bi * 0.26, 0.38]}>
                <boxGeometry args={[0.95, 0.21, 0.04]} />
                <meshStandardMaterial color="#132238" roughness={0.2} metalness={0.88} />
              </mesh>
              {/* LED */}
              <mesh position={[0.38, 0.9 - bi * 0.26, 0.41]}>
                <boxGeometry args={[0.04, 0.07, 0.01]} />
                <meshBasicMaterial color={bi % 3 === 1 ? '#4ade80' : '#22d3ee'} toneMapped={false} />
              </mesh>
            </group>
          ))}
          {/* vertical LED strip */}
          <mesh position={[0.50, 0, 0.33]}>
            <boxGeometry args={[0.025, 2.3, 0.015]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.75} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* holographic status display above */}
      <group ref={holoRef} position={[0, 2.3, -0.9]}>
        <mesh rotation={[-0.25, 0, 0]}>
          <planeGeometry args={[2.2, 0.9]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.06} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
        {/* scan lines */}
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={i} position={[0, 0.35 - i * 0.14, 0.001]} rotation={[-0.25, 0, 0]}>
            <planeGeometry args={[2.0, 0.01]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.22} toneMapped={false} />
          </mesh>
        ))}
      </group>

      <pointLight intensity={1.1} color="#22d3ee" distance={12} decay={2.2} />
    </group>
  )
}

/* ---------- 02 · AUTOMATION HUB  (AUTOMATE) ---------- */
function AutomationHub() {
  const wholeGroupRef = useRef()
  const ring1Ref      = useRef()
  const ring2Ref      = useRef()

  const nodePositions = useMemo(() =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2
      return new THREE.Vector3(Math.cos(a) * 3.8, (i % 3 - 1) * 1.3, Math.sin(a) * 3.8)
    })
  , [])

  // Lines from center to each node (static in local space → rotate as one unit)
  const lineObjs = useMemo(() =>
    nodePositions.map(pos => {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), pos])
      const mat = new THREE.LineBasicMaterial({ color: '#f59e0b', transparent: true, opacity: 0.40 })
      return new THREE.Line(geo, mat)
    })
  , [nodePositions])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    // Whole structure rotates together — connections always valid
    if (wholeGroupRef.current) wholeGroupRef.current.rotation.y = t * 0.22
    if (ring1Ref.current) ring1Ref.current.rotation.y = t * 0.18
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = -t * 0.12
      ring2Ref.current.rotation.z = Math.sin(t * 0.4) * 0.15
    }
  })

  return (
    <group position={IT_NODES.automationHub.toArray()}>
      {/* Hub + nodes + lines all rotate together */}
      <group ref={wholeGroupRef}>
        {/* central hexagonal prism */}
        <mesh>
          <cylinderGeometry args={[1.0, 1.0, 1.8, 6]} />
          <meshStandardMaterial color="#1c0d00" roughness={0.2} metalness={0.88} emissive="#f59e0b" emissiveIntensity={0.35} />
        </mesh>
        {/* hex top glow */}
        <mesh position={[0, 0.91, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.0, 6]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.5} toneMapped={false} />
        </mesh>
        {/* connection lines */}
        {lineObjs.map((l, i) => <primitive key={i} object={l} />)}
        {/* orbiting nodes (static in group → appear to orbit as group rotates) */}
        {nodePositions.map((pos, i) => (
          <mesh key={i} position={pos.toArray()}>
            <sphereGeometry args={[0.28, 14, 14]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.9} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* outer orbital rings — independent rotation */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[4.6, 0.045, 8, 120]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.55} toneMapped={false} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[0.6, 0, 0]}>
        <torusGeometry args={[5.0, 0.025, 6, 100]} />
        <meshBasicMaterial color="#fde68a" transparent opacity={0.35} toneMapped={false} />
      </mesh>

      <pointLight intensity={1.2} color="#f59e0b" distance={14} decay={2.2} />
    </group>
  )
}

/* ---------- 03 · CLOUD CLUSTER  (SCALE) ---------- */
function CloudCluster() {
  const groupRef = useRef()
  const coreRef  = useRef()

  const cloudBalls = useMemo(() => [
    { pos: new THREE.Vector3( 0,   0,    0), r: 2.2 },  // core
    { pos: new THREE.Vector3( 2.8, 1.0,  0), r: 1.4 },
    { pos: new THREE.Vector3(-2.5, 0.8, -0.5), r: 1.6 },
    { pos: new THREE.Vector3( 1.5,-1.2,  1.8), r: 1.1 },
    { pos: new THREE.Vector3(-1.8,-0.8,  2.0), r: 1.0 },
    { pos: new THREE.Vector3( 0.5, 2.2,  1.2), r: 0.9 },
    { pos: new THREE.Vector3(-0.5, 1.8, -2.0), r: 1.2 },
  ], [])

  const connLines = useMemo(() => {
    const lines = []
    const connections = [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[1,5],[2,6],[3,4]]
    connections.forEach(([a, b]) => {
      const geo = new THREE.BufferGeometry().setFromPoints([cloudBalls[a].pos, cloudBalls[b].pos])
      const mat = new THREE.LineBasicMaterial({ color: '#60a5fa', transparent: true, opacity: 0.3 })
      lines.push(new THREE.Line(geo, mat))
    })
    return lines
  }, [cloudBalls])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.06
      groupRef.current.rotation.x = Math.sin(t * 0.18) * 0.05
    }
    if (coreRef.current) {
      const s = 1 + Math.sin(t * 0.9) * 0.04
      coreRef.current.scale.setScalar(s)
    }
  })

  return (
    <group position={IT_NODES.cloudCluster.toArray()}>
      <group ref={groupRef}>
        {connLines.map((l, i) => <primitive key={i} object={l} />)}
        {cloudBalls.map((cb, i) => (
          <mesh key={i} ref={i === 0 ? coreRef : null} position={cb.pos.toArray()}>
            <sphereGeometry args={[cb.r, 24, 24]} />
            <meshStandardMaterial
              color={i === 0 ? '#dbeafe' : '#93c5fd'}
              roughness={0.05}
              metalness={0.0}
              emissive={i === 0 ? '#3b82f6' : '#60a5fa'}
              emissiveIntensity={i === 0 ? 0.4 : 0.2}
              transparent
              opacity={0.88}
            />
          </mesh>
        ))}
        {/* core bright dot */}
        <mesh>
          <sphereGeometry args={[0.6, 16, 16]} />
          <meshBasicMaterial color="#eff6ff" transparent opacity={0.9} toneMapped={false} />
        </mesh>
      </group>

      {/* orbital data ring */}
      <mesh rotation={[0.5, 0, 0]}>
        <torusGeometry args={[5.0, 0.04, 6, 120]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.45} toneMapped={false} />
      </mesh>

      <pointLight intensity={1.4} color="#60a5fa" distance={14} decay={2.2} />
    </group>
  )
}

/* ---------- 04 · NETWORK MATRIX  (SYSTEMS) ---------- */
const NET_NODES = [
  new THREE.Vector3( 2.8,  0,    0),
  new THREE.Vector3(-2.8,  0,    0),
  new THREE.Vector3( 0,    2.8,  0),
  new THREE.Vector3( 0,   -2.8,  0),
  new THREE.Vector3( 0,    0,    2.8),
  new THREE.Vector3( 0,    0,   -2.8),
  new THREE.Vector3( 0,    0,    0),  // center
]
const NET_EDGES = [
  [0,2],[0,3],[0,4],[0,5],
  [1,2],[1,3],[1,4],[1,5],
  [2,4],[2,5],[3,4],[3,5],
  [6,0],[6,1],[6,2],[6,3],[6,4],[6,5],
]

function NetworkMatrix() {
  const groupRef = useRef()
  const moonsRef = useRef([])

  const lineObjs = useMemo(() =>
    NET_EDGES.map(([a, b]) => {
      const geo = new THREE.BufferGeometry().setFromPoints([NET_NODES[a], NET_NODES[b]])
      const mat = new THREE.LineBasicMaterial({ color: '#14b8a6', transparent: true, opacity: 0.4 })
      return new THREE.Line(geo, mat)
    })
  , [])

  const moons = useMemo(() => [
    { r: 4.8, sp: 0.30, ph: 0,   tilt: 0.3,  sz: 0.35 },
    { r: 5.2, sp: 0.22, ph: 2.1, tilt: -0.5, sz: 0.28 },
    { r: 4.5, sp: 0.40, ph: 4.2, tilt: 0.6,  sz: 0.22 },
    { r: 5.5, sp: 0.18, ph: 1.4, tilt: -0.2, sz: 0.32 },
  ], [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.08
      groupRef.current.rotation.x = t * 0.04
    }
    moons.forEach((m, i) => {
      const node = moonsRef.current[i]; if (!node) return
      const a = t * m.sp + m.ph
      node.position.set(
        Math.cos(a) * m.r,
        Math.sin(m.tilt) * Math.sin(a) * m.r * 0.3,
        Math.sin(a) * m.r
      )
    })
  })

  return (
    <group position={IT_NODES.networkMatrix.toArray()}>
      <group ref={groupRef}>
        {lineObjs.map((l, i) => <primitive key={i} object={l} />)}
        {NET_NODES.map((pos, i) => (
          <mesh key={i} position={pos.toArray()}>
            <sphereGeometry args={[i === 6 ? 0.45 : 0.28, 16, 16]} />
            <meshStandardMaterial
              color="#14b8a6"
              emissive="#14b8a6"
              emissiveIntensity={i === 6 ? 1.2 : 0.75}
              toneMapped={false}
            />
          </mesh>
        ))}
        {/* octahedron wireframe shell */}
        <lineSegments>
          <edgesGeometry args={[new THREE.OctahedronGeometry(3.2)]} />
          <lineBasicMaterial color="#5eead4" transparent opacity={0.18} toneMapped={false} />
        </lineSegments>
      </group>

      {/* satellite nodes */}
      {moons.map((m, i) => (
        <mesh key={i} ref={el => moonsRef.current[i] = el}>
          <sphereGeometry args={[m.sz, 12, 12]} />
          <meshStandardMaterial color="#5eead4" emissive="#14b8a6" emissiveIntensity={0.6} roughness={0.4} />
        </mesh>
      ))}
      {/* orbital trace rings */}
      {moons.map((m, i) => (
        <mesh key={`r${i}`} rotation={[Math.PI / 2 + moons[i].tilt, 0, 0]}>
          <torusGeometry args={[m.r, 0.01, 6, 100]} />
          <meshBasicMaterial color="#5eead4" transparent opacity={0.18} toneMapped={false} />
        </mesh>
      ))}

      <pointLight intensity={1.0} color="#14b8a6" distance={12} decay={2.2} />
    </group>
  )
}

/* ---------- 05 · NEURAL CORE  (INTELLIGENCE) ---------- */
const buildNeuralNodes = () => {
  const nodes = []
  const n = 10
  for (let i = 0; i < n; i++) {
    const phi   = Math.acos(1 - 2 * (i + 0.5) / n)
    const theta = Math.PI * (1 + Math.sqrt(5)) * i
    nodes.push(new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta) * 2.4,
      Math.sin(phi) * Math.sin(theta) * 2.4,
      Math.cos(phi) * 2.4
    ))
  }
  nodes.push(new THREE.Vector3(0, 0, 0)) // center (index 10)
  return nodes
}
const NEURAL_NODES = buildNeuralNodes()
const NEURAL_EDGES = [
  ...NEURAL_NODES.slice(0, 10).map((_, i) => [10, i]),   // center → each node
  [0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,0],  // outer ring
  [0,5],[1,6],[2,7],[3,8],[4,9],  // cross connections
]

function NeuralCore() {
  const groupRef = useRef()
  const coreRef  = useRef()
  const pulseRef = useRef()

  const lineObjs = useMemo(() =>
    NEURAL_EDGES.map(([a, b]) => {
      const geo = new THREE.BufferGeometry().setFromPoints([NEURAL_NODES[a], NEURAL_NODES[b]])
      const mat = new THREE.LineBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.35 })
      return new THREE.Line(geo, mat)
    })
  , [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.14
      groupRef.current.rotation.z = t * 0.07
    }
    if (coreRef.current) {
      const s = 1 + Math.sin(t * 2.2) * 0.12
      coreRef.current.scale.setScalar(s)
    }
    if (pulseRef.current) {
      const s = 1 + Math.sin(t * 1.5) * 0.08
      pulseRef.current.scale.setScalar(s)
      pulseRef.current.material.opacity = 0.08 + Math.sin(t * 1.5) * 0.04
    }
  })

  return (
    <group position={IT_NODES.neuralCore.toArray()}>
      <group ref={groupRef}>
        {lineObjs.map((l, i) => <primitive key={i} object={l} />)}
        {NEURAL_NODES.slice(0, 10).map((pos, i) => (
          <mesh key={i} position={pos.toArray()}>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={0.85}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* pulsing core */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.55, 24, 24]} />
        <meshBasicMaterial color="#a5f3fc" toneMapped={false} />
      </mesh>

      {/* outer pulse halo */}
      <mesh ref={pulseRef}>
        <sphereGeometry args={[3.0, 32, 32]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.08} side={THREE.BackSide} toneMapped={false} />
      </mesh>

      <pointLight intensity={1.0} color="#22d3ee" distance={10} decay={2.2} />
    </group>
  )
}

/* ---------- 06 · TECH NEXUS  (FUTURE / DESTINATION) ---------- */
function TechNexus() {
  const coreRef   = useRef()
  const wire1Ref  = useRef()
  const ring1Ref  = useRef()
  const ring2Ref  = useRef()
  const ring3Ref  = useRef()

  const icoWire = useMemo(() => {
    const geo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.8, 1))
    const mat = new THREE.LineBasicMaterial({ color: '#fde68a', transparent: true, opacity: 0.5 })
    return new THREE.LineSegments(geo, mat)
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (wire1Ref.current) {
      wire1Ref.current.rotation.y = t * 0.12
      wire1Ref.current.rotation.x = t * 0.07
    }
    if (coreRef.current) {
      const s = 1 + Math.sin(t * 0.9) * 0.06
      coreRef.current.scale.setScalar(s)
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.25
    if (ring2Ref.current) ring2Ref.current.rotation.x = t * 0.18
    if (ring3Ref.current) ring3Ref.current.rotation.y = -t * 0.22
  })

  return (
    <group position={IT_NODES.techNexus.toArray()}>
      {/* rotating icosahedron wire */}
      <group ref={wire1Ref}>
        <primitive object={icoWire} />
      </group>

      {/* orbital rings */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[3.8, 0.05, 8, 160]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.65} toneMapped={false} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[4.4, 0.035, 6, 140]} />
        <meshBasicMaterial color="#fde68a" transparent opacity={0.45} toneMapped={false} />
      </mesh>
      <mesh ref={ring3Ref} rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[4.0, 0.025, 6, 130]} />
        <meshBasicMaterial color="#fff7d6" transparent opacity={0.30} toneMapped={false} />
      </mesh>

      {/* glowing core */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[1.0, 32, 32]} />
        <meshBasicMaterial color="#fef9c3" toneMapped={false} />
      </mesh>
      {/* corona */}
      <mesh>
        <sphereGeometry args={[1.6, 32, 32]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.15} side={THREE.BackSide} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
      </mesh>

      <pointLight intensity={2.2} color="#fde68a" distance={45} decay={2} />
    </group>
  )
}

/* ===================================================
   LAUNCH / START PLATFORM  (replaces LaunchPad)
   =================================================== */
function TechPlatform() {
  const glowRef = useRef()
  useFrame((state) => {
    if (glowRef.current) {
      const t = state.clock.elapsedTime
      const s = 1 + Math.sin(t * 1.8) * 0.05
      glowRef.current.scale.setScalar(s)
    }
  })
  return (
    <group position={[0, -0.78, 0]}>
      {/* hex platform */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[6, 6, 0.12, 6]} />
        <meshStandardMaterial color="#070e1d" roughness={0.95} metalness={0.08} />
      </mesh>
      {/* grid lines on hex */}
      <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.5, 1.55, 64]} />
        <meshBasicMaterial color="#00d4ff" transparent opacity={0.8} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={glowRef} position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.2, 2.25, 64]} />
        <meshBasicMaterial color="#00d4ff" transparent opacity={0.5} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.2, 3.23, 64]} />
        <meshBasicMaterial color="#00d4ff" transparent opacity={0.25} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/* ===================================================
   FLOATING DATA PARTICLES  (adds digital atmosphere)
   =================================================== */
function DataParticles({ count = 800 }) {
  const ref    = useRef()
  const matRef = useRef()

  const { positions, randoms } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const randoms   = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 60
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40
      positions[i * 3 + 2] = -Math.random() * 280
      randoms[i] = Math.random()
    }
    return { positions, randoms }
  }, [count])

  useFrame((state) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-aRandom"  count={count} array={randoms}   itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{ uTime: { value: 0 } }}
        vertexShader={`
          attribute float aRandom;
          uniform float uTime;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            float tw = 0.4 + 0.6 * sin(uTime * (0.5 + aRandom * 1.5) + aRandom * 6.28);
            gl_PointSize = (1.0 + aRandom * 1.5) * tw * (180.0 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }
        `}
        fragmentShader={`
          void main() {
            vec2 uv = gl_PointCoord - 0.5;
            float d = length(uv);
            float a = smoothstep(0.5, 0.0, d);
            gl_FragColor = vec4(0.13, 0.83, 0.94, a * 0.28);
          }
        `}
      />
    </points>
  )
}

/* ===================================================
   STAR FIELD  (identical to original)
   =================================================== */
function StarField({ count = 5000, radius = 220 }) {
  const ref    = useRef()
  const matRef = useRef()

  const { positions, colors, randoms } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors    = new Float32Array(count * 3)
    const randoms   = new Float32Array(count)
    const palette   = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#fde68a'),
      new THREE.Color('#bfdbfe'),
      new THREE.Color('#fecaca'),
      new THREE.Color('#a5f3fc'),
      new THREE.Color('#ddd6fe'),
    ]
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi   = Math.acos(2 * Math.random() - 1)
      const r     = radius * (0.85 + Math.random() * 0.15)
      positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.cos(phi)
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      const c = palette[Math.floor(Math.random() * palette.length)]
      colors[i * 3]     = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
      randoms[i] = Math.random()
    }
    return { positions, colors, randoms }
  }, [count, radius])

  useFrame((state) => {
    if (matRef.current) matRef.current.uTime = state.clock.elapsedTime
    if (ref.current)    ref.current.position.copy(state.camera.position)
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-aColor"   count={count} array={colors}    itemSize={3} />
        <bufferAttribute attach="attributes-aRandom"  count={count} array={randoms}   itemSize={1} />
      </bufferGeometry>
      <starFieldMaterial
        ref={matRef}
        attach="material"
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uSize={2.5}
      />
    </points>
  )
}

/* ===================================================
   SHOOTING STARS
   =================================================== */
function ShootingStars({ count = 8 }) {
  const group = useRef()
  const items = useMemo(() => Array.from({ length: count }).map(() => spawnStar()), [count])

  function spawnStar(cam) {
    const base = new THREE.Vector3()
    if (cam) base.copy(cam).add(new THREE.Vector3(
      (Math.random() - 0.5) * 70,
      8 + Math.random() * 18,
      -45 - Math.random() * 30
    ))
    else base.set((Math.random() - 0.5) * 70, 8 + Math.random() * 18, -45 - Math.random() * 30)
    const travel = new THREE.Vector3(
      (Math.random() - 0.5) * 1.2,
      -1 - Math.random() * 0.5,
      (Math.random() - 0.5) * 1.2
    ).normalize().multiplyScalar(35)
    return { start: base.clone(), end: base.clone().add(travel), life: -Math.random() * 6, duration: 1.4 + Math.random() * 1.4 }
  }

  useFrame((state, delta) => {
    if (!group.current) return
    const cam = state.camera.position
    items.forEach((it, i) => {
      it.life += delta
      if (it.life > it.duration) Object.assign(it, spawnStar(cam))
      const outer = group.current.children[i]; if (!outer) return
      const inner = outer.children[0]
      const t = Math.max(0, it.life) / it.duration
      const easeIn  = t < 0.15 ? t / 0.15 : 1
      const easeOut = t > 0.70 ? 1 - (t - 0.70) / 0.30 : 1
      const alpha   = Math.max(0, easeIn * easeOut)
      const head    = new THREE.Vector3().lerpVectors(it.start, it.end, t)
      outer.position.copy(head)
      const dir  = new THREE.Vector3().subVectors(it.end, it.start).normalize()
      const up   = Math.abs(dir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)
      const right = new THREE.Vector3().crossVectors(up, dir).normalize()
      const newZ  = new THREE.Vector3().crossVectors(right, dir).normalize()
      outer.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, dir, newZ))
      if (inner && inner.material) inner.material.opacity = 0.95 * alpha
      const headSphere = outer.children[1]
      if (headSphere && headSphere.material) headSphere.material.opacity = alpha
    })
  })

  return (
    <group ref={group}>
      {items.map((_, i) => (
        <group key={i}>
          <mesh>
            <cylinderGeometry args={[0.10, 0.0, 3.5, 12, 1, true]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
          <mesh position={[0, 1.75, 0]}>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ===================================================
   CHASE CAMERA  (slightly adjusted for person height)
   =================================================== */
function ChaseCamera({ progress }) {
  const tmpPos     = useMemo(() => new THREE.Vector3(), [])
  const tmpTangent = useMemo(() => new THREE.Vector3(), [])
  const tmpUp      = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  const tmpCamPos  = useMemo(() => new THREE.Vector3(), [])
  const tmpLook    = useMemo(() => new THREE.Vector3(), [])

  useFrame((state) => {
    const p = progress.current
    const t = state.clock.elapsedTime
    CURVE.getPointAt(clamp(p, 0, 1), tmpPos)
    CURVE.getTangentAt(clamp(p, 0.0001, 0.9999), tmpTangent)
    const side  = new THREE.Vector3().crossVectors(tmpTangent, tmpUp).normalize()
    const upVec = new THREE.Vector3().crossVectors(side, tmpTangent).normalize()
    const back  = tmpTangent.clone().multiplyScalar(-6.0)
    const up    = upVec.clone().multiplyScalar(2.2)
    const sway  = Math.sin(t * 0.25 + p * 12) * 0.3
    const sideOff = side.clone().multiplyScalar(sway)
    tmpCamPos.copy(tmpPos).add(back).add(up).add(sideOff)
    state.camera.position.lerp(tmpCamPos, 0.10)
    tmpLook.copy(tmpPos)
      .add(tmpTangent.clone().multiplyScalar(7))
      .add(new THREE.Vector3(0, 0.5, 0))
    state.camera.lookAt(tmpLook)
  })
  return null
}

/* ===================================================
   MAIN SCENE
   =================================================== */
export default function Scene3D() {
  const progress = useRef(0)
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
        camera={{ position: [0, 2, 6], fov: 55, near: 0.1, far: 600 }}
        gl={{ antialias: !isMobile, alpha: false, powerPreference: 'high-performance' }}
        dpr={isMobile ? [1, 1] : [1, 1.5]}
      >
        <color attach="background" args={['#000004']} />
        <fog attach="fog" args={['#000004', 55, 190]} />

        <ambientLight intensity={0.08} />
        <hemisphereLight args={['#1e3a8a', '#000000', 0.10]} />
        <directionalLight position={[10, 8, -260]} intensity={0.6} color="#fef3c7" />
        <pointLight position={[0, 0, 0]} intensity={0.8} color="#22d3ee" distance={5} decay={2.2} />

        <Suspense fallback={null}>
          <ChaseCamera progress={progress} />
          <WalkingCharacter progress={progress} />
          <DigitalTrail progress={progress} />
          <TechPlatform />

          <ServerFarm />
          <AutomationHub />
          <CloudCluster />
          <NetworkMatrix />
          <NeuralCore />
          <TechNexus />

          <DataParticles count={isMobile ? 300 : 800} />
          <StarField count={isMobile ? 1800 : 5500} radius={260} />
          <ShootingStars count={isMobile ? 3 : 7} />
        </Suspense>

        {!isMobile && (
          <EffectComposer multisampling={0} disableNormalPass>
            <Bloom intensity={0.60} luminanceThreshold={0.50} luminanceSmoothing={0.85} mipmapBlur radius={0.7} />
            <Vignette eskil={false} offset={0.18} darkness={0.95} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  )
}
