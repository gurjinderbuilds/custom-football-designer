import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function LiquidTransition({ isActive, label = 'MATCH BALL STUDIO', onMidpoint, onComplete }) {
  const overlayRef = useRef(null)
  const textRef = useRef(null)

  useEffect(() => {
    if (!isActive) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      onMidpoint?.()
      onComplete?.()
      return
    }

    const overlay = overlayRef.current
    const text = textRef.current
    if (!overlay) return

    const tl = gsap.timeline({
      onComplete: () => {
        onComplete?.()
      }
    })

    tl.set(overlay, { yPercent: 100, borderTopLeftRadius: '40%', borderTopRightRadius: '40%' })
      .to(overlay, {
        yPercent: 0,
        borderTopLeftRadius: '0%',
        borderTopRightRadius: '0%',
        duration: 0.48,
        ease: 'power4.inOut'
      })
      .fromTo(
        text,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.25, ease: 'power3.out' },
        '-=0.18'
      )
      .add(() => {
        onMidpoint?.()
      })
      .to(text, { y: -14, opacity: 0, duration: 0.2, ease: 'power2.in' }, '+=0.12')
      .to(overlay, {
        yPercent: -100,
        borderBottomLeftRadius: '40%',
        borderBottomRightRadius: '40%',
        duration: 0.5,
        ease: 'power4.inOut'
      })

    return () => {
      tl.kill()
    }
  }, [isActive, onMidpoint, onComplete])

  if (!isActive) return null

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#141a16] text-white pointer-events-all"
    >
      <div ref={textRef} className="flex items-center gap-3 font-mono text-xs tracking-[0.26em]">
        <span className="h-2 w-2 rounded-full bg-[#ff3b1d]" />
        <span>{label}</span>
      </div>
    </div>
  )
}
