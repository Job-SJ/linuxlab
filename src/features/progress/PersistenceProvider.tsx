import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { config } from '../../config/app'
import { PersistenceContext } from './context'
import { defaultPreferences, freshProgress, loadStored, preferenceSchema, progressSchema, type Preferences, type Progress } from './storage'

const progressKey = `linuxlab:${config.base}:progress`
const preferencesKey = `linuxlab:${config.base}:preferences`

const readProgress = () => {
  try { return loadStored(window.localStorage, progressKey, progressSchema, freshProgress()) }
  catch { return freshProgress() }
}
const readPreferences = () => {
  try { return loadStored(window.localStorage, preferencesKey, preferenceSchema, defaultPreferences) }
  catch { return defaultPreferences }
}

export function PersistenceProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(readProgress)
  const [preferences, setPreferences] = useState(readPreferences)
  const [storageError, setStorageError] = useState(false)
  useEffect(() => {
    const update = (event: StorageEvent) => {
      if (!event.key || event.key === progressKey) setProgress(readProgress())
      if (!event.key || event.key === preferencesKey) setPreferences(readPreferences())
    }
    window.addEventListener('storage', update)
    return () => window.removeEventListener('storage', update)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme
  }, [preferences.theme])

  const updateProgress = useCallback((update: (current: Progress) => Progress) => {
    const value = update(readProgress())
    try {
      window.localStorage.setItem(progressKey, JSON.stringify(value))
      setProgress(value)
      setStorageError(false)
      return true
    } catch {
      setStorageError(true)
      return false
    }
  }, [])

  const updatePreferences = useCallback((update: (current: Preferences) => Preferences) => {
    const value = update(readPreferences())
    try {
      window.localStorage.setItem(preferencesKey, JSON.stringify(value))
      setPreferences(value)
      setStorageError(false)
      return true
    } catch {
      setStorageError(true)
      return false
    }
  }, [])

  return <PersistenceContext.Provider value={{ progress, preferences, updateProgress, updatePreferences, storageError }}>
    {children}
  </PersistenceContext.Provider>
}
