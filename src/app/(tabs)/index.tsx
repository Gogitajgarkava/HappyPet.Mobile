import { useQuery } from '@tanstack/react-query'
import { router, type Href } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { apiGet } from '@/api/client'
import type { AdoptionListing, LostPet, MarketplaceListing, PagedResult } from '@/api/types'
import { useAuth } from '@/auth/AuthContext'
import { primaryPhoto } from '@/components/browse'
import { Button, PetPhoto, useTheme } from '@/components/ui'
import { petFacts } from '@/pets/facts'
import { radius } from '@/theme'

const usePreview = <T,>(name: string, path: string) =>
  useQuery({
    queryKey: ['public', 'home', name],
    queryFn: () => apiGet<PagedResult<T>>(`${path}?page=1&pageSize=6`),
  })

/** Start page, like the web's: what the app does, the numbers, and the newest animals. */
export default function HomeScreen() {
  const { t } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const { user } = useAuth()
  const adoptions = usePreview<AdoptionListing>('adoptions', '/api/v1/adoptions/listings')
  const listings = usePreview<MarketplaceListing>('marketplace', '/api/v1/marketplace/listings')
  const lost = usePreview<LostPet>('lost', '/api/v1/pet/lost')
  const queries = [adoptions, listings, lost]

  const stats: { key: 'adoptions' | 'marketplace' | 'lost'; href: Href; total?: number }[] = [
    { key: 'adoptions', href: '/adoptions', total: adoptions.data?.totalCount },
    { key: 'marketplace', href: '/marketplace', total: listings.data?.totalCount },
    { key: 'lost', href: '/lost', total: lost.data?.totalCount },
  ]

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingBottom: 24 + insets.bottom }]}
      refreshControl={
        <RefreshControl
          refreshing={queries.some((query) => query.isRefetching)}
          onRefresh={() => queries.forEach((query) => void query.refetch())}
          tintColor={theme.brand}
        />
      }
    >
      <View style={styles.section}>
        <Text accessibilityRole="header" style={[styles.headline, { color: theme.fg }]}>
          {t('home.headline')}
        </Text>
        <Text style={[styles.text, { color: theme.muted }]}>
          {user ? t('home.hello', { name: user.firstName }) : t('home.text')}
        </Text>

        {user ? (
          <Button icon="add" title={t('petForm.add')} onPress={() => router.push('/pets/new')} />
        ) : (
          <>
            <Button title={t('register.open')} onPress={() => router.push('/register')} />
            <Button secondary title={t('login.submit')} onPress={() => router.push('/login')} />
          </>
        )}
        <Button
          secondary
          icon="qr-code-outline"
          title={t('scan.open')}
          accessibilityLabel={`${t('scan.open')}. ${t('scan.hint')}`}
          onPress={() => router.push('/scan')}
        />

        <View style={styles.pair}>
          {stats.map(({ key, href, total }) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={`${t(`tabs.${key}`)} ${total ?? ''}`}
              onPress={() => router.navigate(href)}
              style={({ pressed }) => [
                styles.stat,
                // The longest word gets the widest tile.
                key === 'marketplace' && styles.wideStat,
                { backgroundColor: theme.surface, borderColor: theme.line, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Text style={[styles.number, { color: theme.fg }]}>{total ?? '–'}</Text>
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.statLabel, { color: theme.muted }]}>
                {t(`tabs.${key}`)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Strip
        title={t('home.adoptionsTitle')}
        href="/adoptions"
        items={(adoptions.data?.items ?? []).map((item) => ({
          id: item.id,
          photo: primaryPhoto(item.photos),
          title: item.petName,
          line: petFacts(t, item),
          open: () => router.push({ pathname: '/adoptions/[id]', params: { id: String(item.id) } }),
        }))}
      />
      <Strip
        title={t('home.lostTitle')}
        href="/lost"
        items={(lost.data?.items ?? []).map((item) => ({
          id: item.id,
          photo: primaryPhoto(item.photos),
          title: item.name,
          line: item.lastSeenAddress ?? petFacts(t, item),
          open: () => router.navigate('/lost'),
        }))}
      />
      <Strip
        title={t('home.listingsTitle')}
        href="/marketplace"
        items={(listings.data?.items ?? []).map((item) => ({
          id: item.id,
          photo: primaryPhoto(item.photos),
          title: item.petName,
          line: item.listingType === 'Sale' ? `${item.price ?? '—'} ${item.currency}` : t('listing.free'),
          open: () => router.push({ pathname: '/marketplace/[id]', params: { id: String(item.id) } }),
        }))}
      />
    </ScrollView>
  )
}

/** A row of photo cards to swipe through, with a way to see the rest. */
function Strip({
  title,
  href,
  items,
}: {
  title: string
  href: Href
  items: { id: number; photo?: string; title: string; line: string; open: () => void }[]
}) {
  const { t } = useTranslation()
  const theme = useTheme()
  if (items.length === 0) return null
  return (
    <View style={styles.strip}>
      <View style={styles.stripHead}>
        <Text accessibilityRole="header" style={[styles.stripTitle, { color: theme.fg }]}>
          {title}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${title}: ${t('home.viewAll')}`}
          onPress={() => router.navigate(href)}
          hitSlop={10}
        >
          <Text style={[styles.all, { color: theme.brand }]}>{t('home.viewAll')}</Text>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cards}>
        {items.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            onPress={item.open}
            style={({ pressed }) => [
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.line, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <PetPhoto url={item.photo} style={styles.photo} />
            <Text numberOfLines={1} style={[styles.cardTitle, { color: theme.fg }]}>
              {item.title}
            </Text>
            <Text numberOfLines={1} style={[styles.cardLine, { color: theme.muted }]}>
              {item.line}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  content: { paddingTop: 12, gap: 24 },
  section: { paddingHorizontal: 16, gap: 12 },
  headline: { fontSize: 30, fontWeight: '800', lineHeight: 37 },
  text: { fontSize: 16, lineHeight: 24 },
  pair: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, borderWidth: 1, borderRadius: radius.card, paddingVertical: 12, paddingHorizontal: 8, gap: 4 },
  wideStat: { flex: 1.35 },
  number: { fontSize: 28, fontWeight: '800' },
  statLabel: { fontSize: 11, lineHeight: 18 },
  strip: { gap: 12 },
  stripHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 16 },
  stripTitle: { flexShrink: 1, fontSize: 21, fontWeight: '800' },
  all: { fontSize: 14, fontWeight: '700' },
  cards: { paddingHorizontal: 16, gap: 12 },
  card: { width: 200, borderWidth: 1, borderRadius: radius.soft, padding: 10 },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: 16, marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardLine: { fontSize: 13 },
})
