import { useState } from 'react'
import { Check, Grid, Map as MapIcon } from 'lucide-react'
import { useCustomization } from '../../context/CustomizationContext'
import { Button } from '../ui/button'

function getHexagonPoints(cx, cy, r) {
  const points = []
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3 - Math.PI / 2
    points.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`)
  }
  return points.join(' ')
}

function getPentagonPoints(cx, cy, r) {
  const points = []
  for (let i = 0; i < 5; i++) {
    const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2
    points.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`)
  }
  return points.join(' ')
}

export default function Editor2D({ onFocusPanel }) {
  const {
    PANELS_DATA,
    selectionMode,
    setSelectionMode,
    selectedPanels,
    togglePanel,
    selectAllHexagons,
    selectAllPentagons,
    selectAllPanels,
    invertSelection,
    clearSelection,
    uploadedImage,
    colorSettings
  } = useCustomization()

  const [viewMode, setViewMode] = useState('map')
  const [hoveredPanel, setHoveredPanel] = useState(null)

  const hexagons = PANELS_DATA.filter((p) => p.type === 'hexagon')
  const pentagons = PANELS_DATA.filter((p) => p.type === 'pentagon')

  const isSingle = selectionMode === 'single'

  return (
    <div className="flex flex-col gap-4">
      {/* Selection Mode & View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-black/10 bg-[#F5F5F2] p-0.5">
          <button
            type="button"
            onClick={() => setSelectionMode('single')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              isSingle
                ? 'bg-white text-[#171717] shadow-2xs'
                : 'text-neutral-500 hover:text-[#171717]'
            }`}
          >
            Single
          </button>
          <button
            type="button"
            onClick={() => setSelectionMode('multiple')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              !isSingle
                ? 'bg-white text-[#171717] shadow-2xs'
                : 'text-neutral-500 hover:text-[#171717]'
            }`}
          >
            Multiple
          </button>
        </div>

        <div className="inline-flex rounded-xl border border-black/10 bg-[#F5F5F2] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'map'
                ? 'bg-white text-[#171717] shadow-2xs'
                : 'text-neutral-500 hover:text-[#171717]'
            }`}
            title="2D Manufacturing Panel Map"
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span>Map</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-white text-[#171717] shadow-2xs'
                : 'text-neutral-500 hover:text-[#171717]'
            }`}
            title="Panel ID Grid"
          >
            <Grid className="h-3.5 w-3.5" />
            <span>Grid</span>
          </button>
        </div>
      </div>

      {/* Bulk Quick-Select Actions */}
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={selectAllPanels}
          className="h-7 px-2.5 rounded-lg text-[11px] border-black/10 bg-white text-[#171717] hover:bg-[#F5F5F2]"
        >
          Select All
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={selectAllHexagons}
          className="h-7 px-2.5 rounded-lg text-[11px] border-black/10 bg-white text-[#171717] hover:bg-[#F5F5F2]"
        >
          Hex (20)
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={selectAllPentagons}
          className="h-7 px-2.5 rounded-lg text-[11px] border-black/10 bg-white text-[#171717] hover:bg-[#F5F5F2]"
        >
          Pent (12)
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={invertSelection}
          className="h-7 px-2.5 rounded-lg text-[11px] border-black/10 bg-white text-[#171717] hover:bg-[#F5F5F2]"
        >
          Invert
        </Button>
        {selectedPanels.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearSelection}
            className="h-7 px-2 rounded-lg text-[11px] text-neutral-500 hover:text-[#171717] ml-auto"
          >
            Clear
          </Button>
        )}
      </div>

      {/* Selection Status Bar */}
      <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F5F5F2] px-3.5 py-2.5 text-xs">
        <span className="truncate text-neutral-600">
          {isSingle ? (
            selectedPanels.length > 0 ? (
              <>
                Selected:{' '}
                <strong className="font-mono text-[#171717]">
                  {PANELS_DATA.find((p) => p.id === selectedPanels[0])?.label} ·{' '}
                  {PANELS_DATA.find((p) => p.id === selectedPanels[0])?.title}
                </strong>
              </>
            ) : (
              'Click any panel on the 3D ball or 2D map'
            )
          ) : (
            <>
              Selected:{' '}
              <strong className="font-mono text-[#171717] tabular-nums">{selectedPanels.length}</strong> / 32 panels
            </>
          )}
        </span>

        {selectedPanels.length === 1 && onFocusPanel && (
          <button
            type="button"
            onClick={() => onFocusPanel(selectedPanels[0])}
            className="text-[11px] font-semibold text-[#171717] bg-[#C6F36A] px-2.5 py-0.5 rounded-md hover:brightness-95 transition shrink-0 cursor-pointer"
          >
            Focus 3D
          </button>
        )}
      </div>

      {/* View Mode 1: 2D Manufacturing Panel Map */}
      {viewMode === 'map' && (
        <div className="relative select-none overflow-hidden rounded-2xl border border-black/10 bg-[#171717] p-2">
          <svg
            viewBox="0 0 900 480"
            className="w-full h-auto aspect-[900/480] block"
            style={{ touchAction: 'manipulation' }}
          >
            <defs>
              {uploadedImage &&
                PANELS_DATA.map((p) => {
                  const size = p.type === 'hexagon' ? 70 : 64
                  return (
                    <pattern
                      key={`pat-${p.id}`}
                      id={`pattern-${p.id}`}
                      patternUnits="userSpaceOnUse"
                      x={p.flatX - size / 2}
                      y={p.flatY - size / 2}
                      width={size}
                      height={size}
                    >
                      <image
                        href={uploadedImage.url}
                        x="0"
                        y="0"
                        width={size}
                        height={size}
                        preserveAspectRatio="xMidYMid slice"
                      />
                    </pattern>
                  )
                })}
            </defs>

            {PANELS_DATA.map((panel) => {
              const isSelected = selectedPanels.includes(panel.id)
              const isHovered = hoveredPanel === panel.id
              const isHex = panel.type === 'hexagon'

              let fillColor = isHex
                ? colorSettings.hexagonColor
                : colorSettings.pentagonColor || colorSettings.circleColor
              if (isSelected) {
                fillColor = uploadedImage ? `url(#pattern-${panel.id})` : '#C6F36A'
              }

              return (
                <g
                  key={panel.id}
                  onClick={() => togglePanel(panel.id)}
                  onMouseEnter={() => setHoveredPanel(panel.id)}
                  onMouseLeave={() => setHoveredPanel(null)}
                  className="cursor-pointer transition-transform duration-150 active:scale-95"
                  style={{
                    transformOrigin: `${panel.flatX}px ${panel.flatY}px`,
                    transform: isHovered ? 'scale(1.08)' : isSelected ? 'scale(1.04)' : 'scale(1)'
                  }}
                >
                  {isHex ? (
                    <polygon
                      points={getHexagonPoints(panel.flatX, panel.flatY, 32)}
                      fill={fillColor}
                      stroke={isSelected ? '#171717' : isHovered ? '#C6F36A' : colorSettings.seamsColor}
                      strokeWidth={isSelected ? 3.2 : isHovered ? 2.4 : 1.2}
                    />
                  ) : (
                    <polygon
                      points={getPentagonPoints(panel.flatX, panel.flatY, 28)}
                      fill={fillColor}
                      stroke={isSelected ? '#171717' : isHovered ? '#C6F36A' : colorSettings.seamsColor}
                      strokeWidth={isSelected ? 3.2 : isHovered ? 2.4 : 1.2}
                    />
                  )}

                  <text
                    x={panel.flatX}
                    y={panel.flatY + (isSelected && uploadedImage ? -6 : 4)}
                    textAnchor="middle"
                    fill={isSelected ? (uploadedImage ? '#ffffff' : '#171717') : isHex ? '#171717' : '#ffffff'}
                    fontSize="11"
                    fontFamily="'JetBrains Mono', monospace"
                    fontWeight="700"
                    style={{
                      textShadow: isSelected && uploadedImage ? '0 1px 3px rgba(0,0,0,0.85)' : 'none',
                      pointerEvents: 'none'
                    }}
                  >
                    {panel.label}
                  </text>

                  {isSelected && (
                    <g transform={`translate(${panel.flatX - 6}, ${panel.flatY + 5})`}>
                      <circle cx="6" cy="6" r="6" fill="#171717" />
                      <path
                        d="M3.5 6 L5 7.5 L8.5 4.5"
                        fill="none"
                        stroke="#C6F36A"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  )}
                </g>
              )
            })}
          </svg>

          {/* Hover readout bar */}
          <div className="mt-2 flex items-center justify-between rounded-xl bg-white/8 px-3 py-1.5 font-mono text-[11px] text-neutral-300">
            <span className="truncate mr-2">
              {hoveredPanel ? (
                <span className="text-white">
                  {PANELS_DATA.find((p) => p.id === hoveredPanel)?.label} ·{' '}
                  {PANELS_DATA.find((p) => p.id === hoveredPanel)?.title}
                  <span className="text-neutral-500"> — </span>
                  <span className="text-[#C6F36A]">
                    {selectedPanels.includes(hoveredPanel) ? 'Deselect' : 'Select'}
                  </span>
                </span>
              ) : (
                <span className="text-neutral-400">2D Manufacturing Panel Map</span>
              )}
            </span>
            <span className="text-[10px] text-neutral-500 shrink-0">32</span>
          </div>
        </div>
      )}

      {/* View Mode 2: Panel ID Grid */}
      {viewMode === 'grid' && (
        <div className="flex flex-col gap-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#171717]">Hexagons (20)</span>
              <span className="text-[11px] text-neutral-500 font-mono">H01–H20</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
              {hexagons.map((p) => {
                const isSelected = selectedPanels.includes(p.id)
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePanel(p.id)}
                    className={`relative flex flex-col items-center justify-center p-2 rounded-xl border text-center transition cursor-pointer min-h-[54px] active:scale-95 ${
                      isSelected
                        ? 'border-[#171717] bg-[#C6F36A]/25 ring-1 ring-[#171717]'
                        : 'border-black/10 bg-white hover:border-black/30'
                    }`}
                  >
                    <div
                      className="h-6 w-6 rounded-md flex items-center justify-center text-[10px] font-mono font-bold mb-1 border border-black/15"
                      style={{
                        backgroundColor: isSelected ? '#C6F36A' : colorSettings.hexagonColor,
                        color: isSelected
                          ? '#171717'
                          : colorSettings.hexagonColor.toLowerCase() === '#ffffff'
                            ? '#171717'
                            : '#ffffff'
                      }}
                    >
                      {p.label}
                    </div>
                    <span className="text-[10px] font-mono font-medium text-neutral-600">{p.label}</span>
                    {isSelected && (
                      <span className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#171717] text-[#C6F36A]">
                        <Check className="h-2 w-2 stroke-[3]" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#171717]">Pentagons (12)</span>
              <span className="text-[11px] text-neutral-500 font-mono">P01–P12</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
              {pentagons.map((p) => {
                const isSelected = selectedPanels.includes(p.id)
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePanel(p.id)}
                    className={`relative flex flex-col items-center justify-center p-2 rounded-xl border text-center transition cursor-pointer min-h-[54px] active:scale-95 ${
                      isSelected
                        ? 'border-[#171717] bg-[#C6F36A]/25 ring-1 ring-[#171717]'
                        : 'border-black/10 bg-white hover:border-black/30'
                    }`}
                  >
                    <div
                      className="h-6 w-6 rounded-md flex items-center justify-center text-[10px] font-mono font-bold mb-1 border border-black/15"
                      style={{
                        backgroundColor: isSelected
                          ? '#C6F36A'
                          : colorSettings.pentagonColor || colorSettings.circleColor,
                        color: isSelected ? '#171717' : '#ffffff'
                      }}
                    >
                      {p.label}
                    </div>
                    <span className="text-[10px] font-mono font-medium text-neutral-600">{p.label}</span>
                    {isSelected && (
                      <span className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#171717] text-[#C6F36A]">
                        <Check className="h-2 w-2 stroke-[3]" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
