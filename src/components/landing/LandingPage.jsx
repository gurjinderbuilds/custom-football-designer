import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, ArrowUp } from 'lucide-react'
import FootballCanvas from '../editor3d/FootballCanvas'
import LiquidStageAura from '../motion/LiquidStageAura'

gsap.registerPlugin(ScrollTrigger)

const HERO_HEADLINE = [
  ['Engineered', 'in', '32', 'panels.'],
  ['Designed', 'for', 'the', 'pitch.']
]

const PILLARS = [
  {
    num: '01',
    tag: 'GEOMETRY',
    title: 'Concave 32-Mesh Architecture',
    body: 'Twenty hexagonal and twelve pentagonal panels sculpted into a true truncated icosahedron with physical seam grooves.'
  },
  {
    num: '02',
    tag: 'OPTICS',
    title: 'Normalized 1:1 UV Projection',
    body: 'Every panel carries normalized UV coordinates so crests, typography, and full-bleed graphics wrap cleanly without edge warping.'
  },
  {
    num: '03',
    tag: 'FINISH',
    title: 'Physically Based Surface Sync',
    body: 'Real-time roughness, specular highlights, and studio three-point lighting render synthetic leather and stitching with depth.'
  }
]

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Select Geometry',
    desc: 'Target a single hero panel or select multiple hexagonal and pentagonal groups inside the 2D/3D Studio.'
  },
  {
    step: '02',
    title: 'Project Artwork',
    desc: 'Upload high-resolution PNG, JPG, WEBP, or SVG assets with aspect-locked Cover or Contain framing.'
  },
  {
    step: '03',
    title: 'Tune & Export',
    desc: 'Dial in unprinted panel pigments and seam stitching, inspect in 360° fullscreen, and export a studio PNG.'
  }
]

export default function LandingPage({ onEnterStudio }) {
  const pageRef = useRef(null)
  const progressRef = useRef(null)
  const heroBgTextRef = useRef(null)
  const wordRefs = useRef([])
  const fadeRefs = useRef([])
  const manifestoRef = useRef(null)
  const scrubBandRef = useRef(null)
  const scrubTextRef = useRef(null)
  const pillarRefs = useRef([])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      // Top Scroll Progress Hairline
      if (progressRef.current && pageRef.current) {
        gsap.fromTo(
          progressRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: pageRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true
            }
          }
        )
      }

      // Hero kinetic headline reveal
      const words = wordRefs.current.filter(Boolean)
      if (words.length > 0) {
        gsap.fromTo(
          words,
          { yPercent: 115, skewY: 5, opacity: 0 },
          {
            yPercent: 0,
            skewY: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.055,
            ease: 'power4.out',
            clearProps: 'transform'
          }
        )
      }

      const fades = fadeRefs.current.filter(Boolean)
      if (fades.length > 0) {
        gsap.fromTo(
          fades,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            delay: 0.25,
            ease: 'power3.out',
            clearProps: 'transform'
          }
        )
      }

      // Manifesto scroll-triggered reveal
      if (manifestoRef.current) {
        gsap.fromTo(
          manifestoRef.current,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: manifestoRef.current,
              start: 'top 82%'
            }
          }
        )
      }

      // Pillars staggered scroll reveal
      const pillars = pillarRefs.current.filter(Boolean)
      if (pillars.length > 0) {
        gsap.fromTo(
          pillars,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: pillars[0],
              start: 'top 84%'
            }
          }
        )
      }

      // Scroll-scrubbed kinetic statement band
      if (scrubBandRef.current && scrubTextRef.current) {
        gsap.fromTo(
          scrubTextRef.current,
          { xPercent: 8 },
          {
            xPercent: -26,
            ease: 'none',
            scrollTrigger: {
              trigger: scrubBandRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8
            }
          }
        )
      }

      // Pointer-reactive parallax on giant hero backdrop typography
      if (heroBgTextRef.current) {
        const xTo = gsap.quickTo(heroBgTextRef.current, 'x', { duration: 0.8, ease: 'power3.out' })
        const yTo = gsap.quickTo(heroBgTextRef.current, 'y', { duration: 0.8, ease: 'power3.out' })

        const onMove = (e) => {
          const nx = (e.clientX / window.innerWidth - 0.5) * -32
          const ny = (e.clientY / window.innerHeight - 0.5) * -20
          xTo(nx)
          yTo(ny)
        }
        window.addEventListener('pointermove', onMove)
        return () => window.removeEventListener('pointermove', onMove)
      }
    }, pageRef)

    return () => ctx.revert()
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  let wordIdx = 0

  return (
    <div ref={pageRef} className="min-h-screen bg-white text-[#0a0a0a] flex flex-col">
      {/* Top Scroll Progress Hairline */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] origin-left bg-[#ff3b1d]"
        style={{ transform: 'scaleX(0)' }}
      />

      {/* Minimal Editorial Navigation */}
      <header className="sticky top-0 z-40 border-b border-black/10 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#ff3b1d]" />
            <span className="text-sm font-bold tracking-tight">Match Ball Studio</span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-[#555555]">
            <a href="#craft" className="hover:text-[#0a0a0a] transition-colors">Craft</a>
            <a href="#anatomy" className="hover:text-[#0a0a0a] transition-colors">Anatomy</a>
            <a href="#process" className="hover:text-[#0a0a0a] transition-colors">Process</a>
          </nav>

          <button
            type="button"
            data-cursor="OPEN"
            onClick={onEnterStudio}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0a0a0a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ff3b1d] transition-colors cursor-pointer active:scale-[0.98]"
          >
            <span>Open Studio</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Section 1: Cinematic Luxury-Sports Hero (Pure Showcase, No Editor UI) */}
      <section className="relative min-h-[calc(100dvh-56px)] w-full overflow-hidden studio-stage-bg text-white flex flex-col justify-between">
        <LiquidStageAura />

        {/* Giant Parallaxed Background Typography */}
        <div
          ref={heroBgTextRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center select-none opacity-[0.06]"
        >
          <div className="font-sans text-[19vw] lg:text-[16vw] font-bold leading-[0.82] tracking-[-0.06em] whitespace-nowrap">
            MATCH 32
          </div>
        </div>

        {/* Top Hero Micro-Specs */}
        <div className="relative z-20 mx-auto w-full max-w-[1440px] px-4 sm:px-8 pt-6 flex items-center justify-between font-mono text-[11px] text-zinc-400">
          <span>BESPOKE FOOTBALL PRODUCTION</span>
          <span className="hidden sm:inline">32 CONCAVE PANELS · WEBGL 2.0</span>
        </div>

        {/* Centerpiece Non-Interactive 3D Sculpture */}
        <div className="pointer-events-none relative z-20 mx-auto w-full max-w-[820px] h-[44dvh] sm:h-[52dvh] min-h-[300px]">
          <FootballCanvas
            isAutoRotating={true}
            isWireframe={false}
            showHint={false}
            modelUrl="/models/circle-soccer-concave.glb"
          />
        </div>

        {/* Bottom Foreground Editorial Copy & CTA */}
        <div className="relative z-20 mx-auto w-full max-w-[1440px] px-4 sm:px-8 pb-8 pt-2">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-t border-white/12 pt-6">
            <div>
              <h1 className="text-[clamp(2rem,4.5vw,3.85rem)] font-bold leading-[0.96] tracking-[-0.04em] text-white">
                {HERO_HEADLINE.map((line, lIdx) => (
                  <span key={lIdx} className="block">
                    {line.map((word) => {
                      const idx = wordIdx++
                      return (
                        <span key={`${lIdx}-${word}`} className="inline-block overflow-hidden mr-[0.22em] pb-[0.05em]">
                          <span
                            ref={(el) => {
                              wordRefs.current[idx] = el
                            }}
                            className="inline-block"
                          >
                            {word}
                          </span>
                        </span>
                      )
                    })}
                  </span>
                ))}
              </h1>
            </div>

            <div
              ref={(el) => {
                fadeRefs.current[0] = el
              }}
              className="flex flex-col sm:flex-row sm:items-center gap-4 lg:gap-6"
            >
              <p className="max-w-xs text-xs sm:text-sm leading-relaxed text-zinc-300">
                A precision 3D customization studio for bespoke match balls. Built for clubs, designers, and collectors.
              </p>
              <button
                type="button"
                data-cursor="ENTER"
                onClick={onEnterStudio}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#ff3b1d] px-6 py-3.5 text-sm font-semibold text-white hover:bg-white hover:text-[#0a0a0a] transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
              >
                <span>Launch Studio</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Editorial Manifesto (itsasidejob.com-style generous whitespace) */}
      <section id="craft" className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-20 sm:py-28">
        <div ref={manifestoRef} className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 lg:gap-12 items-start">
          <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#666666] pt-2">
            ABOUT THE STUDIO
          </span>
          <p className="text-[clamp(1.5rem,3vw,2.65rem)] font-medium leading-[1.2] tracking-[-0.025em] text-[#0a0a0a] max-w-4xl">
            Every match ball begins as thirty-two individual geometric surfaces. We pair industrial UV precision with real-time 3D rendering so your artwork, pigments, and seams align before production.
          </p>
        </div>
      </section>

      {/* Section 3: Materiality & Anatomy (3-Column Hairline Grid) */}
      <section id="anatomy" className="border-t border-b border-black/10 bg-[#f5f5f3]">
        <div className="mx-auto max-w-[1440px] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-black/10">
          {PILLARS.map((item, idx) => (
            <div
              key={item.num}
              ref={(el) => {
                pillarRefs.current[idx] = el
              }}
              className="px-4 sm:px-8 py-10 sm:py-14 flex flex-col justify-between gap-8"
            >
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="font-semibold text-[#ff3b1d]">{item.num}</span>
                <span className="tracking-[0.16em] text-[#666666]">{item.tag}</span>
              </div>
              <div className="flex flex-col gap-3">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0a0a0a]">
                  {item.title}
                </h2>
                <p className="text-sm leading-relaxed text-[#555555]">
                  {item.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Scroll-Scrubbed Kinetic Statement Band */}
      <section
        ref={scrubBandRef}
        className="overflow-hidden border-b border-black/10 bg-white py-9 sm:py-14 select-none"
      >
        <div
          ref={scrubTextRef}
          className="flex w-max whitespace-nowrap text-[clamp(2.5rem,6vw,5.5rem)] font-bold tracking-[-0.04em] text-[#0a0a0a]"
        >
          <span className="pr-12">EVERY SEAM. EVERY PANEL. YOURS.</span>
          <span className="pr-12 text-[#ff3b1d]">32 MESHES LIVE SYNC.</span>
          <span className="pr-12">EVERY SEAM. EVERY PANEL. YOURS.</span>
        </div>
      </section>

      {/* Section 5: Sequential Production Process */}
      <section id="process" className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-20 sm:py-28">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-black/10">
          <div>
            <span className="font-mono text-[11px] tracking-[0.16em] text-[#666666]">
              HOW IT WORKS
            </span>
            <h2 className="mt-1.5 text-2xl sm:text-4xl font-bold tracking-tight">
              Three steps from concept to export.
            </h2>
          </div>
          <button
            type="button"
            data-cursor="OPEN"
            onClick={onEnterStudio}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-sm font-semibold text-[#0a0a0a] hover:text-[#ff3b1d] transition-colors cursor-pointer"
          >
            <span>Enter Studio</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        <div className="divide-y divide-black/10">
          {PROCESS_STEPS.map((row) => (
            <div
              key={row.step}
              className="grid grid-cols-1 md:grid-cols-[80px_280px_1fr] gap-2 md:gap-6 py-7 items-baseline"
            >
              <span className="font-mono text-xs font-semibold text-[#ff3b1d]">
                {row.step}
              </span>
              <h3 className="text-lg font-bold tracking-tight text-[#0a0a0a]">
                {row.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#555555]">
                {row.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6: Comprehensive Editorial Footer */}
      <footer className="border-t border-black/10 bg-[#141a16] text-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-14 sm:py-20 flex flex-col gap-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div>
              <span className="font-mono text-[11px] tracking-[0.18em] text-zinc-400">
                READY TO CREATE
              </span>
              <h2 className="mt-2 text-[clamp(2rem,5vw,4.25rem)] font-bold leading-[0.98] tracking-[-0.04em]">
                Build your bespoke match ball.
              </h2>
            </div>

            <button
              type="button"
              data-cursor="GO"
              onClick={onEnterStudio}
              className="self-start lg:self-auto inline-flex items-center gap-2 rounded-full bg-[#ff3b1d] px-7 py-4 text-sm font-semibold text-white hover:bg-white hover:text-[#0a0a0a] transition-colors cursor-pointer shrink-0"
            >
              <span>Launch Configurator</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-white/12 pt-6 font-mono text-[11px] text-zinc-400">
            <div className="flex flex-wrap items-center gap-5">
              <span className="text-white font-semibold">MATCH BALL STUDIO</span>
              <span>32 MESHES · 20 HEX · 12 PENT</span>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>BACK TO TOP</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
