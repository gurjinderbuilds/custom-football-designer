import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

export default function CustomCursor() {
  const cursorRef = useRef(null)
  const labelRef = useRef(null)
  const [cursorText, setCursorText] = useState('')
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (isTouch || prefersReduced) return

    const el = cursorRef.current
    if (!el) return

    const xTo = gsap.quickTo(el, 'x', { duration: 0.22, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.22, ease: 'power3.out' })

    const handleMove = (e) => {
      setIsVisible(true)
      xTo(e.clientX)
      yTo(e.clientY)

      const target = e.target?.closest?.('[data-cursor]')
      const nextText = target ? target.getAttribute('data-cursor') || '' : ''
      setCursorText(nextText)
    }

    const handleLeave = () => setIsVisible(false)

    window.addEventListener('pointermove', handleMove)
    document.addEventListener('mouseleave', handleLeave)

    return () => {
      window.removeEventListener('pointermove', handleMove)
      document.removeEventListener('mouseleave', handleLeave)
    }
  }, [])

  if (!isVisible) return null

  const hasText = cursorText.length > 0

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[100] -translate-x-1/2 -translate-y-1/2 hidden lg:flex items-center justify-center"
    >
      <div
        className={`flex items-center justify-center rounded-full transition-all duration-200 ${
          hasText
            ? 'h-16 w-16 bg-[#ff3b1d] text-white shadow-lg scale-100'
            : 'h-3.5 w-3.5 bg-[#0a0a0a]/80 ring-1 ring-white/40 scale-100'
        }`}
      >
        {hasText && (
          <span
            ref={labelRef}
            className="font-mono text-[9px] font-bold tracking-[0.14em] uppercase"
          >
            {cursorText}
          </span>
        )}
      </div>
    </div>
  )
}
