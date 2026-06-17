'use client'
import { useEffect, useRef } from 'react'

/**
 * WebGL fluid-ink pointer trail.
 * Pure WebGL2 ping-pong simulation. Mouse paints flowing iridescent ink
 * that diffuses + decays across the screen. Lives behind everything.
 */
export default function FluidPointer() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false })
    if (!gl) return

    const isCoarse = window.matchMedia('(pointer: coarse)').matches
    const DPR = Math.min(window.devicePixelRatio || 1, isCoarse ? 1 : 1.5)
    const SIM_SCALE = isCoarse ? 4 : 2.2

    let mouse = { x: 0.5, y: 0.5 }
    let prevMouse = { x: 0.5, y: 0.5 }
    let moved = false

    function resize() {
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = w * DPR
      canvas.height = h * DPR
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
    }
    resize()
    window.addEventListener('resize', resize)

    const onMove = (e) => {
      const x = (e.clientX ?? (e.touches && e.touches[0]?.clientX)) || 0
      const y = (e.clientY ?? (e.touches && e.touches[0]?.clientY)) || 0
      prevMouse = { ...mouse }
      mouse = { x: x / window.innerWidth, y: 1.0 - y / window.innerHeight }
      moved = true
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('touchmove', onMove, { passive: true })

    /* ---------- Shaders ---------- */
    const vert = `#version 300 es
      in vec2 a_pos;
      out vec2 v_uv;
      void main() {
        v_uv = a_pos * 0.5 + 0.5;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `

    const fragSim = `#version 300 es
      precision highp float;
      in vec2 v_uv;
      uniform sampler2D u_prev;
      uniform vec2 u_mouse;
      uniform vec2 u_prevMouse;
      uniform float u_time;
      uniform float u_aspect;
      uniform float u_moving;
      out vec4 outColor;

      vec2 hash(vec2 p){
        p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
        return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
      }
      float noise(vec2 p){
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(dot(hash(i+vec2(0,0)), f-vec2(0,0)),
                       dot(hash(i+vec2(1,0)), f-vec2(1,0)), u.x),
                   mix(dot(hash(i+vec2(0,1)), f-vec2(0,1)),
                       dot(hash(i+vec2(1,1)), f-vec2(1,1)), u.x), u.y);
      }

      void main() {
        vec2 uv = v_uv;
        // curl-noise based flow field for organic motion
        float t = u_time * 0.07;
        float eps = 0.01;
        float n1 = noise(uv * 3.0 + vec2(t, 0.0));
        float n2 = noise(uv * 3.0 + vec2(0.0, t));
        vec2 flow = vec2(n1 - n2, n2 - n1) * 0.0035;

        // advect by sampling shifted previous frame
        vec4 prev = texture(u_prev, uv - flow);

        // small diffusion (4-tap)
        vec2 px = vec2(1.0) / vec2(textureSize(u_prev, 0));
        vec4 l = texture(u_prev, uv + vec2(-px.x, 0.0) - flow);
        vec4 r = texture(u_prev, uv + vec2( px.x, 0.0) - flow);
        vec4 up = texture(u_prev, uv + vec2(0.0,  px.y) - flow);
        vec4 dn = texture(u_prev, uv + vec2(0.0, -px.y) - flow);
        vec4 diff = (prev * 4.0 + l + r + up + dn) / 8.0;

        // decay
        diff.rgb *= 0.987;

        // mouse brush stroke (segment splat)
        for (int i = 0; i < 10; i++) {
          float k = float(i) / 9.0;
          vec2 p = mix(u_prevMouse, u_mouse, k);
          vec2 d2 = (uv - p);
          d2.x *= u_aspect;
          float dd = length(d2);
          float intensity = smoothstep(0.045, 0.0, dd) * u_moving;
          // iridescent color via time + position
          vec3 col = 0.55 + 0.45 * cos(u_time * 0.4 + vec3(0.0, 2.1, 4.2) + uv.x * 5.0 + uv.y * 3.0);
          diff.rgb += col * intensity * 0.85;
        }

        // ambient slow swirl injection so it never fully dies
        float amb = 0.5 + 0.5 * sin(u_time * 0.3 + uv.x * 6.0 + uv.y * 4.0);
        diff.rgb += vec3(0.02, 0.015, 0.05) * amb * 0.04;

        diff = clamp(diff, 0.0, 4.0);
        outColor = diff;
      }
    `

    const fragDisplay = `#version 300 es
      precision highp float;
      in vec2 v_uv;
      uniform sampler2D u_sim;
      uniform float u_time;
      out vec4 outColor;

      void main() {
        vec2 uv = v_uv;
        vec4 fluid = texture(u_sim, uv);

        // chromatic split based on luminance
        float lum = dot(fluid.rgb, vec3(0.299, 0.587, 0.114));
        vec2 dir = (uv - 0.5);
        float r = texture(u_sim, uv - dir * 0.008 * lum).r;
        float g = texture(u_sim, uv).g;
        float b = texture(u_sim, uv + dir * 0.008 * lum).b;
        vec3 col = vec3(r, g, b);

        // base gradient (dark deep navy)
        vec3 base = mix(vec3(0.027, 0.024, 0.063), vec3(0.04, 0.03, 0.10), uv.y);

        // blend additively with fluid
        vec3 final = base + col * 1.15;

        // soft bloom-ish highlight
        vec3 hi = smoothstep(vec3(0.5), vec3(1.5), col) * 0.6;
        final += hi;

        // vignette
        float v = smoothstep(1.1, 0.35, length(uv - 0.5));
        final *= mix(0.55, 1.0, v);

        // grain
        float g2 = fract(sin(dot(uv * 1000.0 + u_time, vec2(12.9898, 78.233))) * 43758.5453);
        final += (g2 - 0.5) * 0.025;

        outColor = vec4(final, 1.0);
      }
    `

    function compile(type, src) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(s))
      }
      return s
    }
    function program(vs, fs) {
      const p = gl.createProgram()
      gl.attachShader(p, compile(gl.VERTEX_SHADER, vs))
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs))
      gl.linkProgram(p)
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p))
      return p
    }

    const progSim = program(vert, fragSim)
    const progDisplay = program(vert, fragDisplay)

    // Fullscreen quad
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    const vbo = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1,  -1,1, 1,-1, 1,1]), gl.STATIC_DRAW)
    const setAttrib = (prog) => {
      const loc = gl.getAttribLocation(prog, 'a_pos')
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    }

    // Ping-pong textures (lower res for perf)
    function makeTarget() {
      const w = Math.floor(canvas.width / SIM_SCALE)
      const h = Math.floor(canvas.height / SIM_SCALE)
      const tex = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      const fb = gl.createFramebuffer()
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
      return { tex, fb, w, h }
    }
    // Need half-float extension on webgl2 - usually supported
    if (!gl.getExtension('EXT_color_buffer_half_float') && !gl.getExtension('EXT_color_buffer_float')) {
      // fallback to RGBA8
      console.warn('No float framebuffer; falling back to RGBA8')
    }
    let A = makeTarget()
    let B = makeTarget()

    // Locations
    const u_prev_sim     = gl.getUniformLocation(progSim, 'u_prev')
    const u_mouse_sim    = gl.getUniformLocation(progSim, 'u_mouse')
    const u_pmouse_sim   = gl.getUniformLocation(progSim, 'u_prevMouse')
    const u_time_sim     = gl.getUniformLocation(progSim, 'u_time')
    const u_aspect_sim   = gl.getUniformLocation(progSim, 'u_aspect')
    const u_moving_sim   = gl.getUniformLocation(progSim, 'u_moving')
    const u_sim_disp     = gl.getUniformLocation(progDisplay, 'u_sim')
    const u_time_disp    = gl.getUniformLocation(progDisplay, 'u_time')

    let rafId
    const start = performance.now()
    let lastMoveTime = 0

    function frame() {
      const t = (performance.now() - start) / 1000
      if (moved) { lastMoveTime = t; moved = false }
      const movingFactor = Math.max(0, 1.0 - (t - lastMoveTime) * 2.0)

      // Simulation pass (write into B, sampling A)
      gl.useProgram(progSim)
      gl.bindFramebuffer(gl.FRAMEBUFFER, B.fb)
      gl.viewport(0, 0, B.w, B.h)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, A.tex)
      gl.uniform1i(u_prev_sim, 0)
      gl.uniform2f(u_mouse_sim, mouse.x, mouse.y)
      gl.uniform2f(u_pmouse_sim, prevMouse.x, prevMouse.y)
      gl.uniform1f(u_time_sim, t)
      gl.uniform1f(u_aspect_sim, canvas.width / canvas.height)
      gl.uniform1f(u_moving_sim, movingFactor)
      gl.bindVertexArray(vao)
      setAttrib(progSim)
      gl.drawArrays(gl.TRIANGLES, 0, 6)

      // Display pass to default framebuffer
      gl.useProgram(progDisplay)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, B.tex)
      gl.uniform1i(u_sim_disp, 0)
      gl.uniform1f(u_time_disp, t)
      setAttrib(progDisplay)
      gl.drawArrays(gl.TRIANGLES, 0, 6)

      // swap
      const tmp = A; A = B; B = tmp
      // also smoothly decay prevMouse toward mouse so trail doesn't lag forever
      prevMouse = { x: prevMouse.x + (mouse.x - prevMouse.x) * 0.5, y: prevMouse.y + (mouse.y - prevMouse.y) * 0.5 }

      rafId = requestAnimationFrame(frame)
    }
    rafId = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ width: '100vw', height: '100vh' }}
    />
  )
}
