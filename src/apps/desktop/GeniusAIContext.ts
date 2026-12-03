import { createContext, useContext } from 'react'

export type GeniusAIState = Readonly<{
  isOpen: boolean
  open: (trigger: HTMLElement) => void
}>

export const GeniusAIContext = createContext<GeniusAIState | null>(null)

export function useGeniusAI() {
  const context = useContext(GeniusAIContext)
  if (!context) throw new Error('Genius AI requires GeniusAIProvider')
  return context
}
