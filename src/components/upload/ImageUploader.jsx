import { useEffect, useRef, useState } from 'react'
import { Upload, Trash2, RotateCcw } from 'lucide-react'
import { useCustomization } from '../../context/CustomizationContext'
import { Button } from '../ui/button'

const ARTWORK_LIBRARY = [
  {
    id: 'lib-crest',
    name: 'Apex Crest',
    rawUrl: `data:image/svg+xml;utf8,${encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" fill="#171717"/><path d="M128 36L208 72V132C208 178 174 214 128 228C82 214 48 178 48 132V72L128 36Z" fill="none" stroke="#C6F36A" stroke-width="10"/><polygon points="128,76 164,132 128,188 92,132" fill="#ffffff"/></svg>'
    )}`
  },
  {
    id: 'lib-star',
    name: 'Match Star',
    rawUrl: `data:image/svg+xml;utf8,${encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" fill="#ffffff"/><circle cx="128" cy="128" r="92" fill="#171717"/><polygon points="128,54 149,102 200,106 161,140 173,190 128,163 83,190 95,140 56,106 107,102" fill="#C6F36A"/></svg>'
    )}`
  },
  {
    id: 'lib-stripe',
    name: 'Velocity',
    rawUrl: `data:image/svg+xml;utf8,${encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" fill="#F5F5F2"/><path d="M-20 200 L200 -20 L240 20 L20 240 Z" fill="#171717"/><path d="M60 256 L256 60 L256 116 L116 256 Z" fill="#C6F36A"/></svg>'
    )}`
  }
]

export default function ImageUploader() {
  const {
    uploadedImage,
    setUploadedImage,
    updateProcessedImageUrl,
    imageFit,
    setImageFit,
    artworkTransform,
    setArtworkTransform,
    resetArtworkTransform,
    selectedPanels,
    selectionMode,
    PANELS_DATA
  } = useCustomization()

  const fileInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const isSingle = selectionMode === 'single'
  const activePanelTitle = selectedPanels.length > 0
    ? PANELS_DATA.find((p) => p.id === selectedPanels[0])?.title || selectedPanels[0]
    : null

  // Render cropped/positioned/scaled/rotated artwork onto a 512x512 canvas whenever transform changes
  const rawSourceUrl = uploadedImage?.rawUrl || uploadedImage?.url
  useEffect(() => {
    if (!rawSourceUrl) return
    let cancelled = false

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (cancelled) return
      const size = 512
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.clearRect(0, 0, size, size)
      ctx.save()
      ctx.translate(
        size / 2 + (artworkTransform.offsetX / 100) * size,
        size / 2 + (artworkTransform.offsetY / 100) * size
      )
      ctx.rotate((artworkTransform.rotate * Math.PI) / 180)
      ctx.scale(artworkTransform.scale, artworkTransform.scale)

      const imgAspect = img.width / (img.height || 1)
      let drawW
      let drawH
      if (imageFit === 'cover') {
        if (imgAspect > 1) {
          drawW = size * imgAspect
          drawH = size
        } else {
          drawW = size
          drawH = size / imgAspect
        }
      } else {
        if (imgAspect > 1) {
          drawW = size
          drawH = size / imgAspect
        } else {
          drawW = size * imgAspect
          drawH = size
        }
      }

      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH)
      ctx.restore()

      const dataUrl = canvas.toDataURL('image/png')
      updateProcessedImageUrl(dataUrl)
    }
    img.src = rawSourceUrl

    return () => {
      cancelled = true
    }
  }, [rawSourceUrl, imageFit, artworkTransform, updateProcessedImageUrl])

  const handleFileProcess = (file) => {
    setErrorMsg('')
    if (!file) return

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml']
    if (!validTypes.includes(file.type)) {
      setErrorMsg('Please upload a valid image (PNG, JPG, WEBP, or SVG).')
      return
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('Image size exceeds 15MB. Please choose a smaller image.')
      return
    }

    const objectUrl = URL.createObjectURL(file)
    setUploadedImage({
      id: 'custom-' + Date.now(),
      name: file.name,
      rawUrl: objectUrl,
      url: objectUrl,
      file
    })
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0])
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Target status banner */}
      <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F5F5F2] px-3.5 py-2.5">
        <div>
          <p className="text-xs font-semibold text-[#171717]">Apply to Selected Panels</p>
          <p className="text-[11px] text-neutral-500">
            {selectedPanels.length > 0
              ? isSingle
                ? `Active on ${activePanelTitle}`
                : `Active on ${selectedPanels.length} panels`
              : 'Select panels in Select Panels tab or on 3D ball'}
          </p>
        </div>
        <span className="font-mono text-[11px] font-semibold text-[#171717] bg-[#C6F36A] px-2.5 py-0.5 rounded-lg shrink-0 tabular-nums">
          {selectedPanels.length}/32
        </span>
      </div>

      {/* Upload Drop Zone */}
      {!uploadedImage ? (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onClick={() => fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed py-9 px-4 text-center cursor-pointer transition active:scale-[0.99] ${
            isDragging
              ? 'border-[#171717] bg-[#C6F36A]/20'
              : 'border-black/12 bg-[#F5F5F2]/60 hover:border-[#171717]/40'
          }`}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-black/10 text-[#171717] mb-2.5">
            <Upload className="h-4.5 w-4.5" />
          </div>
          <p className="text-xs font-semibold text-[#171717]">
            Drop image here or click to upload
          </p>
          <p className="font-mono text-[10px] text-neutral-500 mt-1">
            PNG · JPG · WEBP · SVG (MAX 15MB)
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5 rounded-2xl border border-black/10 bg-white p-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={uploadedImage.url}
              alt={uploadedImage.name}
              className="h-14 w-14 shrink-0 rounded-xl object-contain bg-[#171717] border border-black/10 p-1"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#171717] truncate">
                {uploadedImage.name}
              </p>
              <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                {selectedPanels.length > 0
                  ? isSingle
                    ? `Mapped to ${activePanelTitle}`
                    : `Mapped to ${selectedPanels.length} panels`
                  : 'Select a panel to preview'}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="h-7 px-2.5 rounded-lg text-[11px] border-black/10"
              >
                Replace
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setUploadedImage(null)}
                className="h-7 w-7 rounded-lg text-neutral-500 hover:text-red-600 hover:bg-red-50"
                title="Remove artwork"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Fit Mode + Crop / Position / Scale / Rotation Controls */}
          <div className="flex flex-col gap-3 pt-3 border-t border-black/8">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-neutral-600">Crop & Fit</span>
              <div className="flex items-center gap-1.5">
                <div className="inline-flex rounded-lg border border-black/10 bg-[#F5F5F2] p-0.5">
                  <button
                    type="button"
                    onClick={() => setImageFit('cover')}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      imageFit === 'cover' ? 'bg-white text-[#171717] shadow-2xs' : 'text-neutral-500'
                    }`}
                  >
                    Cover
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageFit('contain')}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      imageFit === 'contain' ? 'bg-white text-[#171717] shadow-2xs' : 'text-neutral-500'
                    }`}
                  >
                    Contain
                  </button>
                </div>
                <button
                  type="button"
                  onClick={resetArtworkTransform}
                  className="p-1.5 rounded-lg text-neutral-500 hover:text-[#171717] hover:bg-[#F5F5F2] cursor-pointer"
                  title="Reset position, scale & rotation"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 text-[11px]">
              <label className="flex flex-col gap-1">
                <span className="flex justify-between text-neutral-600 font-medium">
                  <span>Scale</span>
                  <span className="font-mono text-[#171717]">{artworkTransform.scale.toFixed(2)}x</span>
                </span>
                <input
                  type="range"
                  min="0.4"
                  max="2.2"
                  step="0.05"
                  value={artworkTransform.scale}
                  onChange={(e) => setArtworkTransform({ scale: parseFloat(e.target.value) })}
                  className="accent-[#171717] cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="flex justify-between text-neutral-600 font-medium">
                  <span>Rotation</span>
                  <span className="font-mono text-[#171717]">{artworkTransform.rotate}°</span>
                </span>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  step="5"
                  value={artworkTransform.rotate}
                  onChange={(e) => setArtworkTransform({ rotate: parseInt(e.target.value, 10) })}
                  className="accent-[#171717] cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="flex justify-between text-neutral-600 font-medium">
                  <span>Position X</span>
                  <span className="font-mono text-[#171717]">{artworkTransform.offsetX}%</span>
                </span>
                <input
                  type="range"
                  min="-40"
                  max="40"
                  step="2"
                  value={artworkTransform.offsetX}
                  onChange={(e) => setArtworkTransform({ offsetX: parseInt(e.target.value, 10) })}
                  className="accent-[#171717] cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="flex justify-between text-neutral-600 font-medium">
                  <span>Position Y</span>
                  <span className="font-mono text-[#171717]">{artworkTransform.offsetY}%</span>
                </span>
                <input
                  type="range"
                  min="-40"
                  max="40"
                  step="2"
                  value={artworkTransform.offsetY}
                  onChange={(e) => setArtworkTransform({ offsetY: parseInt(e.target.value, 10) })}
                  className="accent-[#171717] cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFileProcess(e.target.files[0])
          }
        }}
      />

      {errorMsg && (
        <div className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700 border border-red-200">
          {errorMsg}
        </div>
      )}

      {/* Artwork Library */}
      <div className="flex flex-col gap-2 pt-2 border-t border-black/8">
        <span className="text-[11px] font-semibold text-neutral-500">Artwork Library</span>
        <div className="grid grid-cols-3 gap-2">
          {ARTWORK_LIBRARY.map((item) => {
            const isActive = uploadedImage?.id === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setUploadedImage({
                    id: item.id,
                    name: item.name,
                    rawUrl: item.rawUrl,
                    url: item.rawUrl
                  })
                }
                className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition cursor-pointer active:scale-95 ${
                  isActive
                    ? 'border-[#171717] bg-[#C6F36A]/25'
                    : 'border-black/10 bg-white hover:border-black/25'
                }`}
              >
                <img
                  src={item.rawUrl}
                  alt={item.name}
                  className="h-10 w-10 rounded-lg object-cover border border-black/10"
                />
                <span className="text-[10px] font-semibold text-[#171717] truncate w-full text-center">
                  {item.name}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
