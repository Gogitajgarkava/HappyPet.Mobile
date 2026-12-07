import type { ErrorBoundaryProps } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, StyleSheet, Text, useColorScheme } from 'react-native'
import '@/i18n'
import { palettes } from '@/theme'

/**
 * Replaces the root layout when rendering fails, so none of the app's providers
 * (theme, auth, queries) exist here. Errors from button presses and requests do
 * not reach it; screens report those themselves.
 */
export function CrashScreen({ error, retry }: ErrorBoundaryProps) {
  const { t } = useTranslation()
  const colors = palettes[useColorScheme() === 'dark' ? 'dark' : 'light']
  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.fg }]}>
        {t('crash.title')}
      </Text>
      <Text style={[styles.text, { color: colors.muted }]}>{t('crash.text')}</Text>
      {__DEV__ ? <Text style={[styles.text, { color: colors.danger }]}>{error.message}</Text> : null}
      <Pressable
        accessibilityRole="button"
        onPress={() => void retry()}
        style={[styles.button, { backgroundColor: colors.brand }]}
      >
        <Text style={[styles.buttonText, { color: colors.onBrand }]}>{t('retry')}</Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 16 },
  title: { fontSize: 24, fontWeight: '800', textAlign: 'center' },
  text: { fontSize: 15, textAlign: 'center' },
  button: { minHeight: 52, justifyContent: 'center', borderRadius: 16, paddingHorizontal: 32 },
  buttonText: { fontSize: 16, fontWeight: '700' },
})
