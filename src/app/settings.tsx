import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAuth } from '@/auth/AuthContext'
import { Segmented } from '@/components/controls'
import { Button, useTheme } from '@/components/ui'
import { setLanguage } from '@/i18n'
import { useAppTheme } from '@/theme'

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
          <Text style={[styles.name, { color: theme.fg }]}>
            {user.firstName} {user.lastName}
          </Text>
          <Text style={{ color: theme.muted }}>{user.email}</Text>
          <Text style={{ color: theme.muted }}>{t(`role.${user.role}`)}</Text>
          <Button secondary title={t('profile.edit')} onPress={() => router.push('/profile/edit')} />
          <Button secondary title={t('marketplace.my')} onPress={() => router.push('/marketplace/my')} />
          <Button secondary title={t('adoption.my')} onPress={() => router.push('/adoptions/my-applications')} />
          <Button
            secondary
            title={t('password.change')}
            onPress={() =>
              router.push({ pathname: '/forgot-password', params: { email: user.email, change: '1' } })
            }
          />
          <Button
            secondary
            busy={busy}
            title={t('pets.logout')}
            onPress={() => {
              setBusy(true)
              void logout().finally(() => setBusy(false))
            }}
          />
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
  name: { fontSize: 18, fontWeight: '700' },
})
