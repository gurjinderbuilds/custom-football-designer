import { useRef, useState } from 'react'
import { Download, Check, X } from 'lucide-react'
import FootballCanvas from '../editor3d/FootballCanvas'
import FootballControls from '../editor3d/FootballControls'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose
} from '../ui/dialog'
import { Button } from '../ui/button'

export default function Render3DModal({ isOpen, onClose }) {
  const canvasRef = useRef(null)
  const [isAutoRotating, setIsAutoRotating] = useState(true)
  const [isWireframe, setIsWireframe] = useState(false)
  const [downloadSuccess, setDownloadSuccess] = useState(false)

  const handleDownloadSnapshot = () => {
    if (!canvasRef.current) return
    const dataUrl = canvasRef.current.captureScreenshot()
    if (!dataUrl) return

    const link = document.createElement('a')
    link.download = `match-ball-${Date.now()}.png`
    link.href = dataUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    setDownloadSuccess(true)
    setTimeout(() => setDownloadSuccess(false), 2500)
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        hideClose={true}
        className="select-none max-w-6xl w-[96vw] h-[92dvh] p-0 gap-0 border-black/15 bg-[#EAEAE5] overflow-hidden flex flex-col rounded-2xl"
      >
        <DialogHeader className="px-4 sm:px-6 py-3 border-b border-black/8 bg-white flex flex-row items-center justify-between space-y-0 shrink-0">
          <div className="min-w-0 pr-2">
            <div className="flex items-center gap-2">
              <DialogTitle className="text-xs sm:text-sm font-bold text-[#171717] truncate">
                Match Ball Studio — Fullscreen
              </DialogTitle>
              <span className="hidden xs:inline-flex rounded-lg bg-[#F5F5F2] border border-black/8 px-2 py-0.5 font-mono text-[10px] text-[#171717]">
                32 meshes
              </span>
            </div>
            <DialogDescription className="text-xs text-neutral-500 mt-0.5 hidden sm:block truncate">
              360° interactive preview with live material and texture sync.
            </DialogDescription>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={handleDownloadSnapshot}
              className="h-8 px-3.5 text-xs gap-1.5 rounded-xl bg-[#C6F36A] text-[#171717] hover:brightness-95 cursor-pointer active:scale-95 font-semibold"
            >
              {downloadSuccess ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span className="text-[11px]">Saved</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span className="text-[11px]">Save PNG</span>
                </>
              )}
            </Button>

            <DialogClose asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-xl text-neutral-500 hover:text-[#171717] hover:bg-[#F5F5F2] transition-colors cursor-pointer active:scale-95"
                title="Close Fullscreen View"
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </Button>
            </DialogClose>
          </div>
        </DialogHeader>

        <div className="relative flex-1 w-full bg-[#EAEAE5] overflow-hidden">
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
        </div>
      </DialogContent>
    </Dialog>
  )
}
