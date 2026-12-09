import Ionicons from '@expo/vector-icons/Ionicons'
import { Tabs } from 'expo-router/js-tabs'
import { useTranslation } from 'react-i18next'
import { StyleSheet, Text, View, type ColorValue } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AppHeader } from '@/components/appHeader'
import { useTheme, type IconName } from '@/components/ui'

/** Outline when idle, filled on a soft pill when selected, so the current tab is obvious. */
function TabIcon({ name, color, focused }: { name: IconName; color: ColorValue; focused: boolean }) {
  const theme = useTheme()
  return (
    <View style={[styles.pill, focused && { backgroundColor: theme.brandSubtle }]}>
      <Ionicons name={name} color={color as string} size={22} />
    </View>
  )
}

// Wider room for longer Georgian words, so no label is cut off on small phones.
// Keep every `grow` at 1 or more: the navigator also uses it vertically, and a
// smaller one shortens the tab until its label disappears.
const TABS = [
  { name: 'index', key: 'home', idle: 'home-outline', selected: 'home', grow: 1.4 },
  { name: 'adoptions', key: 'adoptions', idle: 'heart-outline', selected: 'heart', grow: 1.25 },
  { name: 'marketplace', key: 'marketplace', idle: 'pricetag-outline', selected: 'pricetag', grow: 2 },
  { name: 'lost', key: 'lost', idle: 'search-outline', selected: 'search', grow: 1.8 },
  { name: 'my-pets', key: 'myPets', idle: 'person-outline', selected: 'person', grow: 1 },
] as const

export default function TabsLayout() {
  const { t } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()

  return (
    <Tabs
      screenOptions={{
        header: () => <AppHeader />,
        tabBarActiveTintColor: theme.brand,
        tabBarInactiveTintColor: theme.muted,
        // Labels stay visible on every tab; icons alone are easy to misread.
        tabBarShowLabel: true,
        // Georgian letters hang below the line; a lower bar cuts them off.
        tabBarStyle: { height: 72 + insets.bottom, paddingTop: 6, borderTopColor: theme.line },
      }}
    >
      {TABS.map(({ name, key, idle, selected, grow }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: t(`tabs.${key}`),
            tabBarItemStyle: { flex: grow, paddingHorizontal: 0 },
            tabBarIcon: ({ color, focused }) => (
              <TabIcon name={focused ? selected : idle} color={color} focused={focused} />
            ),
            tabBarLabel: ({ color }) => (
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
                maxFontSizeMultiplier={1.15}
                style={[styles.label, { color: color as string }]}
              >
                {t(`tabs.${key}`)}
              </Text>
            ),
          }}
        />
      ))}
    </Tabs>
  )
}

const styles = StyleSheet.create({
  pill: { width: 48, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 10.5, lineHeight: 18, fontWeight: '700', marginTop: 2 },
})
