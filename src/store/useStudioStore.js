import { create } from 'zustand'
import { PANELS_DATA } from '../data/panelsData'

const DEFAULT_COLORS = {
  hexagonColor: '#ffffff',
  pentagonColor: '#1e293b',
  circleColor: '#1e293b',
  seamsColor: '#0f172a'
}

const DEFAULT_TRANSFORM = {
  scale: 1,
  rotate: 0,
  offsetX: 0,
  offsetY: 0
}

function takeSnapshot(state) {
  return {
    selectionMode: state.selectionMode,
    selectedPanels: [...state.selectedPanels],
    uploadedImage: state.uploadedImage ? { ...state.uploadedImage } : null,
    imageFit: state.imageFit,
    artworkTransform: { ...state.artworkTransform },
    colorSettings: { ...state.colorSettings },
    materialFinish: state.materialFinish
  }
}

function pushHistory(state) {
  const nextPast = [...state.past, takeSnapshot(state)].slice(-40)
  return { past: nextPast, future: [] }
}

export const useStudioStore = create((set) => ({
  PANELS_DATA,

  // Core studio state
  selectionMode: 'single',
  selectedPanels: [],
  uploadedImage: null,
  imageFit: 'cover',
  artworkTransform: { ...DEFAULT_TRANSFORM },
  colorSettings: { ...DEFAULT_COLORS },
  materialFinish: 'leather', // 'matte' | 'glossy' | 'leather'

  // UI state
  activeSection: 'panels', // 'panels' | 'artwork' | 'materials' | 'export'
  is3DModalOpen: false,

  // Undo / Redo stacks
  past: [],
  future: [],

  setActiveSection: (section) => set({ activeSection: section }),
  setIs3DModalOpen: (open) => set({ is3DModalOpen: open }),

  undo: () =>
    set((state) => {
      if (state.past.length === 0) return state
      const previous = state.past[state.past.length - 1]
      const newPast = state.past.slice(0, -1)
      return {
        ...previous,
        past: newPast,
        future: [takeSnapshot(state), ...state.future].slice(0, 40)
      }
    }),

  redo: () =>
    set((state) => {
      if (state.future.length === 0) return state
      const next = state.future[0]
      const newFuture = state.future.slice(1)
      return {
        ...next,
        past: [...state.past, takeSnapshot(state)].slice(-40),
        future: newFuture
      }
    }),

  setSelectionMode: (mode) =>
    set((state) => ({
      ...pushHistory(state),
      selectionMode: mode,
      selectedPanels:
        mode === 'single' && state.selectedPanels.length > 0
          ? [state.selectedPanels[0]]
          : state.selectedPanels
    })),

  togglePanel: (panelId) =>
    set((state) => {
      const exists = state.selectedPanels.includes(panelId)
      let nextSelected
      if (state.selectionMode === 'single') {
        nextSelected = exists ? [] : [panelId]
      } else {
        nextSelected = exists
          ? state.selectedPanels.filter((id) => id !== panelId)
          : [...state.selectedPanels, panelId]
      }
      return {
        ...pushHistory(state),
        selectedPanels: nextSelected
      }
    }),

  setSelectedPanels: (panels) =>
    set((state) => ({
      ...pushHistory(state),
      selectedPanels: panels
    })),

  selectAllHexagons: () =>
    set((state) => ({
      ...pushHistory(state),
      selectionMode: 'multiple',
      selectedPanels: PANELS_DATA.filter((p) => p.type === 'hexagon').map((p) => p.id)
    })),

  selectAllPentagons: () =>
    set((state) => ({
      ...pushHistory(state),
      selectionMode: 'multiple',
      selectedPanels: PANELS_DATA.filter((p) => p.type === 'pentagon').map((p) => p.id)
    })),

  selectAllPanels: () =>
    set((state) => ({
      ...pushHistory(state),
      selectionMode: 'multiple',
      selectedPanels: PANELS_DATA.map((p) => p.id)
    })),

  invertSelection: () =>
    set((state) => ({
      ...pushHistory(state),
      selectionMode: 'multiple',
      selectedPanels: PANELS_DATA.filter((p) => !state.selectedPanels.includes(p.id)).map((p) => p.id)
    })),

  clearSelection: () =>
    set((state) => {
      if (state.selectedPanels.length === 0) return state
      return {
        ...pushHistory(state),
        selectedPanels: []
      }
    }),

  setUploadedImage: (img) =>
    set((state) => ({
      ...pushHistory(state),
      uploadedImage: img,
      artworkTransform: img ? { ...DEFAULT_TRANSFORM } : state.artworkTransform
    })),

  updateProcessedImageUrl: (processedUrl) =>
    set((state) => {
      if (!state.uploadedImage) return state
      return {
        uploadedImage: {
          ...state.uploadedImage,
          url: processedUrl
        }
      }
    }),

  setImageFit: (fit) =>
    set((state) => ({
      ...pushHistory(state),
      imageFit: fit
    })),

  setArtworkTransform: (partial) =>
    set((state) => ({
      ...pushHistory(state),
      artworkTransform: {
        ...state.artworkTransform,
        ...partial
      }
    })),

  resetArtworkTransform: () =>
    set((state) => ({
      ...pushHistory(state),
      artworkTransform: { ...DEFAULT_TRANSFORM }
    })),

  updateColor: (key, value) =>
    set((state) => {
      const updated = { ...state.colorSettings, [key]: value }
      if (key === 'pentagonColor') updated.circleColor = value
      if (key === 'circleColor') updated.pentagonColor = value
      return {
        ...pushHistory(state),
        colorSettings: updated
      }
    }),

  applyPalette: ({ hexagonColor, pentagonColor, seamsColor }) =>
    set((state) => ({
      ...pushHistory(state),
      colorSettings: {
        hexagonColor,
        pentagonColor,
        circleColor: pentagonColor,
        seamsColor
      }
    })),

  setMaterialFinish: (finish) =>
    set((state) => ({
      ...pushHistory(state),
      materialFinish: finish
    })),

  restoreAppearance: () =>
    set((state) => ({
      ...pushHistory(state),
      colorSettings: { ...DEFAULT_COLORS },
      materialFinish: 'leather'
    })),

  resetCustomization: () =>
    set((state) => ({
      ...pushHistory(state),
      selectionMode: 'single',
      selectedPanels: [],
      uploadedImage: null,
      imageFit: 'cover',
      artworkTransform: { ...DEFAULT_TRANSFORM },
      colorSettings: { ...DEFAULT_COLORS },
      materialFinish: 'leather',
      is3DModalOpen: false
    }))
}))
