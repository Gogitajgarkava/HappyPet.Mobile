import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import type { Pet, User, Vaccination } from '@/api/types'
import { radius } from '@/theme'
import { primaryPhoto } from './browse'
import { Button, PetPhoto, Pill, useTheme, type IconName } from './ui'

/** Who is signed in; opens the profile form. */
function ProfileCard({ user }: { user: User }) {
  const { t } = useTranslation()
  const theme = useTheme()
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${user.firstName} ${user.lastName}. ${t('profile.edit')}`}
      onPress={() => router.push('/profile/edit')}
      style={({ pressed }) => [
        styles.card,
        styles.profile,
        { backgroundColor: theme.surface, borderColor: theme.line, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      {user.profileImageUrl ? (
        <Image source={{ uri: user.profileImageUrl }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.center, { backgroundColor: theme.brand }]}>
          <Text style={[styles.initials, { color: theme.onBrand }]}>{initials}</Text>
        </View>
      )}
      <View style={styles.grow}>
        <Text numberOfLines={1} style={[styles.name, { color: theme.fg }]}>
          {user.firstName} {user.lastName}
        </Text>
        <Text numberOfLines={1} style={{ color: theme.muted }}>
          {user.email}
        </Text>
      </View>
      <Ionicons name="create-outline" size={22} color={theme.muted} />
    </Pressable>
  )
}

function Shortcut({ icon, title, onPress }: { icon: IconName; title: string; onPress: () => void }) {
  const theme = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        styles.shortcut,
        { backgroundColor: theme.surface, borderColor: theme.line, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={[styles.shortcutIcon, { backgroundColor: theme.brandSubtle }]}>
        <Ionicons name={icon} size={22} color={theme.onBrandSubtle} />
      </View>
      <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.shortcutText, { color: theme.fg }]}>
        {title}
      </Text>
    </Pressable>
  )
}

/** Everything above the pets: profile, what needs attention, shortcuts. */
export function MyHeader({ user, due }: { user: User; due: Vaccination[] }) {
  const { t } = useTranslation()
  const theme = useTheme()
  const overdue = due.filter((item) => item.isOverdue).length

  return (
    <View style={styles.header}>
      <ProfileCard user={user} />

      {due.length > 0 && (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/reminders')}
          style={({ pressed }) => [
            styles.card,
            styles.alert,
            { backgroundColor: theme.accentBg, borderColor: theme.accent, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Ionicons name="medkit" size={26} color={theme.accent} />
          <View style={styles.grow}>
            <Text style={[styles.alertTitle, { color: theme.fg }]}>{t('mine.due', { total: due.length })}</Text>
            <Text style={{ color: theme.accent }}>
              {overdue ? t('mine.overdue', { total: overdue }) : t('mine.upcoming')}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={theme.accent} />
        </Pressable>
      )}

      <View style={styles.shortcuts}>
        <Shortcut icon="notifications-outline" title={t('reminders.title')} onPress={() => router.push('/reminders')} />
        <Shortcut icon="pricetag-outline" title={t('mine.listings')} onPress={() => router.push('/marketplace/my')} />
        <Shortcut
          icon="heart-outline"
          title={t('mine.applications')}
          onPress={() => router.push('/adoptions/my-applications')}
        />
      </View>

      <View style={styles.sectionHead}>
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: theme.fg }]}>
          {t('pets.title')}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('petForm.add')}
          onPress={() => router.push('/pets/new')}
          style={({ pressed }) => [styles.add, { backgroundColor: theme.brand, opacity: pressed ? 0.7 : 1 }]}
        >
          <Ionicons name="add" size={18} color={theme.onBrand} />
          <Text style={[styles.addText, { color: theme.onBrand }]}>{t('mine.add')}</Text>
        </Pressable>
      </View>
    </View>
  )
}

/** One of the user's pets in the two-column grid. */
export function PetTile({ pet, vaccineDue }: { pet: Pet; vaccineDue: boolean }) {
  const { t } = useTranslation()
  const theme = useTheme()
  const label = pet.isDeceased
    ? ({ text: t('pets.deceased'), tone: 'neutral' } as const)
    : pet.isLost
      ? ({ text: t('pets.lost'), tone: 'accent' } as const)
      : vaccineDue
        ? ({ text: t('mine.vaccineDue'), tone: 'accent' } as const)
        : null
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/pets/[id]', params: { id: String(pet.id) } })}
      style={({ pressed }) => [
        styles.card,
        styles.tile,
        { backgroundColor: theme.surface, borderColor: theme.line, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View>
        <PetPhoto url={primaryPhoto(pet.photos)} style={styles.tilePhoto} />
        {pet.photos.length > 1 && (
          <View style={styles.count}>
            <Ionicons name="images" size={12} color="#ffffff" />
            <Text style={styles.countText}>{pet.photos.length}</Text>
          </View>
        )}
      </View>
      <Text numberOfLines={1} style={[styles.tileName, { color: theme.fg }]}>
        {pet.name}
      </Text>
      <Text numberOfLines={1} style={[styles.tileLine, { color: theme.muted }]}>
        {[t(`species.${pet.species}`), pet.breed].filter(Boolean).join(', ')}
      </Text>
      {label && (
        <View style={styles.tileLabel}>
          <Pill {...label} />
        </View>
      )}
    </Pressable>
  )
}

/** What the tab offers somebody who has not signed in yet. */
export function SignedOut() {
  const { t } = useTranslation()
  const theme = useTheme()
  const benefits: [IconName, string][] = [
    ['paw-outline', t('mine.benefitProfile')],
    ['medkit-outline', t('mine.benefitVaccines')],
    ['qr-code-outline', t('mine.benefitQr')],
  ]
  return (
    <ScrollView contentContainerStyle={styles.signedOut}>
      <View style={[styles.card, styles.welcome, { backgroundColor: theme.surface, borderColor: theme.line }]}>
        <View style={[styles.welcomeIcon, { backgroundColor: theme.brandSubtle }]}>
          <Ionicons name="paw" size={40} color={theme.onBrandSubtle} />
        </View>
        <Text accessibilityRole="header" style={[styles.welcomeTitle, { color: theme.fg }]}>
          {t('mine.welcome')}
        </Text>
        <Text style={[styles.welcomeText, { color: theme.muted }]}>{t('pets.signInPrompt')}</Text>
        <View style={styles.benefits}>
          {benefits.map(([icon, text]) => (
            <View key={icon} style={styles.benefit}>
              <Ionicons name={icon} size={22} color={theme.brand} />
              <Text style={[styles.benefitText, { color: theme.fg }]}>{text}</Text>
            </View>
          ))}
        </View>
        <View style={styles.welcomeActions}>
          <Button title={t('login.submit')} onPress={() => router.push('/login')} />
          <Button secondary title={t('register.open')} onPress={() => router.push('/register')} />
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 12, gap: 12 },
  card: { borderWidth: 1, borderRadius: radius.card },
  grow: { flex: 1, gap: 2 },
  center: { alignItems: 'center', justifyContent: 'center' },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  initials: { fontSize: 19, fontWeight: '800' },
  name: { fontSize: 19, fontWeight: '800' },
  alert: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  alertTitle: { fontSize: 15, fontWeight: '700' },
  shortcuts: { flexDirection: 'row', gap: 10 },
  shortcut: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 2 },
  shortcutIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  shortcutText: { fontSize: 11, lineHeight: 18, fontWeight: '700', textAlign: 'center' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 6 },
  sectionTitle: { flexShrink: 1, fontSize: 21, fontWeight: '800' },
  add: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 40, paddingHorizontal: 14, borderRadius: radius.pill },
  addText: { fontSize: 14, fontWeight: '700' },
  tile: { padding: 8 },
  tilePhoto: { width: '100%', aspectRatio: 1, borderRadius: 14, marginBottom: 8 },
  count: {
    position: 'absolute',
    right: 8,
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  countText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  tileName: { fontSize: 16, fontWeight: '700', paddingHorizontal: 2 },
  tileLine: { fontSize: 12, lineHeight: 18, paddingHorizontal: 2 },
  tileLabel: { marginTop: 6 },
  signedOut: { flexGrow: 1, justifyContent: 'center', padding: 16 },
  welcome: { alignItems: 'center', padding: 20, gap: 10 },
  welcomeIcon: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  welcomeTitle: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  welcomeText: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
  benefits: { alignSelf: 'stretch', gap: 12, marginVertical: 10 },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  benefitText: { flex: 1, fontSize: 15, lineHeight: 21 },
  welcomeActions: { alignSelf: 'stretch', gap: 10 },
})
