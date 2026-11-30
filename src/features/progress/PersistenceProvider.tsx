import { useCallback, useEffect, useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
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

const colorSchemeQuery = '(prefers-color-scheme: dark)'

function subscribeToColorScheme(listener: () => void) {
  const query = window.matchMedia(colorSchemeQuery)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}

function systemPrefersDark() {
  return window.matchMedia(colorSchemeQuery).matches
}

export function PersistenceProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(readProgress)
  const [preferences, setPreferences] = useState(readPreferences)
  const [storageError, setStorageError] = useState(false)
  const systemDark = useSyncExternalStore(subscribeToColorScheme, systemPrefersDark)
  const theme = preferences.theme === 'system' ? (systemDark ? 'dark' : 'light') : preferences.theme
  useEffect(() => {
    const update = (event: StorageEvent) => {
      if (!event.key || event.key === progressKey) setProgress(readProgress())
      if (!event.key || event.key === preferencesKey) setPreferences(readPreferences())
    }
    window.addEventListener('storage', update)
    return () => window.removeEventListener('storage', update)
  }, [])
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    const background = getComputedStyle(document.documentElement).getPropertyValue('--page').trim()
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background)
  }, [theme])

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

  return <PersistenceContext.Provider value={{ progress, preferences, theme, updateProgress, updatePreferences, storageError }}>
    {children}
  </PersistenceContext.Provider>
}
