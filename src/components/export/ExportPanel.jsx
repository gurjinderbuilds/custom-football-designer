import { useState } from 'react'
import { Download, FileCode2, FileJson, Maximize2, Check } from 'lucide-react'
import { useCustomization } from '../../context/CustomizationContext'

function buildPolygonPoints(cx, cy, r, sides) {
  const pts = []
  for (let i = 0; i < sides; i++) {
    const angle = (i * 2 * Math.PI) / sides - Math.PI / 2
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`)
  }
  return pts.join(' ')
}

export default function ExportPanel({ onExportPNG, onOpenPreview }) {
  const {
    PANELS_DATA,
    selectedPanels,
    colorSettings,
    materialFinish,
    imageFit,
    artworkTransform
  } = useCustomization()

  const [recentAction, setRecentAction] = useState(null)

  const markDone = (key) => {
    setRecentAction(key)
    setTimeout(() => setRecentAction(null), 2000)
  }

  const handleDownloadPNG = () => {
    const ok = onExportPNG?.()
    if (ok) markDone('png')
  }

  const handleDownloadPanelMapSVG = () => {
    const polygons = PANELS_DATA.map((p) => {
      const isHex = p.type === 'hexagon'
      const isSelected = selectedPanels.includes(p.id)
      const fill = isSelected
        ? '#C6F36A'
        : isHex
          ? colorSettings.hexagonColor
          : colorSettings.pentagonColor || colorSettings.circleColor
      const pts = buildPolygonPoints(p.flatX, p.flatY, isHex ? 32 : 28, isHex ? 6 : 5)
      const textFill = isSelected || isHex ? '#171717' : '#ffffff'
      return `<polygon points="${pts}" fill="${fill}" stroke="${colorSettings.seamsColor}" stroke-width="1.5" /><text x="${p.flatX}" y="${p.flatY + 4}" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="${textFill}">${p.label}</text>`
    }).join('')

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 480" width="900" height="480"><rect width="900" height="480" fill="#171717"/>${polygons}</svg>`
    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = `match-ball-panel-map-${Date.now()}.svg`
    link.href = url
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    markDone('svg')
  }

  const handleSaveConfigJSON = () => {
    const config = {
      studio: 'Ball Studio',
      exportedAt: new Date().toISOString(),
      selectedPanels,
      colorSettings,
      materialFinish,
      imageFit,
      artworkTransform
    }
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = `match-ball-config-${Date.now()}.json`
    link.href = url
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    markDone('json')
  }

  const actions = [
    {
      id: 'png',
      title: 'High-Resolution PNG',
      desc: 'Export current 3D studio render as a crisp PNG image.',
      icon: Download,
      onClick: handleDownloadPNG
    },
    {
      id: 'svg',
      title: 'Manufacturing Panel Map',
      desc: 'Download the 32-panel unfolded SVG template with current colors.',
      icon: FileCode2,
      onClick: handleDownloadPanelMapSVG
    },
    {
      id: 'json',
      title: 'Save Configuration',
      desc: 'Export selected panels, colors, material, and UV settings as JSON.',
      icon: FileJson,
      onClick: handleSaveConfigJSON
    },
    {
      id: 'preview',
      title: 'Export Customized Preview',
      desc: 'Open fullscreen 360° studio inspection and capture.',
      icon: Maximize2,
      onClick: () => {
        onOpenPreview?.()
        markDone('preview')
      }
    }
  ]

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-xl bg-[#F5F5F2] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
        <span className="text-neutral-600 truncate">Specification</span>
        <span className="font-mono font-semibold text-[#171717] capitalize whitespace-nowrap shrink-0 tabular-nums">
          {materialFinish} · {selectedPanels.length}/32
        </span>
      </div>

      {actions.map((item) => {
        const Icon = item.icon
        const isDone = recentAction === item.id
        return (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className="flex items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white p-3.5 text-left hover:border-[#171717] transition cursor-pointer active:scale-[0.99]"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#171717]">{item.title}</div>
              <div className="text-[11px] text-neutral-500 mt-0.5">{item.desc}</div>
            </div>
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                isDone ? 'bg-[#C6F36A] text-[#171717]' : 'bg-[#F5F5F2] text-[#171717]'
              }`}
            >
              {isDone ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
            </div>
          </button>
        )
      })}
    </div>
  )
}
