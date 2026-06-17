'use client'
import { useEffect, useRef } from 'react'

/* Minimal cursor: thin white ring with delayed easing. No blend modes, no color. */
export default function Cursor() {
  const ringRef = useRef(null)
  const dotRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    const pos = { x: -100, y: -100 }
    const ring = { x: -100, y: -100 }
    let hovering = false

    const onMove = (e) => { pos.x = e.clientX; pos.y = e.clientY }
    const onOver = (e) => {
      const t = e.target
      hovering = !!(t.closest && t.closest('a, button, [data-cursor="hover"], input, textarea'))
      if (ringRef.current) {
        ringRef.current.style.width = hovering ? '44px' : '28px'
        ringRef.current.style.height = hovering ? '44px' : '28px'
        ringRef.current.style.borderColor = hovering ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.4)'
      }
      if (dotRef.current) dotRef.current.style.opacity = hovering ? '0' : '1'
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseover', onOver)

    let raf
    const tick = () => {
      ring.x += (pos.x - ring.x) * 0.18
      ring.y += (pos.y - ring.y) * 0.18
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`
      if (ringRef.current) ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseover', onOver) }
  }, [])

  return (
    <>
      <div
        ref={ringRef}
        className="fixed top-0 left-0 z-[150] pointer-events-none rounded-full border"
        style={{ width: 28, height: 28, borderColor: 'rgba(255,255,255,0.4)', transition: 'width 0.25s ease, height 0.25s ease, border-color 0.25s ease', willChange: 'transform' }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 z-[150] pointer-events-none rounded-full bg-white"
        style={{ width: 4, height: 4, willChange: 'transform', transition: 'opacity 0.2s' }}
      />
    </>
  )
}
