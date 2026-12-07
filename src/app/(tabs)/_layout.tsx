import Ionicons from '@expo/vector-icons/Ionicons'
import { Tabs } from 'expo-router/js-tabs'
import { useTranslation } from 'react-i18next'
import { Text, View, type ColorValue } from 'react-native'
import { Logo, SettingsButton, useTheme, type IconName } from '@/components/ui'

/** Outline when idle, filled when selected, so the current tab is obvious. */
const icon = (idle: IconName, selected: IconName) =>
  function TabIcon({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) {
    return <Ionicons name={focused ? selected : idle} color={color as string} size={size} />
  }

function BrandTitle() {
  const theme = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Logo size={32} />
      <Text style={{ color: theme.fg, fontSize: 18, fontWeight: '800' }}>HappyPet</Text>
    </View>
  )
}

export default function TabsLayout() {
  const { t } = useTranslation()
  const theme = useTheme()

  return (
    <Tabs
      screenOptions={{
        headerTitle: () => <BrandTitle />,
        headerTitleAlign: 'left',
        headerRight: () => (
          <View style={{ marginRight: 8 }}>
            <SettingsButton />
          </View>
        ),
        tabBarActiveTintColor: theme.brand,
        tabBarInactiveTintColor: theme.muted,
        // Labels stay visible on every tab; icons alone are easy to misread.
        tabBarShowLabel: true,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarStyle: { minHeight: 64, paddingTop: 6 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.home'), tabBarIcon: icon('home-outline', 'home') }} />
      <Tabs.Screen name="adoptions" options={{ title: t('tabs.adoptions'), tabBarIcon: icon('heart-outline', 'heart') }} />
      <Tabs.Screen name="marketplace" options={{ title: t('tabs.marketplace'), tabBarIcon: icon('pricetag-outline', 'pricetag') }} />
      <Tabs.Screen name="lost" options={{ title: t('tabs.lost'), tabBarIcon: icon('search-outline', 'search') }} />
      <Tabs.Screen name="my-pets" options={{ title: t('tabs.myPets'), tabBarIcon: icon('person-outline', 'person') }} />
    </Tabs>
  )
}
