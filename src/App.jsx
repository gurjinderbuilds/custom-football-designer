import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { AnimatePresence, motion } from 'framer-motion'
import { Sun, Moon } from 'lucide-react'
import { CustomizationProvider, useCustomization } from './context/CustomizationContext'
import Header from './components/layout/Header'
import Editor2D from './components/editor2d/Editor2D'
import ImageUploader from './components/upload/ImageUploader'
import ColorCustomizer from './components/colors/ColorCustomizer'
import ExportPanel from './components/export/ExportPanel'
import FootballCanvas from './components/editor3d/FootballCanvas'
import FootballControls from './components/editor3d/FootballControls'
import Render3DModal from './components/modal/Render3DModal'

const SIDEBAR_SECTIONS = [
  { id: 'panels', label: 'Panels' },
  { id: 'artwork', label: 'Artwork' },
  { id: 'materials', label: 'Colors' },
  { id: 'export', label: 'Export' }
]

function CustomizerContent() {
  const {
    is3DModalOpen,
    setIs3DModalOpen,
    activeSection,
    setActiveSection,
    clearSelection,
    undo,
    redo
  } = useCustomization()

  const workspaceRef = useRef(null)
  const sidebarRef = useRef(null)
  const canvasRef = useRef(null)
  const [isAutoRotating, setIsAutoRotating] = useState(true)
  const [isWireframe, setIsWireframe] = useState(false)
  const [stageTheme, setStageTheme] = useState('light')

  // GSAP initial workspace & sidebar entrance
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      if (workspaceRef.current) {
        gsap.fromTo(
          workspaceRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.45, ease: 'power2.out' }
        )
      }
      if (sidebarRef.current) {
        gsap.fromTo(
          sidebarRef.current,
          { x: 18, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.5, delay: 0.08, ease: 'power3.out', clearProps: 'transform' }
        )
      }
    })
    return () => ctx.revert()
  }, [])

  // Keyboard shortcuts: Ctrl+Z (Undo), Ctrl+Y/Shift+Z (Redo), Space (Spin), R (Reset), Esc (Clear)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) {
          redo()
        } else {
          undo()
        }
        return
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        redo()
        return
      }

      if (e.code === 'Space') {
        e.preventDefault()
        setIsAutoRotating((prev) => !prev)
      } else if (e.key === 'r' || e.key === 'R') {
        canvasRef.current?.resetCamera()
        setIsAutoRotating(true)
      } else if (e.key === 'Escape') {
        clearSelection()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [clearSelection, undo, redo])

  const handleCapturePNG = () => {
    if (!canvasRef.current) return false
    const dataUrl = canvasRef.current.captureScreenshot()
    if (!dataUrl) return false
    const link = document.createElement('a')
    link.download = `match-ball-${Date.now()}.png`
    link.href = dataUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    return true
  }

  return (
    <div ref={workspaceRef} className="select-none h-dvh flex flex-col overflow-hidden bg-[#F5F5F2] text-[#171717]">
      {/* Minimal Top Navigation */}
      <Header onOpenExport={() => setActiveSection('export')} />

      {/* Main Workspace: ~70% 3D Stage + ~30% Right Customization Panel */}
      <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[7fr_3fr] gap-2 sm:gap-3 p-2 sm:p-3">
        {/* Central 3D Football Workspace */}
        <section
          className={`relative h-[38dvh] min-h-[220px] sm:h-[44dvh] lg:h-full w-full shrink-0 overflow-hidden rounded-2xl border border-black/8 transition-colors duration-300 ${
            stageTheme === 'light'
              ? 'bg-[#EAEAE5]'
              : 'bg-[#171717]'
          }`}
        >
          {/* Studio Stage Theme Switcher */}
          <div className="select-none absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-20 inline-flex items-center rounded-xl bg-white/90 p-0.5 backdrop-blur-md border border-black/10 shadow-2xs">
            <button
              type="button"
              onClick={() => setStageTheme('light')}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                stageTheme === 'light'
                  ? 'bg-[#171717] text-white'
                  : 'text-neutral-500 hover:text-[#171717]'
              }`}
              title="Light Studio"
            >
              <Sun className="h-3 w-3" />
              <span className="hidden xs:inline">Light</span>
            </button>
            <button
              type="button"
              onClick={() => setStageTheme('dark')}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                stageTheme === 'dark'
                  ? 'bg-[#171717] text-white'
                  : 'text-neutral-500 hover:text-[#171717]'
              }`}
              title="Dark Studio"
            >
              <Moon className="h-3 w-3" />
              <span className="hidden xs:inline">Dark</span>
            </button>
          </div>

          <FootballCanvas
            ref={canvasRef}
            isAutoRotating={isAutoRotating}
            isWireframe={isWireframe}
            modelUrl="/models/circle-soccer-concave.glb"
          />

          <FootballControls
            isAutoRotating={isAutoRotating}
            onToggleAutoRotate={() => setIsAutoRotating((prev) => !prev)}
            onZoomIn={() => canvasRef.current?.zoomIn()}
            onZoomOut={() => canvasRef.current?.zoomOut()}
            onSetPreset={(preset) => {
              if (preset !== 'front') setIsAutoRotating(false)
              canvasRef.current?.setPreset(preset)
            }}
            onResetCamera={() => {
              canvasRef.current?.resetCamera()
              setIsAutoRotating(true)
            }}
            isWireframe={isWireframe}
            onToggleWireframe={() => setIsWireframe((prev) => !prev)}
          />
        </section>

        {/* Right-Side Customization Panel */}
        <aside
          ref={sidebarRef}
          className="flex-1 min-h-0 flex flex-col rounded-2xl border border-black/8 bg-white overflow-hidden"
        >
          {/* 4-Section Workflow Tabs with Framer Motion layoutId pill */}
          <div className="select-none shrink-0 p-2 sm:p-2.5 border-b border-black/8 bg-white">
            <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#F5F5F2] p-1">
              {SIDEBAR_SECTIONS.map((sec) => {
                const isActive = activeSection === sec.id
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveSection(sec.id)}
                    className={`relative rounded-lg py-1.5 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                      isActive ? 'text-[#171717]' : 'text-neutral-500 hover:text-[#171717]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeSidebarTab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-white shadow-2xs"
                      />
                    )}
                    <span className="relative z-10">{sec.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Section Content with Framer Motion AnimatePresence */}
          <div className="flex-1 min-h-0 overflow-y-auto studio-scroll p-4 sm:p-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
              >
                {activeSection === 'panels' && (
                  <Editor2D
                    onFocusPanel={(panelId) => {
                      setIsAutoRotating(false)
                      canvasRef.current?.focusPanel(panelId)
                    }}
                  />
                )}
                {activeSection === 'artwork' && <ImageUploader />}
                {activeSection === 'materials' && <ColorCustomizer />}
                {activeSection === 'export' && (
                  <ExportPanel
                    onExportPNG={handleCapturePNG}
                    onOpenPreview={() => setIs3DModalOpen(true)}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </aside>
      </div>

      {/* Fullscreen 3D Preview Modal */}
      <Render3DModal
        isOpen={is3DModalOpen}
        onClose={() => setIs3DModalOpen(false)}
      />
    </div>
  )
}

export default function App() {
  return (
    <CustomizationProvider>
      <CustomizerContent />
    </CustomizationProvider>
  )
}
