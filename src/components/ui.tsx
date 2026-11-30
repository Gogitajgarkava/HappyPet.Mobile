import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  type ImageStyle,
  type ViewStyle,
} from 'react-native'
import { errorMessage, toggleLanguage } from '@/i18n'

// Same colours as the web app, including its dark theme.
const light = {
  bg: '#fbf9f6', surface: '#ffffff', line: '#e9e2d7', fg: '#1c1814', muted: '#6b6155',
  brand: '#118553', onBrand: '#ffffff', danger: '#b4232a', warning: '#8a5300', warningBg: '#fdf3e2',
}
const dark: typeof light = {
  bg: '#121010', surface: '#1a1716', line: '#403934', fg: '#f1ece5', muted: '#bdb3a7',
  brand: '#1fa568', onBrand: '#04271b', danger: '#f28b8f', warning: '#e0ab52', warningBg: '#2b2111',
}

export function useTheme() {
  return useColorScheme() === 'dark' ? dark : light
}

export function Button({ title, onPress, busy }: { title: string; onPress: () => void; busy?: boolean }) {
  const theme = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: theme.brand, opacity: pressed || busy ? 0.7 : 1 }]}
    >
      {busy ? (
        <ActivityIndicator color={theme.onBrand} />
      ) : (
        <Text style={[styles.buttonText, { color: theme.onBrand }]}>{title}</Text>
      )}
    </Pressable>
  )
}

export function LanguageButton() {
  const { i18n } = useTranslation()
  const theme = useTheme()
  return (
    <Pressable accessibilityRole="button" onPress={toggleLanguage} hitSlop={12} style={styles.language}>
      <Text style={{ color: theme.brand, fontWeight: '700' }}>{i18n.language === 'ka' ? 'ENG' : 'ქარ'}</Text>
    </Pressable>
  )
}

export function Loading() {
  const theme = useTheme()
  return (
    <View style={[styles.center, { backgroundColor: theme.bg }]}>
      <ActivityIndicator size="large" color={theme.brand} />
    </View>
  )
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useTranslation()
  const theme = useTheme()
  return (
    <View style={[styles.center, { backgroundColor: theme.bg }]}>
      <Text style={[styles.message, { color: theme.danger }]}>{errorMessage(error)}</Text>
      <Button title={t('retry')} onPress={onRetry} />
    </View>
  )
}

/** Shows a paw when there is no photo or it cannot be loaded. */
export function PetPhoto({ url, style }: { url?: string; style: ImageStyle & ViewStyle }) {
  const theme = useTheme()
  const [failed, setFailed] = useState<string>()
  if (url && failed !== url) {
    return <Image source={{ uri: url }} style={style} onError={() => setFailed(url)} />
  }
  return (
    <View style={[style, styles.placeholder, { backgroundColor: theme.line }]}>
      <Text style={styles.paw}>🐾</Text>
    </View>
  )
}

export const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  message: { fontSize: 15, textAlign: 'center' },
  button: { borderRadius: 12, paddingVertical: 14, paddingHorizontal: 24, alignItems: 'center' },
  buttonText: { fontSize: 16, fontWeight: '700' },
  language: { paddingHorizontal: 4 },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  paw: { fontSize: 28 },
  card: { borderWidth: 1, borderRadius: 16, padding: 14 },
})
