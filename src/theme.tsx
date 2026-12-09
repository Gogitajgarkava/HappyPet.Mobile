import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Appearance, Platform, useColorScheme } from 'react-native'
import { storage } from '@/api/storage'

// Same colours as the web app.
const light = {
  bg: '#ebf1f2', surface: '#ffffff', surface2: '#f5f9fa', line: '#cbd4d7', fg: '#050505', muted: '#454644',
  brand: '#0e6a45', onBrand: '#ffffff', brandSubtle: '#eefbf3', onBrandSubtle: '#0e5438',
  danger: '#b4232a', warning: '#8a5300', warningBg: '#fdf3e2', accent: '#a3461f',
  accentBg: '#fdf1e9', onAccent: '#ffffff', lineStrong: '#848d90', surface3: '#e2e9eb',
}
const dark: typeof light = {
  bg: '#14171a', surface: '#1e2226', surface2: '#252a2f', line: '#434a52', fg: '#e4e8eb', muted: '#c1c8ce',
  brand: '#52cc92', onBrand: '#062a1c', brandSubtle: '#1d3a2e', onBrandSubtle: '#9ce5c2',
  danger: '#f28b8f', warning: '#e0ab52', warningBg: '#2b2111', accent: '#ef9268',
  accentBg: '#2a1a12', onAccent: '#2a1207', lineStrong: '#7a838c', surface3: '#2e343a',
}

export const palettes = { light, dark }

/** The web app's corner sizes. */
export const radius = { control: 14, card: 20, soft: 24, pill: 999 }

export type ThemePreference = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'happypet.theme'

interface ThemeValue {
  preference: ThemePreference
  setPreference: (preference: ThemePreference) => void
  isDark: boolean
  colors: typeof light
}

const ThemeContext = createContext<ThemeValue | null>(null)

function readPreference(): ThemePreference {
  const stored = storage.getSync(STORAGE_KEY)
  return stored === 'light' || stored === 'dark' ? stored : 'system'
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  // Read synchronously so the first frame already has the chosen theme.
  const [preference, setPreferenceState] = useState(readPreference)
  const system = useColorScheme()
  const isDark = preference === 'system' ? system === 'dark' : preference === 'dark'

  // Keeps the keyboard and system dialogs in step. Browsers have no such call.
  useEffect(() => {
    if (Platform.OS !== 'web') {
      Appearance.setColorScheme(preference === 'system' ? 'unspecified' : preference)
    }
  }, [preference])

  const value = useMemo<ThemeValue>(
    () => ({
      preference,
      setPreference: (next) => {
        setPreferenceState(next)
        void storage.set(STORAGE_KEY, next)
      },
      isDark,
      colors: isDark ? dark : light,
    }),
    [preference, isDark],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useAppTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useAppTheme must be used inside AppThemeProvider')
  return context
}
