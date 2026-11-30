import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useTranslation } from 'react-i18next'
import { AuthProvider, useAuth } from '@/auth/AuthContext'
import { ErrorState, LanguageButton, Loading, useTheme } from '@/components/ui'
import '@/i18n'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
})

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Screens />
        <StatusBar style="auto" />
      </AuthProvider>
    </QueryClientProvider>
  )
}

function Screens() {
  const { status, error, retry } = useAuth()
  const { t } = useTranslation()
  const theme = useTheme()

  if (status === 'loading') return <Loading />
  if (status === 'offline') return <ErrorState error={error} onRetry={retry} />

  const signedIn = status === 'signedIn'
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.fg,
        headerTransparent: false,
        contentStyle: { backgroundColor: theme.bg },
        headerRight: () => <LanguageButton />,
      }}
    >
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="index" options={{ title: t('pets.title') }} />
        <Stack.Screen name="pets/[id]" options={{ title: t('pet.title') }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" options={{ title: t('appName') }} />
      </Stack.Protected>
    </Stack>
  )
}
