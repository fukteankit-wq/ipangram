'use client'
import { Canvas, useFrame, extend } from '@react-three/fiber'
import { shaderMaterial, Float, Trail } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing'
import { useRef, useEffect, useState, useMemo, Suspense } from 'react'
import * as THREE from 'three'

const clamp = (x, a, b) => Math.min(Math.max(x, a), b)
const lerp = (a, b, t) => a + (b - a) * t

/* =====================================================================
   GLSL noise helpers (3D simplex) — used in all planet shaders
   ===================================================================== */
const noiseGLSL = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ *ns.x + ns.yyyy;
  vec4 y = y_ *ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
float fbm(vec3 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * snoise(p); p *= 2.1; a *= 0.5; }
  return v;
}
`

/* ===================== ROCKY PLANET (BUILD) ===================== */
const RockyPlanetMaterial = shaderMaterial(
  {
    uTime: 0,
    uColorDeep: new THREE.Color('#5a1a05'),
    uColorMid:  new THREE.Color('#c2410c'),
    uColorHigh: new THREE.Color('#fde68a'),
    uColorCity: new THREE.Color('#fbbf24'),
    uLightDir: new THREE.Vector3(1.0, 0.4, 0.3).normalize(),
    uLightColor: new THREE.Color('#fff7d6'),
    uAmbient: 0.18,
  },
  /* vertex */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vLocalPos = position;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`,
  /* fragment */ `
  ${noiseGLSL}
  uniform float uTime;
  uniform vec3 uColorDeep, uColorMid, uColorHigh, uColorCity;
  uniform vec3 uLightDir, uLightColor;
  uniform float uAmbient;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  void main() {
    vec3 p = normalize(vLocalPos) * 2.4;
    float n = fbm(p);
    float h = (n + 1.0) * 0.5;
    // detail layer
    float detail = fbm(p * 4.5) * 0.3;
    h += detail * 0.15;

    vec3 col = mix(uColorDeep, uColorMid, smoothstep(0.25, 0.55, h));
    col = mix(col, uColorHigh, smoothstep(0.7, 0.95, h));

    // crater darkening
    float craters = smoothstep(0.4, 0.42, fbm(p * 6.0));
    col *= mix(1.0, 0.7, craters * 0.5);

    // lighting (lambert)
    float NdotL = max(dot(normalize(vNormal), uLightDir), 0.0);
    vec3 lit = col * (uAmbient + NdotL * uLightColor);

    // city lights on the dark side
    float darkSide = smoothstep(0.25, 0.0, NdotL);
    float cities = step(0.7, fbm(p * 12.0));
    lit += uColorCity * cities * darkSide * 0.9;

    // atmospheric rim
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fres = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 3.0);
    lit += vec3(0.9, 0.55, 0.25) * fres * 0.35;

    gl_FragColor = vec4(lit, 1.0);
  }`
)

/* ===================== GAS GIANT (SCALE) ===================== */
const GasGiantMaterial = shaderMaterial(
  {
    uTime: 0,
    uColorA: new THREE.Color('#1e3a8a'),
    uColorB: new THREE.Color('#60a5fa'),
    uColorC: new THREE.Color('#c7d2fe'),
    uColorStorm: new THREE.Color('#fbbf24'),
    uLightDir: new THREE.Vector3(1.0, 0.4, 0.3).normalize(),
  },
  /* vertex */ `
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vLocalPos = position;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`,
  /* fragment */ `
  ${noiseGLSL}
  uniform float uTime;
  uniform vec3 uColorA, uColorB, uColorC, uColorStorm;
  uniform vec3 uLightDir;
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    vec3 p = normalize(vLocalPos);
    // latitude (-1..1)
    float lat = p.y;

    // Animated cloud bands flowing horizontally
    float flow1 = fbm(vec3(p.x * 1.5 + uTime * 0.08, p.y * 9.0, p.z * 1.5));
    float flow2 = fbm(vec3(p.x * 3.0 - uTime * 0.12, p.y * 5.0, p.z * 3.0));
    float bands = sin(lat * 11.0 + flow1 * 1.4) * 0.5 + 0.5;
    float swirl = sin(lat * 7.0 + flow2 * 1.8 - uTime * 0.05) * 0.5 + 0.5;

    vec3 col = mix(uColorA, uColorB, bands);
    col = mix(col, uColorC, swirl * 0.5);

    // Great-spot style anomaly
    float spotDist = length(p - normalize(vec3(0.55, -0.25, 0.7)));
    float spot = smoothstep(0.55, 0.18, spotDist);
    col = mix(col, uColorStorm, spot * 0.7);

    // Lighting
    float NdotL = max(dot(normalize(vNormal), uLightDir), 0.0);
    col *= 0.25 + NdotL * 1.05;

    // Rim glow
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fres = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.5);
    col += vec3(0.4, 0.55, 1.0) * fres * 0.4;

    gl_FragColor = vec4(col, 1.0);
  }`
)

/* ===================== SATURN-STYLE GAS (AUTOMATE) ===================== */
const GoldGasMaterial = shaderMaterial(
  {
    uTime: 0,
    uColorA: new THREE.Color('#7c2d12'),
    uColorB: new THREE.Color('#fbbf24'),
    uColorC: new THREE.Color('#fef3c7'),
    uLightDir: new THREE.Vector3(1.0, 0.4, 0.3).normalize(),
  },
  /* vertex */ `
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vLocalPos = position;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`,
  /* fragment */ `
  ${noiseGLSL}
  uniform float uTime;
  uniform vec3 uColorA, uColorB, uColorC;
  uniform vec3 uLightDir;
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    vec3 p = normalize(vLocalPos);
    float lat = p.y;
    float swirl = fbm(vec3(p.x * 2.0 + uTime * 0.06, p.y * 6.0, p.z * 2.0));
    float bands = sin(lat * 14.0 + swirl * 2.0) * 0.5 + 0.5;
    float fine = fbm(vec3(p.x * 4.0, p.y * 12.0, p.z * 4.0) - uTime * 0.04);

    vec3 col = mix(uColorA, uColorB, bands);
    col = mix(col, uColorC, smoothstep(0.4, 0.9, fine) * 0.5);

    float NdotL = max(dot(normalize(vNormal), uLightDir), 0.0);
    col *= 0.25 + NdotL * 1.0;

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fres = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.5);
    col += vec3(1.0, 0.7, 0.3) * fres * 0.5;

    gl_FragColor = vec4(col, 1.0);
  }`
)

/* ===================== MOON-PLANET (SYSTEMS) ===================== */
const TealPlanetMaterial = shaderMaterial(
  {
    uTime: 0,
    uColorDeep: new THREE.Color('#022c22'),
    uColorMid:  new THREE.Color('#0f766e'),
    uColorHigh: new THREE.Color('#5eead4'),
    uLightDir: new THREE.Vector3(1.0, 0.4, 0.3).normalize(),
  },
  /* vertex */ `
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vLocalPos = position;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`,
  /* fragment */ `
  ${noiseGLSL}
  uniform float uTime;
  uniform vec3 uColorDeep, uColorMid, uColorHigh;
  uniform vec3 uLightDir;
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    vec3 p = normalize(vLocalPos) * 2.0;
    float n = fbm(p);
    float h = (n + 1.0) * 0.5;
    float detail = fbm(p * 4.0) * 0.3;
    h += detail * 0.2;

    vec3 col = mix(uColorDeep, uColorMid, smoothstep(0.25, 0.55, h));
    col = mix(col, uColorHigh, smoothstep(0.65, 0.95, h));

    // ice caps near poles
    float pole = smoothstep(0.75, 1.0, abs(normalize(vLocalPos).y));
    col = mix(col, vec3(0.85, 0.95, 1.0), pole * 0.7);

    float NdotL = max(dot(normalize(vNormal), uLightDir), 0.0);
    col *= 0.18 + NdotL * 1.0;

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fres = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.6);
    col += vec3(0.4, 1.0, 0.9) * fres * 0.5;

    gl_FragColor = vec4(col, 1.0);
  }`
)

/* ===================== GLOWING DATA PLANET (INTELLIGENCE) ===================== */
const GlowDataMaterial = shaderMaterial(
  {
    uTime: 0,
    uColorBase: new THREE.Color('#0e7490'),
    uColorBright: new THREE.Color('#22d3ee'),
    uColorPulse: new THREE.Color('#a5f3fc'),
  },
  /* vertex */ `
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`,
  /* fragment */ `
  ${noiseGLSL}
  uniform float uTime;
  uniform vec3 uColorBase, uColorBright, uColorPulse;
  varying vec3 vNormal;
  varying vec3 vLocalPos;

  void main() {
    vec3 p = normalize(vLocalPos) * 3.0;
    float n = fbm(p + uTime * 0.1);

    // Grid pattern overlay
    vec3 ap = abs(normalize(vLocalPos));
    float gridX = smoothstep(0.04, 0.0, abs(fract(atan(vLocalPos.z, vLocalPos.x) * 6.0 / 3.14159) - 0.5));
    float gridY = smoothstep(0.04, 0.0, abs(fract(vLocalPos.y * 3.0) - 0.5));
    float grid = max(gridX, gridY) * 0.6;

    // Data pulses
    float pulse = sin(uTime * 1.5 + n * 6.0) * 0.5 + 0.5;

    vec3 col = mix(uColorBase, uColorBright, (n + 1.0) * 0.5);
    col += uColorPulse * grid;
    col *= 1.0 + pulse * 0.5;
    col += uColorPulse * smoothstep(0.7, 1.0, n) * 0.5;

    gl_FragColor = vec4(col, 1.0);
  }`
)

/* ===================== SUN (FINAL STAR) ===================== */
const SunMaterial = shaderMaterial(
  {
    uTime: 0,
    uColorCore: new THREE.Color('#fff7d6'),
    uColorMid:  new THREE.Color('#fbbf24'),
    uColorEdge: new THREE.Color('#ea580c'),
  },
  /* vertex */ `
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`,
  /* fragment */ `
  ${noiseGLSL}
  uniform float uTime;
  uniform vec3 uColorCore, uColorMid, uColorEdge;
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  void main() {
    vec3 p = normalize(vLocalPos) * 2.2 + uTime * 0.2;
    float n = fbm(p);
    float n2 = fbm(p * 3.0 - uTime * 0.3);
    float pattern = n * 0.6 + n2 * 0.4;
    vec3 col = mix(uColorEdge, uColorMid, smoothstep(-0.3, 0.4, pattern));
    col = mix(col, uColorCore, smoothstep(0.3, 0.9, pattern));
    // hotspots
    col += vec3(1.2, 1.0, 0.6) * smoothstep(0.65, 1.1, pattern);
    gl_FragColor = vec4(col, 1.0);
  }`
)

/* ===================== ATMOSPHERE GLOW (reusable fresnel halo) ===================== */
const AtmosphereMaterial = shaderMaterial(
  {
    uColor: new THREE.Color('#7dd3fc'),
    uPower: 2.5,
    uIntensity: 1.0,
  },
  /* vertex */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewPos = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }`,
  /* fragment */ `
  uniform vec3 uColor;
  uniform float uPower;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vec3 v = normalize(-vViewPos);
    float f = 1.0 - abs(dot(normalize(vNormal), v));
    f = pow(f, uPower);
    gl_FragColor = vec4(uColor * f * uIntensity * 1.6, f * 0.85);
  }`
)

/* ===================== TWINKLING STAR FIELD ===================== */
const StarFieldMaterial = shaderMaterial(
  { uTime: 0, uSize: 1.6 },
  /* vertex */ `
  attribute float aRandom;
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
  /* fragment */ `
  varying float vRandom;
  varying vec3 vColor;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float alpha = smoothstep(0.5, 0.0, d);
    vec3 col = vColor * (0.8 + smoothstep(0.18, 0.0, d) * 1.6);
    // cross sparkle for bigger stars
    float cross = (smoothstep(0.02, 0.0, abs(uv.x)) + smoothstep(0.02, 0.0, abs(uv.y))) * step(0.7, vRandom);
    col += vColor * cross * 0.6;
    gl_FragColor = vec4(col, alpha);
  }`
)

extend({
  RockyPlanetMaterial,
  GasGiantMaterial,
  GoldGasMaterial,
  TealPlanetMaterial,
  GlowDataMaterial,
  SunMaterial,
  AtmosphereMaterial,
  StarFieldMaterial,
})

/* =====================================================================
   3D Path & Layout
   ===================================================================== */
const WAYPOINTS = [
  new THREE.Vector3( 0,  0,    0   ),
  new THREE.Vector3( 0,  2,   -3   ),
  new THREE.Vector3( 0,  6,  -10   ),
  new THREE.Vector3( 1,  8,  -22   ),
  new THREE.Vector3( 5,  7,  -42   ),
  new THREE.Vector3( 8,  4,  -58   ),
  new THREE.Vector3(-3,  3,  -82   ),
  new THREE.Vector3(-9,  1, -100   ),
  new THREE.Vector3( 4,  6, -130   ),
  new THREE.Vector3(10,  8, -148   ),
  new THREE.Vector3(-6, -1, -178   ),
  new THREE.Vector3(-9, -2, -196   ),
  new THREE.Vector3( 3,  4, -222   ),
  new THREE.Vector3( 6,  3, -238   ),
  new THREE.Vector3( 0,  1, -262   ),
]
const CURVE = new THREE.CatmullRomCurve3(WAYPOINTS, false, 'catmullrom', 0.5)

const PLANETS = {
  build:        { pos: new THREE.Vector3( 11,  7,  -52), size: 3.5 },
  automate:     { pos: new THREE.Vector3(-12,  1,  -92), size: 3.2 },
  scale:        { pos: new THREE.Vector3( 13,  9, -140), size: 5.8 },
  systems:      { pos: new THREE.Vector3(-13, -3, -188), size: 3.0 },
  intelligence: { pos: new THREE.Vector3(  9,  4, -232), size: 2.8 },
}
const SUN = new THREE.Vector3(0, 1, -270)

/* ===================== ROCKET ===================== */
function Rocket({ progress }) {
  const ref = useRef()
  const flame = useRef()
  const flameInner = useRef()
  const tmpPos = useMemo(() => new THREE.Vector3(), [])
  const tmpTangent = useMemo(() => new THREE.Vector3(), [])
  const tmpLook = useMemo(() => new THREE.Vector3(), [])

  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    const p = progress.current
    CURVE.getPointAt(clamp(p, 0, 1), tmpPos)
    CURVE.getTangentAt(clamp(p, 0.0001, 0.9999), tmpTangent)
    ref.current.position.copy(tmpPos)
    tmpLook.copy(tmpPos).add(tmpTangent)
    ref.current.lookAt(tmpLook)
    const roll = Math.sin(t * 0.5) * 0.06
    ref.current.rotateZ(roll)
    if (flame.current) {
      const f = 0.85 + Math.sin(t * 28) * 0.1 + Math.sin(t * 17) * 0.08
      flame.current.scale.set(f, f * 1.3, f)
    }
    if (flameInner.current) {
      const f = 0.85 + Math.sin(t * 35) * 0.15
      flameInner.current.scale.set(f, f * 1.4, f)
    }
  })

  return (
    <group ref={ref}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.18, 0.22, 1.2, 24]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.3} metalness={0.85} envMapIntensity={1.2} />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <coneGeometry args={[0.18, 0.5, 24]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.25} metalness={0.9} envMapIntensity={1.2} />
        </mesh>
        <mesh position={[0, 0.35, 0.16]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={3} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.201, 0.201, 0.07, 24]} />
          <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
        {[0, 120, 240].map((deg) => (
          <group key={deg} rotation={[0, (deg * Math.PI) / 180, 0]}>
            <mesh position={[0.22, -0.5, 0]} rotation={[0, 0, -0.4]}>
              <boxGeometry args={[0.04, 0.32, 0.22]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.85} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.66, 0]}>
          <cylinderGeometry args={[0.18, 0.22, 0.12, 24]} />
          <meshStandardMaterial color="#475569" roughness={0.6} metalness={0.5} />
        </mesh>
        <mesh ref={flame} position={[0, -1.0, 0]}>
          <coneGeometry args={[0.18, 0.7, 24, 1, true]} />
          <meshBasicMaterial color="#fb923c" transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        <mesh ref={flameInner} position={[0, -0.92, 0]}>
          <coneGeometry args={[0.1, 0.5, 16, 1, true]} />
          <meshBasicMaterial color="#fef3c7" transparent opacity={0.9} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        <pointLight position={[0, -0.9, 0]} intensity={1.1} color="#fb923c" distance={3.5} decay={2.2} />
      </group>
    </group>
  )
}

/* ===================== EXHAUST TRAIL ===================== */
function ExhaustTrail({ progress }) {
  const COUNT = 220
  const ref = useRef()
  const data = useMemo(() => {
    const positions = new Float32Array(COUNT * 3)
    const ages = new Float32Array(COUNT)
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3]     = 0
      positions[i * 3 + 1] = 0
      positions[i * 3 + 2] = 0
      ages[i] = i / COUNT
    }
    return { positions, ages }
  }, [])
  const head = useRef(0)
  const tmpPos = useMemo(() => new THREE.Vector3(), [])
  const tmpTangent = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, delta) => {
    if (!ref.current) return
    const p = progress.current
    CURVE.getPointAt(clamp(p, 0, 1), tmpPos)
    CURVE.getTangentAt(clamp(p, 0.0001, 0.9999), tmpTangent)
    // spawn point: behind the rocket (negative of tangent direction)
    const spawn = tmpPos.clone().add(tmpTangent.clone().multiplyScalar(-0.6))
    spawn.x += (Math.random() - 0.5) * 0.08
    spawn.y += (Math.random() - 0.5) * 0.08
    spawn.z += (Math.random() - 0.5) * 0.08
    const i = head.current
    data.positions[i * 3]     = spawn.x
    data.positions[i * 3 + 1] = spawn.y
    data.positions[i * 3 + 2] = spawn.z
    data.ages[i] = 0
    head.current = (i + 1) % COUNT

    // age all particles
    for (let k = 0; k < COUNT; k++) data.ages[k] += delta * 0.7
    ref.current.geometry.attributes.position.needsUpdate = true
    ref.current.geometry.attributes.aAge.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={COUNT} array={data.positions} itemSize={3} />
        <bufferAttribute attach="attributes-aAge" count={COUNT} array={data.ages} itemSize={1} />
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
            gl_PointSize = (8.0 + 25.0 * life) * (200.0 / -mv.z);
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
            vec3 hot = vec3(1.0, 0.95, 0.7);
            vec3 cool = vec3(1.0, 0.45, 0.05);
            vec3 col = mix(cool, hot, smoothstep(0.4, 1.0, life));
            col *= life * life * 2.0;
            gl_FragColor = vec4(col, a * life);
          }
        `}
      />
    </points>
  )
}

/* ===================== CHASE CAMERA ===================== */
function ChaseCamera({ progress }) {
  const tmpPos = useMemo(() => new THREE.Vector3(), [])
  const tmpTangent = useMemo(() => new THREE.Vector3(), [])
  const tmpUp = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  const tmpCamPos = useMemo(() => new THREE.Vector3(), [])
  const tmpLook = useMemo(() => new THREE.Vector3(), [])
  useFrame((state) => {
    const p = progress.current
    const t = state.clock.elapsedTime
    CURVE.getPointAt(clamp(p, 0, 1), tmpPos)
    CURVE.getTangentAt(clamp(p, 0.0001, 0.9999), tmpTangent)
    const side = new THREE.Vector3().crossVectors(tmpTangent, tmpUp).normalize()
    const upVec = new THREE.Vector3().crossVectors(side, tmpTangent).normalize()
    const back = tmpTangent.clone().multiplyScalar(-5.5)
    const up = upVec.clone().multiplyScalar(1.8)
    const sway = Math.sin(t * 0.25 + p * 12) * 0.4
    const sideOff = side.clone().multiplyScalar(sway)
    tmpCamPos.copy(tmpPos).add(back).add(up).add(sideOff)
    state.camera.position.lerp(tmpCamPos, 0.12)
    tmpLook.copy(tmpPos).add(tmpTangent.clone().multiplyScalar(6)).add(new THREE.Vector3(0, 0.3, 0))
    state.camera.lookAt(tmpLook)
  })
  return null
}

/* ===================== PLANET COMPONENTS ===================== */
function PlanetSphere({ size, MaterialTag, materialProps = {}, rotationSpeed = 0.04 }) {
  const meshRef = useRef()
  const matRef = useRef()
  useFrame((state) => {
    if (meshRef.current) meshRef.current.rotation.y = state.clock.elapsedTime * rotationSpeed
    if (matRef.current && matRef.current.uTime !== undefined) matRef.current.uTime = state.clock.elapsedTime
  })
  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[size, 96, 96]} />
      {/* Custom shader material via extend */}
      <MaterialTag ref={matRef} {...materialProps} />
    </mesh>
  )
}

function Atmosphere({ size, color = '#7dd3fc', power = 4.5, intensity = 0.4 }) {
  return (
    <mesh>
      <sphereGeometry args={[size * 1.035, 48, 48]} />
      <atmosphereMaterial
        attach="material"
        uColor={new THREE.Color(color)}
        uPower={power}
        uIntensity={intensity}
        transparent
        depthWrite={false}
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

function BuildPlanet() {
  return (
    <group position={PLANETS.build.pos.toArray()} rotation={[0.3, 0, 0.15]}>
      <PlanetSphere size={PLANETS.build.size} MaterialTag="rockyPlanetMaterial" rotationSpeed={0.025} />
      <Atmosphere size={PLANETS.build.size} color="#fb923c" power={2.6} intensity={1.0} />
    </group>
  )
}

function AutomatePlanet() {
  const ringsRef = useRef()
  useFrame((state) => { if (ringsRef.current) ringsRef.current.rotation.z = state.clock.elapsedTime * 0.08 })
  const size = PLANETS.automate.size
  return (
    <group position={PLANETS.automate.pos.toArray()} rotation={[0.4, 0.1, 0.25]}>
      <PlanetSphere size={size} MaterialTag="goldGasMaterial" rotationSpeed={0.05} />
      <Atmosphere size={size} color="#fbbf24" power={2.8} intensity={1.1} />
      <group ref={ringsRef} rotation={[Math.PI / 2.4, 0, 0]}>
        {[1.55, 1.72, 1.88, 2.05, 2.22].map((r, i) => (
          <mesh key={i}>
            <torusGeometry args={[size * r, 0.05 + i * 0.012, 6, 220]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#fde68a' : '#f59e0b'} emissive="#fbbf24" emissiveIntensity={0.4} roughness={0.4} metalness={0.6} transparent opacity={0.92 - i * 0.08} toneMapped={false} />
          </mesh>
        ))}
        {/* faint outer ring dust */}
        <mesh>
          <ringGeometry args={[size * 1.5, size * 2.35, 96]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.05} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function ScalePlanet() {
  return (
    <group position={PLANETS.scale.pos.toArray()} rotation={[0.15, 0, 0.05]}>
      <PlanetSphere size={PLANETS.scale.size} MaterialTag="gasGiantMaterial" rotationSpeed={0.03} />
      <Atmosphere size={PLANETS.scale.size} color="#60a5fa" power={2.6} intensity={1.2} />
    </group>
  )
}

function SystemsPlanet() {
  const moonsRef = useRef([])
  const orbits = useMemo(() => [
    { r: PLANETS.systems.size * 1.9, sp: 0.45, ph: 0,    tilt: 0.2, sz: PLANETS.systems.size * 0.13 },
    { r: PLANETS.systems.size * 2.3, sp: 0.32, ph: 1.5,  tilt: -0.4, sz: PLANETS.systems.size * 0.10 },
    { r: PLANETS.systems.size * 2.7, sp: 0.25, ph: 3.0,  tilt: 0.5, sz: PLANETS.systems.size * 0.16 },
    { r: PLANETS.systems.size * 3.1, sp: 0.18, ph: 4.5,  tilt: -0.15, sz: PLANETS.systems.size * 0.09 },
  ], [])
  useFrame((state) => {
    orbits.forEach((o, i) => {
      const m = moonsRef.current[i]; if (!m) return
      const a = state.clock.elapsedTime * o.sp + o.ph
      m.position.set(Math.cos(a) * o.r, Math.sin(o.tilt) * Math.sin(a) * o.r * 0.3, Math.sin(a) * o.r)
      m.rotation.y = a
    })
  })
  return (
    <group position={PLANETS.systems.pos.toArray()}>
      <PlanetSphere size={PLANETS.systems.size} MaterialTag="tealPlanetMaterial" rotationSpeed={0.03} />
      <Atmosphere size={PLANETS.systems.size} color="#5eead4" power={2.6} intensity={1.0} />
      {orbits.map((o, i) => (
        <mesh key={i} ref={(el) => (moonsRef.current[i] = el)}>
          <sphereGeometry args={[o.sz, 24, 24]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.85} metalness={0.1} emissive="#5eead4" emissiveIntensity={0.2} />
        </mesh>
      ))}
      {orbits.map((o, i) => (
        <mesh key={`r${i}`} rotation={[Math.PI / 2 + o.tilt, 0, 0]}>
          <torusGeometry args={[o.r, 0.008, 6, 120]} />
          <meshBasicMaterial color="#5eead4" transparent opacity={0.22} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function IntelligencePlanet() {
  return (
    <group position={PLANETS.intelligence.pos.toArray()}>
      <PlanetSphere size={PLANETS.intelligence.size} MaterialTag="glowDataMaterial" rotationSpeed={0.06} />
      <Atmosphere size={PLANETS.intelligence.size} color="#22d3ee" power={4.0} intensity={0.5} />
      <pointLight intensity={1.0} color="#22d3ee" distance={8} decay={2.2} />
    </group>
  )
}

function FinalSun() {
  const haloRef = useRef()
  useFrame((state) => {
    if (haloRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 0.6) * 0.03
      haloRef.current.scale.set(s, s, s)
    }
  })
  const size = 3.2
  return (
    <group position={SUN.toArray()}>
      <PlanetSphere size={size} MaterialTag="sunMaterial" rotationSpeed={0.05} />
      {/* Subtle corona only */}
      <mesh ref={haloRef}>
        <sphereGeometry args={[size * 1.08, 48, 48]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.18} side={THREE.BackSide} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <pointLight intensity={1.6} color="#fde68a" distance={40} decay={2} />
    </group>
  )
}

/* ===================== LAUNCH PAD ===================== */
function LaunchPad() {
  return (
    <group position={[0, -0.8, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[7, 64]} />
        <meshStandardMaterial color="#0a0f1d" roughness={0.95} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.4, 1.5, 64]} />
        <meshBasicMaterial color="#00d4ff" transparent opacity={0.85} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.0, 2.04, 64]} />
        <meshBasicMaterial color="#00d4ff" transparent opacity={0.4} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.8, 2.82, 64]} />
        <meshBasicMaterial color="#00d4ff" transparent opacity={0.2} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/* ===================== TWINKLING STAR FIELD ===================== */
function StarField({ count = 5000, radius = 220 }) {
  const ref = useRef()
  const matRef = useRef()
  const { positions, colors, randoms } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const randoms = new Float32Array(count)
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#fde68a'),
      new THREE.Color('#bfdbfe'),
      new THREE.Color('#fecaca'),
      new THREE.Color('#a5f3fc'),
      new THREE.Color('#ddd6fe'),
    ]
    for (let i = 0; i < count; i++) {
      // distribute on a sphere shell
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = radius * (0.85 + Math.random() * 0.15)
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
    // counter-translate to follow camera (so stars feel infinite)
    if (ref.current) ref.current.position.copy(state.camera.position)
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-aColor" count={count} array={colors} itemSize={3} />
        <bufferAttribute attach="attributes-aRandom" count={count} array={randoms} itemSize={1} />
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

/* ===================== SHOOTING STARS ===================== */
function ShootingStars({ count = 8 }) {
  const group = useRef()
  const items = useMemo(() => Array.from({ length: count }).map(() => spawnShootingStar()), [count])

  useFrame((state, delta) => {
    if (!group.current) return
    const cam = state.camera.position
    items.forEach((it, i) => {
      it.life += delta
      if (it.life > it.duration) Object.assign(it, spawnShootingStar(cam))
      const outer = group.current.children[i]
      if (!outer) return
      const inner = outer.children[0]
      const t = Math.max(0, it.life) / it.duration
      const easeIn = t < 0.15 ? t / 0.15 : 1
      const easeOut = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1
      const alpha = Math.max(0, easeIn * easeOut)
      const head = new THREE.Vector3().lerpVectors(it.start, it.end, t)
      outer.position.copy(head)
      // Orient outer so local +Y axis aligns with motion direction
      // (cone's apex / bright "head" is at +Y by default)
      const dir = new THREE.Vector3().subVectors(it.end, it.start).normalize()
      const up = Math.abs(dir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)
      const right = new THREE.Vector3().crossVectors(up, dir).normalize()
      const newZ = new THREE.Vector3().crossVectors(right, dir).normalize()
      const m = new THREE.Matrix4().makeBasis(right, dir, newZ)
      outer.quaternion.setFromRotationMatrix(m)
      if (inner && inner.material) inner.material.opacity = 0.95 * alpha
      const headSphere = outer.children[1]
      if (headSphere && headSphere.material) headSphere.material.opacity = alpha
    })
  })

  function spawnShootingStar(cam) {
    // Spawn ahead of where the camera will look, going in a downward-diagonal motion
    const base = new THREE.Vector3()
    if (cam) base.copy(cam).add(new THREE.Vector3(
      (Math.random() - 0.5) * 70,
      8 + Math.random() * 18,
      -45 - Math.random() * 30,
    ))
    else base.set((Math.random() - 0.5) * 70, 8 + Math.random() * 18, -45 - Math.random() * 30)
    const travel = new THREE.Vector3(
      (Math.random() - 0.5) * 1.2,
      -1 - Math.random() * 0.5,
      (Math.random() - 0.5) * 1.2,
    ).normalize().multiplyScalar(35)
    return {
      start: base.clone(),
      end: base.clone().add(travel),
      life: -Math.random() * 6,
      duration: 1.4 + Math.random() * 1.4,
    }
  }

  return (
    <group ref={group}>
      {items.map((_, i) => (
        <group key={i}>
          <mesh>
            {/* radiusTop = bigger (the bright HEAD at +Y), radiusBottom = 0 (tail fades to nothing at -Y) */}
            <cylinderGeometry args={[0.10, 0.0, 3.5, 12, 1, true]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
          {/* Bright head point */}
          <mesh position={[0, 1.75, 0]}>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ===================== NEBULA CLOUDS ===================== */
function NebulaSprites() {
  // Removed entirely — was creating big colored halos that made space feel cartoonish.
  return null
}

/* ===================== MAIN SCENE ===================== */
export default function Scene3D() {
  const progress = useRef(0)
  const [mounted, setMounted] = useState(false)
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
        <fog attach="fog" args={['#000004', 50, 180]} />

        <ambientLight intensity={0.06} />
        <hemisphereLight args={['#1e3a8a', '#000000', 0.08]} />
        {/* Distant sun: dim directional so most light comes from local sources */}
        <directionalLight position={[10, 8, -260]} intensity={0.55} color="#fef3c7" />
        {/* Warm spot at the launch pad — only lights things very close */}
        <pointLight position={[0, 0, 0]} intensity={0.8} color="#fb923c" distance={5} decay={2.2} />

        <Suspense fallback={null}>
          <ChaseCamera progress={progress} />
          <Rocket progress={progress} />
          <ExhaustTrail progress={progress} />
          <LaunchPad />

          <BuildPlanet />
          <AutomatePlanet />
          <ScalePlanet />
          <SystemsPlanet />
          <IntelligencePlanet />
          <FinalSun />

          <NebulaSprites />
          <StarField count={isMobile ? 1800 : 5500} radius={260} />
          <ShootingStars count={isMobile ? 3 : 7} />
        </Suspense>

        {!isMobile && (
          <EffectComposer multisampling={0} disableNormalPass>
            <Bloom intensity={0.55} luminanceThreshold={0.55} luminanceSmoothing={0.85} mipmapBlur radius={0.7} />
            <Vignette eskil={false} offset={0.18} darkness={0.95} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  )
}
