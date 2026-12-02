import { RotateCcw } from 'lucide-react'
import { useCustomization } from '../../context/CustomizationContext'

const COLOR_SWATCHES = [
  '#ffffff',
  '#f4f4f5',
  '#27272a',
  '#171717',
  '#c6f36a',
  '#eab308',
  '#f97316',
  '#ef4444',
  '#10b981',
  '#0284c7',
  '#2563eb',
  '#7c3aed'
]

const PALETTE_PRESETS = [
  { name: "Classic '70", hexagonColor: '#ffffff', pentagonColor: '#1e293b', seamsColor: '#0f172a' },
  { name: 'Volt Match', hexagonColor: '#ffffff', pentagonColor: '#c6f36a', seamsColor: '#171717' },
  { name: 'Stealth Pro', hexagonColor: '#27272a', pentagonColor: '#171717', seamsColor: '#09090b' }
]

const MATERIAL_FINISHES = [
  { id: 'leather', label: 'Leather', desc: 'Balanced match grain' },
  { id: 'matte', label: 'Matte', desc: 'Soft low-glare finish' },
  { id: 'glossy', label: 'Glossy', desc: 'High-sheen coat' }
]

export default function ColorCustomizer() {
  const {
    colorSettings,
    updateColor,
    applyPalette,
    materialFinish,
    setMaterialFinish,
    restoreAppearance
  } = useCustomization()

  const currentPentagonColor = colorSettings.pentagonColor || colorSettings.circleColor || '#1e293b'

  return (
    <div className="flex flex-col gap-4">
      {/* Preset Color Palettes */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-neutral-500">Preset Palettes</span>
          <button
            type="button"
            onClick={restoreAppearance}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-600 hover:text-[#171717] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Restore Original</span>
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {PALETTE_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => applyPalette(preset)}
              className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-2.5 py-2 text-left hover:border-[#171717] transition cursor-pointer active:scale-[0.98]"
            >
              <span className="flex -space-x-1 shrink-0">
                <span
                  className="h-4 w-4 rounded-full border border-black/15"
                  style={{ backgroundColor: preset.hexagonColor }}
                />
                <span
                  className="h-4 w-4 rounded-full border border-black/15"
                  style={{ backgroundColor: preset.pentagonColor }}
                />
              </span>
              <span className="text-[11px] font-semibold text-[#171717] truncate">
                {preset.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Surface Material Finish (Matte / Glossy / Leather) */}
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-semibold text-neutral-500">Surface Material</span>
        <div className="grid grid-cols-3 gap-2">
          {MATERIAL_FINISHES.map((m) => {
            const isActive = materialFinish === m.id
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMaterialFinish(m.id)}
                className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition cursor-pointer ${
                  isActive
                    ? 'border-[#171717] bg-[#C6F36A]/25 ring-1 ring-[#171717]'
                    : 'border-black/10 bg-white hover:border-black/25'
                }`}
              >
                <span className="text-xs font-semibold text-[#171717]">{m.label}</span>
                <span className="text-[10px] text-neutral-500 mt-0.5 leading-tight">{m.desc}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Hexagon Panels Color */}
      <div className="flex flex-col gap-2.5 rounded-2xl bg-white p-3.5 border border-black/10">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#171717]">Hexagon Panels</span>
            <span className="text-[11px] text-neutral-500 ml-1.5 font-mono">(20)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-neutral-600">
              {colorSettings.hexagonColor}
            </span>
            <label
              className="h-7 w-7 rounded-lg border border-black/15 cursor-pointer block overflow-hidden hover:ring-2 hover:ring-[#171717] transition"
              style={{ backgroundColor: colorSettings.hexagonColor }}
              title="Open color picker"
            >
              <input
                type="color"
                value={colorSettings.hexagonColor}
                onChange={(e) => updateColor('hexagonColor', e.target.value)}
                className="opacity-0 w-full h-full cursor-pointer"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COLOR_SWATCHES.map((hex) => (
            <button
              key={`hex-${hex}`}
              type="button"
              onClick={() => updateColor('hexagonColor', hex)}
              className={`h-7 w-7 rounded-lg border transition-all cursor-pointer active:scale-90 ${
                colorSettings.hexagonColor.toLowerCase() === hex.toLowerCase()
                  ? 'ring-2 ring-[#171717] ring-offset-1 scale-105 border-white'
                  : 'border-black/15 hover:scale-105'
              }`}
              style={{ backgroundColor: hex }}
              title={hex}
              aria-label={`Hexagon color ${hex}`}
            />
          ))}
        </div>
      </div>

      {/* Pentagon Panels Color */}
      <div className="flex flex-col gap-2.5 rounded-2xl bg-white p-3.5 border border-black/10">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#171717]">Pentagon Panels</span>
            <span className="text-[11px] text-neutral-500 ml-1.5 font-mono">(12)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-neutral-600">
              {currentPentagonColor}
            </span>
            <label
              className="h-7 w-7 rounded-lg border border-black/15 cursor-pointer block overflow-hidden hover:ring-2 hover:ring-[#171717] transition"
              style={{ backgroundColor: currentPentagonColor }}
              title="Open color picker"
            >
              <input
                type="color"
                value={currentPentagonColor}
                onChange={(e) => updateColor('pentagonColor', e.target.value)}
                className="opacity-0 w-full h-full cursor-pointer"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COLOR_SWATCHES.map((hex) => (
            <button
              key={`pent-${hex}`}
              type="button"
              onClick={() => updateColor('pentagonColor', hex)}
              className={`h-7 w-7 rounded-lg border transition-all cursor-pointer active:scale-90 ${
                currentPentagonColor.toLowerCase() === hex.toLowerCase()
                  ? 'ring-2 ring-[#171717] ring-offset-1 scale-105 border-white'
                  : 'border-black/15 hover:scale-105'
              }`}
              style={{ backgroundColor: hex }}
              title={hex}
              aria-label={`Pentagon color ${hex}`}
            />
          ))}
        </div>
      </div>

      {/* Seam Stitching Line Color */}
      <div className="flex items-center justify-between rounded-2xl bg-white p-3.5 border border-black/10">
        <div>
          <span className="text-xs font-semibold text-[#171717]">Seam Stitching</span>
          <p className="text-[11px] text-neutral-500">Groove pigment between panels</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-neutral-600">
            {colorSettings.seamsColor}
          </span>
          <label
            className="h-7 w-7 rounded-lg border border-black/15 cursor-pointer block overflow-hidden hover:ring-2 hover:ring-[#171717] transition"
            style={{ backgroundColor: colorSettings.seamsColor }}
            title="Open seam color picker"
          >
            <input
              type="color"
              value={colorSettings.seamsColor}
              onChange={(e) => updateColor('seamsColor', e.target.value)}
              className="opacity-0 w-full h-full cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  )
}
