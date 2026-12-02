import { useStudioStore } from '../store/useStudioStore'

export function CustomizationProvider({ children }) {
  return children
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCustomization() {
  return useStudioStore()
}
