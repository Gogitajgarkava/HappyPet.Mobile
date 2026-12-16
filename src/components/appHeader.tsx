import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { setLanguage } from '@/i18n'
import { NotificationBell } from '@/inbox/NotificationBell'
import { radius } from '@/theme'
import { Logo, SettingsButton, useTheme } from './ui'

const LANGUAGES = [
  { value: 'ka', label: 'ქარ', name: 'ქართული' },
  { value: 'en', label: 'ENG', name: 'English' },
] as const

/** The web's floating header: brand, language switch and settings. */
export function AppHeader() {
  const { i18n } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const current = i18n.language === 'en' ? 'en' : 'ka'

  return (
    <View style={[styles.outer, { paddingTop: insets.top + 8, backgroundColor: theme.bg }]}>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="HappyPet"
          onPress={() => router.navigate('/')}
          style={styles.brand}
        >
          <Logo size={32} />
          <Text style={[styles.name, { color: theme.fg }]}>HappyPet</Text>
        </Pressable>
        <View accessibilityRole="radiogroup" style={[styles.languages, { backgroundColor: theme.surface3 }]}>
          {LANGUAGES.map(({ value, label, name }) => (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityLabel={name}
              accessibilityState={{ selected: value === current, checked: value === current }}
              onPress={() => setLanguage(value)}
              hitSlop={6}
              style={[styles.language, value === current && { backgroundColor: theme.surface }]}
            >
              <Text style={{ color: value === current ? theme.fg : theme.muted, fontSize: 12, fontWeight: '700' }}>
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
        <NotificationBell />
        <SettingsButton />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  outer: { paddingHorizontal: 12, paddingBottom: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 12,
    paddingRight: 4,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: radius.card,
  },
  brand: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { fontSize: 18, fontWeight: '800' },
  languages: { flexDirection: 'row', padding: 3, borderRadius: 12 },
  language: { minWidth: 40, minHeight: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
})
