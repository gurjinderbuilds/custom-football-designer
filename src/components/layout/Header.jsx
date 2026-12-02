import { RotateCcw, Download, Maximize2, Undo2, Redo2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCustomization } from '../../context/CustomizationContext'
import { Button } from '../ui/button'

export default function Header({ onOpenExport }) {
  const {
    resetCustomization,
    selectedPanels,
    setIs3DModalOpen,
    undo,
    redo,
    past,
    future
  } = useCustomization()

  const canUndo = past.length > 0
  const canRedo = future.length > 0

  return (
    <header className="select-none shrink-0 z-30 border-b border-black/8 bg-white/95 backdrop-blur-md text-[#171717]">
      <div className="flex h-14 items-center justify-between px-3.5 sm:px-6 gap-3">
        {/* Left: Brand & Desktop Panel Counter */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#171717] shrink-0">
            <span className="h-2.5 w-2.5 rounded-full bg-[#C6F36A]" />
          </div>
          <h1 className="text-sm font-bold tracking-tight text-[#171717] truncate">
            Ball Studio
          </h1>
          <span className="hidden md:inline-flex items-center rounded-lg bg-[#F5F5F2] border border-black/8 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#171717] tabular-nums shrink-0">
            {selectedPanels.length}/32
          </span>
        </div>

        {/* Right: Clean, Uniform Action Cluster */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center rounded-xl bg-[#F5F5F2] p-0.5 border border-black/6">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#171717] hover:bg-white disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#171717] hover:bg-white disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetCustomization}
            className="h-8 w-8 p-0 sm:w-auto sm:px-2.5 text-xs gap-1.5 text-neutral-600 hover:text-[#171717] hover:bg-[#F5F5F2] rounded-xl"
            title="Reset customization"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </Button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={onOpenExport}
            className="hidden sm:inline-flex h-8 items-center justify-center gap-1.5 rounded-xl bg-[#C6F36A] px-3 text-xs font-semibold text-[#171717] hover:brightness-95 transition cursor-pointer"
            title="Open Export options"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export</span>
          </motion.button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIs3DModalOpen(true)}
            className="h-8 w-8 p-0 sm:w-auto sm:px-2.5 text-xs gap-1.5 border-black/10 text-[#171717] hover:bg-[#F5F5F2] rounded-xl"
            title="Fullscreen 3D Preview"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Fullscreen</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
