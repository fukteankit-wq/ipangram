'use client'
import { useScroll, useTransform, motion } from 'framer-motion'
import { useRef } from 'react'

export default function SectionTransition({ children }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const opacity = useTransform(scrollYProgress, [0, 0.15, 0.85, 1], [0.3, 1, 1, 0.3])
  const scale = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.96, 1, 1, 0.96])
  const blur = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], ['blur(8px)', 'blur(0px)', 'blur(0px)', 'blur(8px)'])
  return (
    <motion.div ref={ref} style={{ opacity, scale, filter: blur }}>
      {children}
    </motion.div>
  )
}
