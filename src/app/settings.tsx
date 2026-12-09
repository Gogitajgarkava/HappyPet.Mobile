import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAuth } from '@/auth/AuthContext'
import { Segmented } from '@/components/controls'
import { DeleteAccount } from '@/components/deleteAccount'
import { Button, useTheme, type IconName } from '@/components/ui'
import { setLanguage } from '@/i18n'
import { radius, useAppTheme } from '@/theme'

function MenuRow({ icon, title, onPress }: { icon: IconName; title: string; onPress: () => void }) {
  const theme = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { borderTopColor: theme.line, opacity: pressed ? 0.6 : 1 }]}
    >
      <Ionicons name={icon} size={20} color={theme.muted} />
      <Text style={[styles.rowTitle, { color: theme.fg }]}>{title}</Text>
      <Ionicons name="chevron-forward" size={20} color={theme.muted} />
    </Pressable>
  )
}

export default function SettingsScreen() {
  const { t, i18n } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const { preference, setPreference } = useAppTheme()
  const { user, logout } = useAuth()
  const [busy, setBusy] = useState(false)

  const heading = [styles.heading, { color: theme.fg }]

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 24 + insets.bottom }]}>
      <Text style={heading}>{t('settings.theme')}</Text>
      <Segmented
        value={preference}
        onChange={setPreference}
        options={[
          { value: 'system', label: t('settings.system'), icon: 'phone-portrait-outline' },
          { value: 'light', label: t('settings.light'), icon: 'sunny-outline' },
          { value: 'dark', label: t('settings.dark'), icon: 'moon-outline' },
        ]}
      />

      <Text style={heading}>{t('settings.language')}</Text>
      <Segmented
        value={i18n.language === 'en' ? 'en' : 'ka'}
        onChange={setLanguage}
        options={[
          { value: 'ka', label: 'ქართული' },
          { value: 'en', label: 'English' },
        ]}
      />

      <Text style={heading}>{t('settings.account')}</Text>
      {user ? (
        <View style={styles.account}>
          <View style={[styles.group, { backgroundColor: theme.surface, borderColor: theme.line }]}>
            <View style={styles.who}>
              <Text style={[styles.name, { color: theme.fg }]}>
                {user.firstName} {user.lastName}
              </Text>
              <Text style={{ color: theme.muted }}>{user.email}</Text>
              <Text style={{ color: theme.muted }}>{t(`role.${user.role}`)}</Text>
            </View>
            <MenuRow icon="person-outline" title={t('profile.edit')} onPress={() => router.push('/profile/edit')} />
            <MenuRow icon="pricetag-outline" title={t('marketplace.my')} onPress={() => router.push('/marketplace/my')} />
            <MenuRow
              icon="heart-outline"
              title={t('adoption.my')}
              onPress={() => router.push('/adoptions/my-applications')}
            />
            <MenuRow
              icon="key-outline"
              title={t('password.change')}
              onPress={() => router.push('/change-password')}
            />
          </View>
          <Button
            secondary
            icon="log-out-outline"
            busy={busy}
            title={t('pets.logout')}
            onPress={() => {
              setBusy(true)
              void logout().finally(() => setBusy(false))
            }}
          />
          <DeleteAccount />
        </View>
      ) : (
        <View style={styles.account}>
          <Button title={t('login.submit')} onPress={() => router.replace('/login')} />
          <Button secondary title={t('register.open')} onPress={() => router.replace('/register')} />
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  heading: { fontSize: 17, fontWeight: '700', marginTop: 8 },
  account: { gap: 10 },
  group: { borderWidth: 1, borderRadius: radius.card, overflow: 'hidden' },
  who: { padding: 16, gap: 2 },
  name: { fontSize: 18, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, paddingHorizontal: 16, borderTopWidth: 1 },
  rowTitle: { flex: 1, fontSize: 16, fontWeight: '600' },
})
