'use client'
import { Canvas, useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { useRef, useEffect, useState, useMemo, Suspense } from 'react'
import * as THREE from 'three'

const clamp = (x, a, b) => Math.min(Math.max(x, a), b)

/* ============================================================
   OFFICE WALKING PATH  — flat (Y ≈ 0), winds between IT zones
   ============================================================ */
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

/* ============================================================
   IT ZONE POSITIONS (sides of the corridor)
   ============================================================ */
const IT_ZONES = {
  devLab:           new THREE.Vector3( 12, 0,  -54),
  automationCenter: new THREE.Vector3(-12, 0,  -97),
  cloudRoom:        new THREE.Vector3( 12, 0, -144),
  networkOps:       new THREE.Vector3(-12, 0, -193),
  aiCenter:         new THREE.Vector3(  9, 0, -237),
  innovationHub:    new THREE.Vector3(  0, 0, -270),
}

/* ============================================================
   REUSABLE OFFICE PROPS
   ============================================================ */

/* Standing desk + monitor + chair */
function Desk({ position = [0,0,0], rotation = 0, screenColor = '#0ea5e9' }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* desk top */}
      <mesh position={[0, 0.52, 0]}>
        <boxGeometry args={[1.4, 0.04, 0.65]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} metalness={0.05} />
      </mesh>
      {/* legs */}
      {[[-0.62, 0.25, -0.28], [0.62, 0.25, -0.28], [-0.62, 0.25, 0.28], [0.62, 0.25, 0.28]].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]}>
          <cylinderGeometry args={[0.025, 0.025, 0.52, 8]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.8} />
        </mesh>
      ))}
      {/* main monitor */}
      <group position={[0.1, 0.9, -0.2]}>
        <mesh>
          <boxGeometry args={[0.58, 0.36, 0.025]} />
          <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.65} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <boxGeometry args={[0.54, 0.32, 0.001]} />
          <meshBasicMaterial color={screenColor} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.22, 0.04]}>
          <cylinderGeometry args={[0.028, 0.055, 0.16, 8]} />
          <meshStandardMaterial color="#64748b" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, -0.3, 0.04]}>
          <boxGeometry args={[0.18, 0.025, 0.14]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.5} />
        </mesh>
      </group>
      {/* keyboard */}
      <mesh position={[0, 0.542, 0.08]}>
        <boxGeometry args={[0.33, 0.01, 0.12]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} metalness={0.1} />
      </mesh>
      {/* under-desk LED strip */}
      <mesh position={[0, 0.490, 0.33]}>
        <boxGeometry args={[1.1, 0.012, 0.008]} />
        <meshBasicMaterial color={screenColor} toneMapped={false} />
      </mesh>
      {/* chair */}
      <group position={[0, 0, 0.55]}>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[0.44, 0.04, 0.44]} />
          <meshStandardMaterial color="#334155" roughness={0.9} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.045, 0.13, 0.28, 8]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.4} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.72, -0.19]}>
          <boxGeometry args={[0.40, 0.46, 0.04]} />
          <meshStandardMaterial color="#334155" roughness={0.9} metalness={0.05} />
        </mesh>
      </group>
    </group>
  )
}

/* Server rack */
function ServerRack({ position = [0,0,0], ledColor = '#22d3ee' }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[0.7, 2.0, 0.6]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.9} />
      </mesh>
      {Array.from({length: 9}).map((_, i) => (
        <group key={i}>
          <mesh position={[0, 1.75 - i * 0.20, 0.31]}>
            <boxGeometry args={[0.6, 0.16, 0.03]} />
            <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.85} />
          </mesh>
          <mesh position={[0.24, 1.75 - i * 0.20, 0.33]}>
            <boxGeometry args={[0.04, 0.055, 0.01]} />
            <meshBasicMaterial color={i % 4 === 0 ? '#4ade80' : ledColor} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.32, 1.0, 0.25]}>
        <boxGeometry args={[0.02, 1.8, 0.01]} />
        <meshBasicMaterial color={ledColor} transparent opacity={0.8} toneMapped={false} />
      </mesh>
    </group>
  )
}

/* Small office plant */
function Plant({ position = [0,0,0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.12, 0.1, 0.44, 8]} />
        <meshStandardMaterial color="#92400e" roughness={0.9} metalness={0.0} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <coneGeometry args={[0.28, 0.55, 8]} />
        <meshStandardMaterial color="#16a34a" roughness={0.95} metalness={0.0} />
      </mesh>
      <mesh position={[0, 0.75, 0]}>
        <coneGeometry args={[0.2, 0.4, 8]} />
        <meshStandardMaterial color="#15803d" roughness={0.95} metalness={0.0} />
      </mesh>
    </group>
  )
}

/* ============================================================
   WALKING TECH CHARACTER
   ============================================================ */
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

    CURVE.getPointAt(clamp(p, 0, 1), tmpPos)
    CURVE.getTangentAt(clamp(p, 0.0001, 0.9999), tmpTangent)
    characterRef.current.position.copy(tmpPos)
    tmpLook.copy(tmpPos).add(tmpTangent)
    characterRef.current.lookAt(tmpLook)

    const dp = p - prevProg.current
    prevProg.current = p
    walkAcc.current += Math.abs(dp) * 220

    const swing = Math.sin(walkAcc.current) * 0.58
    if (leftLegRef.current)  leftLegRef.current.rotation.x  =  swing
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing
    if (leftArmRef.current)  leftArmRef.current.rotation.x  = -swing * 0.55
    if (rightArmRef.current) rightArmRef.current.rotation.x =  swing * 0.55

    if (bodyRef.current) {
      bodyRef.current.position.y = Math.abs(Math.sin(walkAcc.current)) * 0.04
      bodyRef.current.rotation.y = Math.sin(walkAcc.current + Math.PI/2) * 0.04
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.4) * 0.06
    }
  })

  /* Dark navy suit stands out beautifully against the bright office */
  const DARK  = '#0f172a'
  const SUIT  = '#1e3a5f'
  const TRIM  = '#0ea5e9'
  const METAL = '#94a3b8'
  const VISOR = '#22d3ee'

  return (
    <group ref={characterRef}>
      <group ref={bodyRef}>
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[0.30, 0.40, 0.20]} />
          <meshStandardMaterial color={SUIT} roughness={0.4} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.49, 0.101]}>
          <boxGeometry args={[0.13, 0.16, 0.01]} />
          <meshBasicMaterial color={TRIM} toneMapped={false} />
        </mesh>
        {[-1, 1].map(s => (
          <mesh key={s} position={[s * 0.19, 0.60, 0]}>
            <boxGeometry args={[0.08, 0.08, 0.22]} />
            <meshStandardMaterial color={DARK} roughness={0.3} metalness={0.9} />
          </mesh>
        ))}

        <group ref={headRef} position={[0, 0.76, 0]}>
          <mesh>
            <boxGeometry args={[0.24, 0.24, 0.24]} />
            <meshStandardMaterial color={METAL} roughness={0.2} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.01, 0.121]}>
            <boxGeometry args={[0.17, 0.11, 0.01]} />
            <meshBasicMaterial color={VISOR} transparent opacity={0.88} toneMapped={false} />
          </mesh>
          <mesh position={[0.07, 0.16, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.16, 6]} />
            <meshStandardMaterial color={METAL} roughness={0.3} metalness={0.9} />
          </mesh>
          <mesh position={[0.07, 0.245, 0]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshBasicMaterial color={TRIM} toneMapped={false} />
          </mesh>
          <pointLight position={[0, 0, 0.3]} intensity={0.25} color={VISOR} distance={0.6} decay={2} />
        </group>

        <group ref={leftArmRef} position={[0.21, 0.56, 0]}>
          <mesh position={[0, -0.17, 0]}>
            <cylinderGeometry args={[0.048, 0.035, 0.34, 8]} />
            <meshStandardMaterial color={SUIT} roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.36, 0]}>
            <boxGeometry args={[0.07, 0.07, 0.07]} />
            <meshStandardMaterial color={DARK} roughness={0.5} metalness={0.6} />
          </mesh>
        </group>

        <group ref={rightArmRef} position={[-0.21, 0.56, 0]}>
          <mesh position={[0, -0.17, 0]}>
            <cylinderGeometry args={[0.048, 0.035, 0.34, 8]} />
            <meshStandardMaterial color={SUIT} roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.36, 0]}>
            <boxGeometry args={[0.07, 0.07, 0.07]} />
            <meshStandardMaterial color={DARK} roughness={0.5} metalness={0.6} />
          </mesh>
        </group>

        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.26, 0.10, 0.17]} />
          <meshStandardMaterial color={DARK} roughness={0.4} metalness={0.8} />
        </mesh>

        <group ref={leftLegRef} position={[0.09, 0.20, 0]}>
          <mesh position={[0, -0.21, 0]}>
            <cylinderGeometry args={[0.065, 0.052, 0.42, 8]} />
            <meshStandardMaterial color={SUIT} roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.14, 0.05]}>
            <boxGeometry args={[0.08, 0.07, 0.04]} />
            <meshStandardMaterial color={DARK} roughness={0.3} metalness={0.9} />
          </mesh>
          <mesh position={[0, -0.45, 0.04]}>
            <boxGeometry args={[0.10, 0.08, 0.16]} />
            <meshStandardMaterial color={DARK} roughness={0.5} metalness={0.65} />
          </mesh>
        </group>

        <group ref={rightLegRef} position={[-0.09, 0.20, 0]}>
          <mesh position={[0, -0.21, 0]}>
            <cylinderGeometry args={[0.065, 0.052, 0.42, 8]} />
            <meshStandardMaterial color={SUIT} roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.14, 0.05]}>
            <boxGeometry args={[0.08, 0.07, 0.04]} />
            <meshStandardMaterial color={DARK} roughness={0.3} metalness={0.9} />
          </mesh>
          <mesh position={[0, -0.45, 0.04]}>
            <boxGeometry args={[0.10, 0.08, 0.16]} />
            <meshStandardMaterial color={DARK} roughness={0.5} metalness={0.65} />
          </mesh>
        </group>
      </group>

      <pointLight intensity={0.3} color={TRIM} distance={1.8} decay={2} />
    </group>
  )
}

/* ============================================================
   SUBTLE FOOTSTEP TRAIL
   ============================================================ */
function DigitalTrail({ progress }) {
  const COUNT = 60
  const ref   = useRef()
  const data  = useMemo(() => ({
    positions: new Float32Array(COUNT * 3),
    ages:      new Float32Array(COUNT).fill(1),
  }), [])
  const head       = useRef(0)
  const tmpPos     = useMemo(() => new THREE.Vector3(), [])
  const tmpTangent = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, delta) => {
    if (!ref.current) return
    const p = progress.current
    CURVE.getPointAt(clamp(p, 0, 1), tmpPos)
    CURVE.getTangentAt(clamp(p, 0.0001, 0.9999), tmpTangent)

    const spawn = tmpPos.clone().add(tmpTangent.clone().multiplyScalar(-0.22))
    spawn.y = 0.02
    spawn.x += (Math.random() - 0.5) * 0.1
    spawn.z += (Math.random() - 0.5) * 0.1

    const i = head.current
    data.positions[i * 3]     = spawn.x
    data.positions[i * 3 + 1] = spawn.y
    data.positions[i * 3 + 2] = spawn.z
    data.ages[i] = 0
    head.current = (i + 1) % COUNT

    for (let k = 0; k < COUNT; k++) data.ages[k] = Math.min(1, data.ages[k] + delta * 1.0)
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
            gl_PointSize = (1.5 + 6.0 * life) * (100.0 / -mv.z);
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
            vec3 col = vec3(0.08, 0.64, 0.91) * life * 1.2;
            gl_FragColor = vec4(col, a * life * 0.5);
          }
        `}
      />
    </points>
  )
}

/* ============================================================
   OFFICE ENVIRONMENT
   ============================================================ */
function OfficeFloor() {
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(60, 80, '#c0ccd8', '#ccd5df')
    g.position.set(0, 0.002, -133)
    return g
  }, [])

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -133]}>
        <planeGeometry args={[60, 280]} />
        <meshStandardMaterial color="#dde5f0" roughness={0.7} metalness={0.04} />
      </mesh>
      <primitive object={grid} />
    </>
  )
}

function OfficeCeiling() {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.5, -133]}>
      <planeGeometry args={[60, 280]} />
      <meshStandardMaterial color="#f5f7fb" roughness={0.95} side={THREE.BackSide} />
    </mesh>
  )
}

function CeilingLights() {
  const strips = useMemo(() =>
    Array.from({ length: 22 }, (_, i) => -(i * 13 + 4))
  , [])

  return (
    <group>
      {strips.map((z, i) => (
        <group key={i}>
          <mesh position={[0, 3.47, z]}>
            <boxGeometry args={[9, 0.04, 0.45]} />
            <meshBasicMaterial color="#f8fbff" toneMapped={false} />
          </mesh>
          <pointLight
            position={[0, 3.2, z]}
            intensity={0.65}
            color="#f5f8ff"
            distance={9}
            decay={2}
          />
        </group>
      ))}
    </group>
  )
}

function OfficeColumns() {
  const cols = useMemo(() => {
    const list = []
    for (let z = -8; z > -275; z -= 18) {
      list.push({ x: -9, z })
      list.push({ x:  9, z })
    }
    return list
  }, [])

  return (
    <group>
      {cols.map(({ x, z }, i) => (
        <mesh key={i} position={[x, 1.75, z]}>
          <cylinderGeometry args={[0.16, 0.16, 3.5, 12]} />
          <meshStandardMaterial color="#dde5f0" roughness={0.35} metalness={0.12} />
        </mesh>
      ))}
    </group>
  )
}

function OfficeLobby() {
  return (
    <group position={[0, 0, -2]}>
      {/* reception desk */}
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[2.5, 1.1, 0.6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.52, 0.31]}>
        <boxGeometry args={[2.3, 0.06, 0.05]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.15} />
      </mesh>
      {/* logo panel behind desk */}
      <mesh position={[0, 1.8, -0.5]}>
        <boxGeometry args={[3.5, 0.7, 0.05]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.4} />
      </mesh>
      {/* logo glow */}
      <mesh position={[0, 1.8, -0.474]}>
        <boxGeometry args={[3.2, 0.45, 0.001]} />
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.18} toneMapped={false} />
      </mesh>
      <Plant position={[-4, 0, 1]} />
      <Plant position={[4, 0, 1]} />
      <pointLight position={[0, 2.5, 0]} intensity={1.0} color="#f0f8ff" distance={12} decay={2} />
    </group>
  )
}

/* ============================================================
   ZONE 1 — DEV LAB  (BUILD)
   ============================================================ */
function DevLab() {
  return (
    <group position={IT_ZONES.devLab.toArray()}>
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[5.5, 5.8, 64]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.35} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* zone sign */}
      <mesh position={[5, 2.0, 0]} rotation={[0, -Math.PI/2, 0]}>
        <boxGeometry args={[1.8, 0.4, 0.04]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[5.0, 2.0, 0.001]} rotation={[0, -Math.PI/2, 0]}>
        <boxGeometry args={[1.6, 0.22, 0.001]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.9} toneMapped={false} />
      </mesh>

      {/* 3 desks */}
      <Desk position={[0, 0, 0]}    rotation={-0.1}  screenColor="#60a5fa" />
      <Desk position={[2.8, 0, -2]} rotation={0.15}  screenColor="#3b82f6" />
      <Desk position={[-2, 0, -3]}  rotation={0.25}  screenColor="#93c5fd" />

      {/* Plants */}
      <Plant position={[-4, 0, 0.5]} />
      <Plant position={[5, 0, -4]} />

      {/* extra wide monitor (code wall) */}
      <mesh position={[5.2, 1.3, -2]} rotation={[0, -Math.PI/2, 0]}>
        <boxGeometry args={[2.5, 1.2, 0.04]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.65} />
      </mesh>
      <mesh position={[5.18, 1.3, -2]} rotation={[0, -Math.PI/2, 0]}>
        <boxGeometry args={[2.3, 1.05, 0.001]} />
        <meshBasicMaterial color="#0369a1" toneMapped={false} />
      </mesh>
      {/* code lines on screen */}
      {[0.35, 0.15, -0.05, -0.25, -0.38].map((y, j) => (
        <mesh key={j} position={[5.16, 1.3 + y, -2 + (j%2 ? -0.3 : 0.3)]} rotation={[0, -Math.PI/2, 0]}>
          <boxGeometry args={[j%2 ? 1.2 : 1.8, 0.045, 0.001]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} toneMapped={false} />
        </mesh>
      ))}

      <pointLight position={[0, 2.5, -1]} intensity={0.85} color="#dbeafe" distance={14} decay={2} />
    </group>
  )
}

/* ============================================================
   ZONE 2 — AUTOMATION CENTER  (AUTOMATE)
   ============================================================ */
function AutomationCenter() {
  const consoleRef = useRef()
  const screenARef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (consoleRef.current) consoleRef.current.rotation.y = t * 0.08
    if (screenARef.current) {
      screenARef.current.material.opacity = 0.85 + Math.sin(t * 1.8) * 0.1
    }
  })

  return (
    <group position={IT_ZONES.automationCenter.toArray()}>
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[5.5, 5.8, 64]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.35} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* central control console */}
      <group ref={consoleRef}>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[1.2, 1.4, 1.2, 6]} />
          <meshStandardMaterial color="#1c0d00" roughness={0.25} metalness={0.88} emissive="#f59e0b" emissiveIntensity={0.2} />
        </mesh>
        {/* top screen ring */}
        <mesh position={[0, 1.22, 0]} rotation={[-Math.PI/2, 0, 0]}>
          <ringGeometry args={[0.85, 1.18, 32]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.7} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
        {/* console screens */}
        {Array.from({length: 6}).map((_, i) => {
          const a = (i / 6) * Math.PI * 2
          return (
            <group key={i} position={[Math.cos(a) * 1.3, 0.85, Math.sin(a) * 1.3]} rotation={[0, -a, 0]}>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.5, 0.35, 0.03]} />
                <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.6} />
              </mesh>
              <mesh ref={i === 0 ? screenARef : null} position={[0, 0, 0.016]}>
                <boxGeometry args={[0.44, 0.28, 0.001]} />
                <meshBasicMaterial color="#f59e0b" transparent opacity={0.85} toneMapped={false} />
              </mesh>
            </group>
          )
        })}
      </group>

      {/* server cabinet at back */}
      <group position={[-5, 0, -2]}>
        <ServerRack position={[0, 0, 0]} ledColor="#f59e0b" />
        <ServerRack position={[0.85, 0, 0]} ledColor="#fbbf24" />
      </group>

      {/* workflow screens on wall */}
      {[-1, 0, 1].map((j) => (
        <mesh key={j} position={[-5.5, 1.4, j * 1.2]} rotation={[0, Math.PI/2, 0]}>
          <boxGeometry args={[1.0, 0.8, 0.04]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.6} />
        </mesh>
      ))}
      {[-1, 0, 1].map((j) => (
        <mesh key={j} position={[-5.46, 1.4, j * 1.2]} rotation={[0, Math.PI/2, 0]}>
          <boxGeometry args={[0.88, 0.68, 0.001]} />
          <meshBasicMaterial color="#92400e" toneMapped={false} />
        </mesh>
      ))}

      <pointLight position={[0, 2.5, 0]} intensity={1.0} color="#fef3c7" distance={14} decay={2} />
    </group>
  )
}

/* ============================================================
   ZONE 3 — CLOUD / SERVER ROOM  (SCALE)
   ============================================================ */
function CloudRoom() {
  return (
    <group position={IT_ZONES.cloudRoom.toArray()}>
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[6, 6.3, 64]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.35} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* server racks in rows */}
      {[
        [0,   0, 0],   [0.85,0, 0],   [1.7, 0, 0],
        [0,   0,-1.4], [0.85,0,-1.4], [1.7, 0,-1.4],
      ].map(([x, y, z], i) => (
        <ServerRack key={i} position={[x - 0.85, y, z]} ledColor={i % 3 === 0 ? '#4ade80' : '#60a5fa'} />
      ))}

      {/* overhead cable tray */}
      <mesh position={[0.85, 2.1, -0.7]}>
        <boxGeometry args={[3.2, 0.08, 1.6]} />
        <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.7} />
      </mesh>
      {/* cable bundles */}
      {[-0.5, 0, 0.5].map((x, i) => (
        <mesh key={i} position={[x, 1.88, -0.7]}>
          <cylinderGeometry args={[0.04, 0.04, 0.44, 6]} />
          <meshStandardMaterial color={i===1 ? '#0ea5e9' : '#64748b'} roughness={0.8} metalness={0.3} />
        </mesh>
      ))}

      {/* temperature display */}
      <mesh position={[3.0, 1.3, 0]}>
        <boxGeometry args={[0.7, 0.5, 0.04]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.65} />
      </mesh>
      <mesh position={[2.98, 1.3, 0]}>
        <boxGeometry args={[0.6, 0.38, 0.001]} />
        <meshBasicMaterial color="#0369a1" toneMapped={false} />
      </mesh>

      {/* zone sign */}
      <mesh position={[5, 2.0, 0]} rotation={[0, -Math.PI/2, 0]}>
        <boxGeometry args={[2.0, 0.4, 0.04]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[4.98, 2.0, 0]} rotation={[0, -Math.PI/2, 0]}>
        <boxGeometry args={[1.8, 0.22, 0.001]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.9} toneMapped={false} />
      </mesh>

      <pointLight position={[0, 2.5, -0.5]} intensity={0.9} color="#bfdbfe" distance={14} decay={2} />
    </group>
  )
}

/* ============================================================
   ZONE 4 — NETWORK OPS CENTER  (SYSTEMS)
   ============================================================ */
function NetworkOpsCenter() {
  const screenPulse = useRef(0)

  useFrame((state) => {
    screenPulse.current = state.clock.elapsedTime
  })

  const wallScreens = useMemo(() =>
    Array.from({ length: 6 }, (_, i) => ({
      x: (i % 3 - 1) * 1.4,
      y: i < 3 ? 2.1 : 1.0,
    }))
  , [])

  return (
    <group position={IT_ZONES.networkOps.toArray()}>
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[5.5, 5.8, 64]} />
        <meshBasicMaterial color="#14b8a6" transparent opacity={0.35} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* curved NOC desk */}
      <mesh position={[0, 0.52, 0]}>
        <torusGeometry args={[2.0, 0.35, 8, 32, Math.PI]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.0, 0]}>
        <cylinderGeometry args={[2.35, 2.35, 0.08, 32, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.7} metalness={0.05} />
      </mesh>

      {/* monitors on NOC desk */}
      {[-2, -0.6, 0.6, 2].map((x, i) => (
        <group key={i} position={[x, 0.95, -(Math.sqrt(Math.max(0, 4 - x*x)) * 0.5 + 0.3)]}>
          <mesh>
            <boxGeometry args={[0.55, 0.38, 0.025]} />
            <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.65} />
          </mesh>
          <mesh position={[0, 0, 0.014]}>
            <boxGeometry args={[0.51, 0.34, 0.001]} />
            <meshBasicMaterial color="#0d9488" toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* wall screen array */}
      <mesh position={[0, 1.55, -4]}>
        <boxGeometry args={[5.0, 2.4, 0.06]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.5} />
      </mesh>
      {wallScreens.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, -3.96]}>
          <boxGeometry args={[1.2, 0.8, 0.001]} />
          <meshBasicMaterial color="#0f766e" toneMapped={false} />
        </mesh>
      ))}
      {/* network lines on screens */}
      {[-0.6, 0, 0.6].map((x, i) => (
        <mesh key={i} position={[x, 1.55, -3.94]}>
          <boxGeometry args={[0.6, 0.04, 0.001]} />
          <meshBasicMaterial color="#5eead4" transparent opacity={0.8} toneMapped={false} />
        </mesh>
      ))}

      <pointLight position={[0, 2.5, -1]} intensity={0.9} color="#ccfbf1" distance={14} decay={2} />
    </group>
  )
}

/* ============================================================
   ZONE 5 — AI ANALYTICS CENTER  (INTELLIGENCE)
   ============================================================ */
function AIAnalyticsCenter() {
  const coreRef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (coreRef.current) {
      const s = 1 + Math.sin(t * 2.0) * 0.08
      coreRef.current.scale.setScalar(s)
    }
  })

  return (
    <group position={IT_ZONES.aiCenter.toArray()}>
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[5, 5.3, 64]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.35} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* large data visualization wall */}
      <mesh position={[5, 1.6, 0]} rotation={[0, -Math.PI/2, 0]}>
        <boxGeometry args={[5.5, 2.8, 0.06]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.5} />
      </mesh>
      {/* data panels */}
      {[[-1.6, 1.9], [0, 1.9], [1.6, 1.9], [-0.8, 0.9], [0.8, 0.9]].map(([pz, py], i) => (
        <mesh key={i} position={[4.97, py, pz]} rotation={[0, -Math.PI/2, 0]}>
          <boxGeometry args={[1.3, 0.7, 0.001]} />
          <meshBasicMaterial color={i < 3 ? '#0891b2' : '#0e7490'} toneMapped={false} />
        </mesh>
      ))}
      {/* neural net dots on main panel */}
      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2
        return (
          <mesh key={`dot${i}`} position={[4.94, 0.9 + Math.cos(a) * 0.3, Math.sin(a) * 0.35]} rotation={[0, -Math.PI/2, 0]}>
            <circleGeometry args={[0.03, 8]} />
            <meshBasicMaterial color="#22d3ee" toneMapped={false} />
          </mesh>
        )
      })}

      {/* AI workstation */}
      <Desk position={[0, 0, 0]} screenColor="#22d3ee" />
      <Desk position={[3, 0, 1]} rotation={0.3} screenColor="#0ea5e9" />

      {/* pulsing core */}
      <mesh ref={coreRef} position={[0, 1.5, -3]}>
        <sphereGeometry args={[0.35, 24, 24]} />
        <meshBasicMaterial color="#a5f3fc" toneMapped={false} />
      </mesh>

      <pointLight position={[2, 2.5, 0]} intensity={1.0} color="#cffafe" distance={14} decay={2} />
    </group>
  )
}

/* ============================================================
   ZONE 6 — INNOVATION HUB  (FUTURE)
   ============================================================ */
function InnovationHub() {
  const displayRef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (displayRef.current) {
      displayRef.current.material.emissiveIntensity = 0.4 + Math.sin(t * 0.9) * 0.1
    }
  })

  return (
    <group position={IT_ZONES.innovationHub.toArray()}>
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[6.5, 6.8, 64]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.40} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* round meeting table */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[2.2, 2.2, 0.08, 32]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.12, 0.22, 0.52, 12]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* chairs around table */}
      {Array.from({length: 6}).map((_, i) => {
        const a = (i / 6) * Math.PI * 2
        return (
          <group key={i} position={[Math.cos(a) * 2.9, 0, Math.sin(a) * 2.9]} rotation={[0, a + Math.PI, 0]}>
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[0.45, 0.04, 0.45]} />
              <meshStandardMaterial color="#334155" roughness={0.9} metalness={0.05} />
            </mesh>
            <mesh position={[0, 0.15, 0]}>
              <cylinderGeometry args={[0.045, 0.13, 0.28, 8]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0.72, -0.19]}>
              <boxGeometry args={[0.42, 0.46, 0.04]} />
              <meshStandardMaterial color="#334155" roughness={0.9} metalness={0.05} />
            </mesh>
          </group>
        )
      })}

      {/* large curved display wall */}
      <mesh ref={displayRef} position={[0, 1.55, -6]}>
        <boxGeometry args={[8.0, 2.8, 0.08]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.5} emissive="#fbbf24" emissiveIntensity={0.4} />
      </mesh>
      {/* display panels */}
      {[-2.5, -0.8, 0.8, 2.5].map((x, i) => (
        <mesh key={i} position={[x, 1.55, -5.96]}>
          <boxGeometry args={[1.5, 2.2, 0.001]} />
          <meshBasicMaterial color={i % 2 === 0 ? '#92400e' : '#a16207'} toneMapped={false} />
        </mesh>
      ))}
      {/* decorative dividers */}
      {[-1.5, 0, 1.5].map((x, i) => (
        <mesh key={i} position={[x, 1.55, -5.95]}>
          <boxGeometry args={[0.03, 2.4, 0.001]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.6} toneMapped={false} />
        </mesh>
      ))}

      {/* plants in corners */}
      <Plant position={[-5, 0, -5]} />
      <Plant position={[5, 0, -5]} />
      <Plant position={[-5, 0, 3]} />
      <Plant position={[5, 0, 3]} />

      <pointLight position={[0, 2.8, -2]} intensity={1.2} color="#fef9c3" distance={16} decay={2} />
      <pointLight position={[0, 2.0, 2]} intensity={0.6} color="#fef3c7" distance={10} decay={2} />
    </group>
  )
}

/* ============================================================
   CHASE CAMERA  — eye-level, follows character through office
   ============================================================ */
function ChaseCamera({ progress }) {
  const tmpPos     = useMemo(() => new THREE.Vector3(), [])
  const tmpTangent = useMemo(() => new THREE.Vector3(), [])
  const tmpCamPos  = useMemo(() => new THREE.Vector3(), [])
  const tmpLook    = useMemo(() => new THREE.Vector3(), [])

  useFrame((state) => {
    const p = progress.current
    const t = state.clock.elapsedTime
    CURVE.getPointAt(clamp(p, 0, 1), tmpPos)
    CURVE.getTangentAt(clamp(p, 0.0001, 0.9999), tmpTangent)

    // Camera behind the character, at standing eye-height
    const back    = tmpTangent.clone().multiplyScalar(-5.0)
    const eyeUp   = new THREE.Vector3(0, 1.65, 0)
    const sway    = Math.sin(t * 0.25 + p * 12) * 0.18
    const side    = new THREE.Vector3(-tmpTangent.z, 0, tmpTangent.x).normalize()

    tmpCamPos.copy(tmpPos).add(back).add(eyeUp).addScaledVector(side, sway)
    state.camera.position.lerp(tmpCamPos, 0.10)

    // Look slightly above where character is heading
    tmpLook.copy(tmpPos)
      .add(tmpTangent.clone().multiplyScalar(7))
      .add(new THREE.Vector3(0, 0.9, 0))
    state.camera.lookAt(tmpLook)
  })
  return null
}

/* ============================================================
   FLOATING OFFICE DUST / ATMOSPHERE PARTICLES
   ============================================================ */
function OfficeDust({ count = 400 }) {
  const ref    = useRef()
  const matRef = useRef()

  const { positions, randoms } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const randoms   = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 40
      positions[i * 3 + 1] = 0.3 + Math.random() * 2.8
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
        uniforms={{ uTime: { value: 0 } }}
        vertexShader={`
          attribute float aRandom;
          uniform float uTime;
          void main() {
            vec3 pos = position;
            pos.y += sin(uTime * (0.3 + aRandom * 0.4) + aRandom * 6.28) * 0.08;
            pos.x += sin(uTime * (0.2 + aRandom * 0.3) + aRandom * 3.14) * 0.06;
            vec4 mv = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = (0.8 + aRandom * 1.4) * (80.0 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }
        `}
        fragmentShader={`
          void main() {
            vec2 uv = gl_PointCoord - 0.5;
            float d = length(uv);
            float a = smoothstep(0.5, 0.0, d);
            gl_FragColor = vec4(0.8, 0.88, 0.98, a * 0.25);
          }
        `}
      />
    </points>
  )
}

/* ============================================================
   MAIN SCENE
   ============================================================ */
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
        camera={{ position: [0, 1.65, 6], fov: 52, near: 0.1, far: 400 }}
        gl={{ antialias: !isMobile, alpha: false, powerPreference: 'high-performance' }}
        dpr={isMobile ? [1, 1] : [1, 1.5]}
      >
        {/* bright office background */}
        <color attach="background" args={['#f0f4ff']} />
        <fog attach="fog" args={['#e8eef8', 35, 160]} />

        {/* office ambient lighting */}
        <ambientLight intensity={1.0} color="#f0f4ff" />
        <hemisphereLight args={['#dbeafe', '#e0f2fe', 0.45]} />
        <directionalLight position={[8, 12, -10]} intensity={0.8}  color="#fff8f0" />
        <directionalLight position={[-8, 10, -20]} intensity={0.4} color="#f0f8ff" />

        <Suspense fallback={null}>
          <ChaseCamera progress={progress} />
          <WalkingCharacter progress={progress} />
          <DigitalTrail progress={progress} />

          {/* Office structure */}
          <OfficeFloor />
          <OfficeCeiling />
          <CeilingLights />
          <OfficeColumns />
          <OfficeLobby />

          {/* IT Ecosystem zones */}
          <DevLab />
          <AutomationCenter />
          <CloudRoom />
          <NetworkOpsCenter />
          <AIAnalyticsCenter />
          <InnovationHub />

          <OfficeDust count={isMobile ? 150 : 400} />
        </Suspense>

        {!isMobile && (
          <EffectComposer multisampling={0} disableNormalPass>
            <Bloom intensity={0.4} luminanceThreshold={0.88} luminanceSmoothing={0.9} mipmapBlur radius={0.6} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  )
}
