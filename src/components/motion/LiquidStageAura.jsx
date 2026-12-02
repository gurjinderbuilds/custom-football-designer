import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const KINETIC_WORDS = ['BESPOKE', '32-PANEL', 'MATCH', 'STUDIO']

export default function LiquidStageAura() {
  const rootRef = useRef(null)
  const blobOneRef = useRef(null)
  const blobTwoRef = useRef(null)
  const wordRefs = useRef([])
  const tickerRef = useRef(null)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      // Liquid organic morphing blobs
      if (blobOneRef.current) {
        gsap.to(blobOneRef.current, {
          borderRadius: '62% 38% 46% 54% / 58% 42% 58% 42%',
          x: 28,
          y: -18,
          scale: 1.08,
          rotation: 25,
          duration: 7,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        })
      }

      if (blobTwoRef.current) {
        gsap.to(blobTwoRef.current, {
          borderRadius: '44% 56% 64% 36% / 40% 60% 40% 60%',
          x: -24,
          y: 22,
          scale: 0.94,
          rotation: -20,
          duration: 8.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        })
      }

      // Kinetic display typography entrance
      const words = wordRefs.current.filter(Boolean)
      if (words.length > 0) {
        gsap.fromTo(
          words,
          { yPercent: 110, skewY: 4, opacity: 0 },
          {
            yPercent: 0,
            skewY: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power4.out'
          }
        )
      }

      // Continuous subtle kinetic marquee along the bottom-left/top backdrop
      if (tickerRef.current) {
        gsap.to(tickerRef.current, {
          xPercent: -50,
          duration: 24,
          repeat: -1,
          ease: 'none'
        })
      }
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Liquid Morphing Aura Blobs */}
      <div
        ref={blobOneRef}
        className="absolute left-1/2 top-1/2 -translate-x-[58%] -translate-y-[52%] h-[340px] w-[340px] sm:h-[460px] sm:w-[460px] opacity-25 blur-3xl"
        style={{
          background: 'radial-gradient(circle at 35% 35%, #0f766e 0%, rgba(15, 118, 110, 0.25) 55%, transparent 78%)',
          borderRadius: '48% 52% 60% 40% / 45% 55% 45% 55%'
        }}
      />
      <div
        ref={blobTwoRef}
        className="absolute left-1/2 top-1/2 -translate-x-[40%] -translate-y-[44%] h-[300px] w-[300px] sm:h-[420px] sm:w-[420px] opacity-18 blur-3xl"
        style={{
          background: 'radial-gradient(circle at 65% 60%, #ea580c 0%, rgba(234, 88, 12, 0.2) 52%, transparent 78%)',
          borderRadius: '55% 45% 42% 58% / 58% 42% 58% 42%'
        }}
      />

      {/* Kinetic Architectural Display Typography Behind Ball */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex flex-col items-center justify-center opacity-[0.045]">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-6">
          {KINETIC_WORDS.map((word, idx) => (
            <div key={word} className="overflow-hidden">
              <span
                ref={(el) => {
                  wordRefs.current[idx] = el
                }}
                className="inline-block font-sans text-4xl sm:text-6xl xl:text-7xl font-extrabold tracking-tighter text-white"
              >
                {word}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle Kinetic Ticker Strip */}
      <div className="absolute bottom-14 left-0 right-0 overflow-hidden opacity-[0.06]">
        <div ref={tickerRef} className="flex w-max whitespace-nowrap font-mono text-[11px] font-semibold tracking-[0.22em] text-white">
          <span className="pr-10">
            32 MESH PANELS · 20 HEXAGONS · 12 PENTAGONS · LIVE UV SYNC · 360° STUDIO ·
          </span>
          <span className="pr-10">
            32 MESH PANELS · 20 HEXAGONS · 12 PENTAGONS · LIVE UV SYNC · 360° STUDIO ·
          </span>
          <span className="pr-10">
            32 MESH PANELS · 20 HEXAGONS · 12 PENTAGONS · LIVE UV SYNC · 360° STUDIO ·
          </span>
          <span className="pr-10">
            32 MESH PANELS · 20 HEXAGONS · 12 PENTAGONS · LIVE UV SYNC · 360° STUDIO ·
          </span>
        </div>
      </div>
    </div>
  )
}
