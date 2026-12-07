import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { useState, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ImageStyle,
  type ViewStyle,
} from 'react-native'
import { errorMessage } from '@/i18n'
import { useAppTheme } from '@/theme'

export type IconName = ComponentProps<typeof Ionicons>['name']

export function useTheme() {
  return useAppTheme().colors
}

export function Button({
  title,
  onPress,
  busy,
  secondary,
}: {
  title: string
  onPress: () => void
  busy?: boolean
  secondary?: boolean
}) {
  const theme = useTheme()
  const color = secondary ? theme.onBrandSubtle : theme.onBrand
  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: secondary ? theme.brandSubtle : theme.brand, opacity: pressed || busy ? 0.7 : 1 },
      ]}
    >
      {busy ? <ActivityIndicator color={color} /> : <Text style={[styles.buttonText, { color }]}>{title}</Text>}
    </Pressable>
  )
}

export function SettingsButton() {
  const { t } = useTranslation()
  const theme = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('settings.title')}
      onPress={() => router.push('/settings')}
      style={styles.iconButton}
    >
      <Ionicons name="settings-outline" size={24} color={theme.fg} />
    </Pressable>
  )
}

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={require('../../assets/icon.png')}
      accessibilityIgnoresInvertColors
      style={{ width: size, height: size, borderRadius: size * 0.25 }}
    />
  )
}

/** Says what a screen is for, in one line, so nobody has to guess. */
export function Intro({ title, text }: { title: string; text: string }) {
  const theme = useTheme()
  return (
    <View style={styles.intro}>
      <Text accessibilityRole="header" style={[styles.introTitle, { color: theme.fg }]}>
        {title}
      </Text>
      <Text style={{ color: theme.muted, lineHeight: 20 }}>{text}</Text>
    </View>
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

export function EmptyState({ icon, text, action }: { icon: IconName; text: string; action?: React.ReactNode }) {
  const theme = useTheme()
  return (
    <View style={styles.center}>
      <Ionicons name={icon} size={48} color={theme.muted} />
      <Text style={[styles.message, { color: theme.muted }]}>{text}</Text>
      {action}
    </View>
  )
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useTranslation()
  const theme = useTheme()
  return (
    <View style={[styles.center, { backgroundColor: theme.bg }]}>
      <Ionicons name="cloud-offline-outline" size={48} color={theme.danger} />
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
    <View style={[style, styles.placeholder, { backgroundColor: theme.surface2 }]}>
      <Ionicons name="paw" size={32} color={theme.muted} />
    </View>
  )
}

export const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  message: { fontSize: 15, textAlign: 'center' },
  button: { minHeight: 52, justifyContent: 'center', borderRadius: 16, paddingHorizontal: 24, alignItems: 'center' },
  intro: { paddingHorizontal: 16, paddingTop: 16, gap: 4 },
  introTitle: { fontSize: 26, fontWeight: '800' },
  buttonText: { fontSize: 16, fontWeight: '700' },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: 1, borderRadius: 20, padding: 14 },
})
