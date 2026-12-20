'use client'

import { motion, useReducedMotion } from 'framer-motion'

const RAYS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * Math.PI) / 6
  const at = (r: number) => [(24 + r * Math.cos(angle)).toFixed(2), (24 + r * Math.sin(angle)).toFixed(2)]
  return { from: at(7), to: at(i % 2 ? 12 : 16), dot: at(i % 2 ? 17 : 21.5) }
})

// The New Year mark, in the fixed Premium cyan that reads on stamp paper. With
// burst it opens once when the page loads: the rays first, then the sparks.
export function Firework({ className, burst = false }: { className: string; burst?: boolean }) {
  const still = useReducedMotion() || !burst
  const open = (delay: number) => ({
    initial: still ? false : { scale: 0.2, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] as const },
  })
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={`shrink-0 text-cyan-700 ${className}`}>
      <motion.g {...open(0.3)} stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
        {RAYS.map(({ from, to }, i) => (
          <line key={i} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} />
        ))}
      </motion.g>
      <motion.g {...open(0.45)} fill="currentColor">
        {RAYS.map(({ dot }, i) => (
          <circle key={i} cx={dot[0]} cy={dot[1]} r={1.5} />
        ))}
      </motion.g>
    </svg>
  )
}
