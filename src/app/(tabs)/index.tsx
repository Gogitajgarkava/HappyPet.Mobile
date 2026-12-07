import Ionicons from '@expo/vector-icons/Ionicons'
import { router, type Href } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAuth } from '@/auth/AuthContext'
import { Button, Logo, useTheme, type IconName } from '@/components/ui'

const SECTIONS: { key: 'adoptions' | 'marketplace' | 'lost' | 'myPets'; href: Href; icon: IconName }[] = [
  { key: 'adoptions', href: '/adoptions', icon: 'heart' },
  { key: 'marketplace', href: '/marketplace', icon: 'pricetag' },
  { key: 'lost', href: '/lost', icon: 'search' },
  { key: 'myPets', href: '/my-pets', icon: 'person' },
]

/** Start page: says what the app does and opens each part. */
export default function HomeScreen() {
  const { t } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const { user } = useAuth()

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 24 + insets.bottom }]}>
      <Logo size={64} />
      <Text accessibilityRole="header" style={[styles.headline, { color: theme.fg }]}>
        {t('home.headline')}
      </Text>
      <Text style={[styles.text, { color: theme.muted }]}>
        {user ? t('home.hello', { name: user.firstName }) : t('home.text')}
      </Text>

      {!user && (
        <View style={styles.actions}>
          <Button title={t('register.open')} onPress={() => router.push('/register')} />
          <Button secondary title={t('login.submit')} onPress={() => router.push('/login')} />
        </View>
      )}

      <Button
        secondary={!user}
        title={t('scan.open')}
        accessibilityLabel={`${t('scan.open')}. ${t('scan.hint')}`}
        onPress={() => router.push('/scan')}
      />

      <Text accessibilityRole="header" style={[styles.section, { color: theme.fg }]}>
        {t('home.sectionsTitle')}
      </Text>
      {SECTIONS.map(({ key, href, icon }) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityLabel={`${t(`tabs.${key}`)}. ${t(`home.sections.${key}`)}`}
          onPress={() => router.navigate(href)}
          style={({ pressed }) => [
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.line, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <View style={[styles.iconBox, { backgroundColor: theme.brandSubtle }]}>
            <Ionicons name={icon} size={26} color={theme.onBrandSubtle} />
          </View>
          <View style={styles.cardText}>
            <Text style={[styles.cardTitle, { color: theme.fg }]}>{t(`intro.${key}.title`)}</Text>
            <Text style={{ color: theme.muted }}>{t(`home.sections.${key}`)}</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={theme.muted} />
        </Pressable>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  headline: { fontSize: 30, fontWeight: '800', lineHeight: 36, marginTop: 8 },
  text: { fontSize: 16, lineHeight: 24 },
  actions: { gap: 10, marginTop: 4 },
  section: { fontSize: 20, fontWeight: '800', marginTop: 16 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderRadius: 24, padding: 16 },
  iconBox: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cardText: { flex: 1, gap: 2 },
  cardTitle: { fontSize: 18, fontWeight: '700' },
})
