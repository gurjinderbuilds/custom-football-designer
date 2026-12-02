import {
  RotateCw,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  Grid3X3
} from 'lucide-react'

const PRESETS = [
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'Back' },
  { id: 'top', label: 'Top' },
  { id: 'side', label: 'Side' }
]

export default function FootballControls({
  isAutoRotating,
  onToggleAutoRotate,
  onZoomIn,
  onZoomOut,
  onSetPreset,
  onResetCamera,
  isWireframe,
  onToggleWireframe
}) {
  return (
    <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center gap-0.5 sm:gap-1 rounded-2xl bg-white/90 px-1.5 sm:px-2 py-1 sm:py-1.5 shadow-sm backdrop-blur-md border border-black/10 text-[#171717] max-w-[96%]">
      {/* Auto-rotate */}
      <button
        type="button"
        onClick={onToggleAutoRotate}
        className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition shrink-0 cursor-pointer ${
          isAutoRotating
            ? 'bg-[#C6F36A] text-[#171717]'
            : 'text-neutral-600 hover:bg-black/5 hover:text-[#171717]'
        }`}
        title="Toggle 360° Auto-Rotation"
      >
        <RotateCw className={`h-3 w-3 ${isAutoRotating ? 'animate-spin' : ''}`} />
        <span className="hidden xs:inline">{isAutoRotating ? 'Spinning' : 'Spin'}</span>
      </button>

      {/* Camera Presets: Front, Back, Top, Side */}
      {onSetPreset && (
        <>
          <div className="h-4 w-px bg-black/10 mx-0.5 shrink-0 hidden sm:block" />
          <div className="hidden sm:flex items-center gap-0.5 shrink-0">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSetPreset(p.id)}
                className="rounded-xl px-2.5 py-1.5 text-[11px] font-medium text-neutral-600 hover:text-[#171717] hover:bg-black/5 transition cursor-pointer"
                title={`Camera view: ${p.label}`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="h-4 w-px bg-black/10 mx-0.5 shrink-0" />

      {/* Zoom controls */}
      <div className="flex items-center gap-0.5 shrink-0">
        <button
          type="button"
          onClick={onZoomIn}
          className="rounded-xl p-1.5 text-neutral-600 hover:text-[#171717] hover:bg-black/5 transition cursor-pointer active:scale-95"
          title="Zoom In"
          aria-label="Zoom In"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          className="rounded-xl p-1.5 text-neutral-600 hover:text-[#171717] hover:bg-black/5 transition cursor-pointer active:scale-95"
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="h-4 w-px bg-black/10 mx-0.5 shrink-0" />

      {/* Wireframe / Realistic mode toggle */}
      <button
        type="button"
        onClick={onToggleWireframe}
        className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition shrink-0 cursor-pointer ${
          isWireframe
            ? 'bg-[#171717] text-white'
            : 'text-neutral-600 hover:text-[#171717] hover:bg-black/5'
        }`}
        title={isWireframe ? 'Switch to Realistic View' : 'Switch to Wireframe View'}
      >
        <Grid3X3 className="h-3.5 w-3.5" />
        <span className="hidden md:inline">{isWireframe ? 'Wireframe' : 'Realistic'}</span>
      </button>

      {/* Reset camera */}
      <button
        type="button"
        onClick={onResetCamera}
        className="rounded-xl p-1.5 text-neutral-600 hover:text-[#171717] hover:bg-black/5 transition shrink-0 cursor-pointer active:scale-95"
        title="Reset Camera View"
        aria-label="Reset Camera View"
      >
        <RefreshCw className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
