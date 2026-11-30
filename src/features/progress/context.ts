import { createContext, useContext } from 'react'
import type { Preferences, Progress } from './storage'

export interface Persistence {
  progress: Progress
  preferences: Preferences
  theme: 'light' | 'dark'
  updateProgress: (update: (current: Progress) => Progress) => boolean
  updatePreferences: (update: (current: Preferences) => Preferences) => boolean
  storageError: boolean
}

export const PersistenceContext = createContext<Persistence | null>(null)

export function usePersistence() {
  const context = useContext(PersistenceContext)
  if (!context) throw new Error('Missing persistence provider')
  return context
}
