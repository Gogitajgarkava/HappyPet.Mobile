import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useTranslation } from 'react-i18next'
import { AuthProvider, useAuth } from '@/auth/AuthContext'
import { Loading, SettingsButton } from '@/components/ui'
import '@/i18n'
import { NotificationBell } from '@/inbox/NotificationBell'
import { NotificationsProvider } from '@/notifications/NotificationsContext'
import { AppThemeProvider, useAppTheme } from '@/theme'

export const unstable_settings = { anchor: '(tabs)' }

// Shown instead of a blank screen if anything below throws while rendering.
export { CrashScreen as ErrorBoundary } from '@/components/crashScreen'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
})

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppThemeProvider>
        <AuthProvider>
          <NotificationsProvider>
            <Navigation />
          </NotificationsProvider>
        </AuthProvider>
      </AppThemeProvider>
    </QueryClientProvider>
  )
}

/** Gives headers, the tab bar and screen transitions the chosen colours. */
function Navigation() {
  const { isDark, colors } = useAppTheme()
  const base = isDark ? DarkTheme : DefaultTheme
  return (
    <ThemeProvider
      value={{
        ...base,
        colors: {
          ...base.colors,
          primary: colors.brand,
          background: colors.bg,
          card: colors.surface,
          text: colors.fg,
          border: colors.line,
          notification: colors.danger,
        },
      }}
    >
      <Screens />
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </ThemeProvider>
  )
}

function Screens() {
  const { status } = useAuth()
  const { t } = useTranslation()
  const { colors } = useAppTheme()

  if (status === 'loading') return <Loading />

  // Browsing is public. Only a signed-in user's own data is protected.
  const signedIn = status === 'signedIn'
  return (
    <Stack
      screenOptions={{
        headerTransparent: false,
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.bg },
        headerTitleStyle: { fontWeight: '800' },
        headerRight: () => (
          <>
            <NotificationBell />
            <SettingsButton />
          </>
        ),
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="adoptions/[id]" options={{ title: t('tabs.adoptions') }} />
      <Stack.Screen name="marketplace/[id]" options={{ title: t('tabs.marketplace') }} />
      <Stack.Screen name="shelters/[id]" options={{ title: t('shelter.title') }} />
      <Stack.Screen name="p/[token]" options={{ title: t('pet.title') }} />
      <Stack.Screen name="scan" options={{ title: t('scan.title') }} />
      <Stack.Screen name="forgot-password" options={{ title: t('password.forgotTitle') }} />
      <Stack.Screen name="reset-password" options={{ title: t('password.resetTitle') }} />
      <Stack.Screen
        name="settings"
        options={{ title: t('settings.title'), presentation: 'modal', headerRight: undefined }}
      />
      <Stack.Protected guard={signedIn} redirectTo="/my-pets">
        <Stack.Screen name="pets/[id]" options={{ title: t('pet.title') }} />
        <Stack.Screen name="pets/new" options={{ title: t('petForm.addTitle') }} />
        <Stack.Screen name="pets/edit/[id]" options={{ title: t('petForm.editTitle') }} />
        <Stack.Screen name="pets/vaccination/[petId]" options={{ title: t('vaccination.title') }} />
        <Stack.Screen name="pets/lost/[id]" options={{ title: t('lostPet.title') }} />
        <Stack.Screen name="notifications" options={{ title: t('inbox.title') }} />
        <Stack.Screen name="reminders" options={{ title: t('reminders.title') }} />
        <Stack.Screen name="marketplace/new" options={{ title: t('marketplace.newTitle') }} />
        <Stack.Screen name="marketplace/edit/[id]" options={{ title: t('marketplace.editTitle') }} />
        <Stack.Screen name="marketplace/my" options={{ title: t('marketplace.myTitle') }} />
        <Stack.Screen name="marketplace/complete/[id]" options={{ title: t('marketplace.completeTitle') }} />
        <Stack.Screen name="adoptions/apply/[id]" options={{ title: t('adoption.applyTitle') }} />
        <Stack.Screen name="adoptions/my-applications" options={{ title: t('adoption.myTitle') }} />
        <Stack.Screen name="adoptions/application/[id]" options={{ title: t('adoption.applicationTitle') }} />
        <Stack.Screen name="change-password" options={{ title: t('password.changeTitle') }} />
        <Stack.Screen name="profile/edit" options={{ title: t('profile.editTitle') }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn} redirectTo="/my-pets">
        <Stack.Screen name="login" options={{ title: t('appName') }} />
        <Stack.Screen name="register" options={{ title: t('appName') }} />
        <Stack.Screen name="verify-email" options={{ title: t('appName') }} />
      </Stack.Protected>
    </Stack>
  )
}
