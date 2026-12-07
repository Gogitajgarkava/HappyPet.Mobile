import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import type { Pet } from '@/api/types'
import { useAuth } from '@/auth/AuthContext'
import { PagedList, PetRow, primaryPhoto } from '@/components/browse'
import { Button, EmptyState, ErrorState, Intro } from '@/components/ui'

export default function MyPetsScreen() {
  const { status, user, error, retry } = useAuth()
  const { t } = useTranslation()

  // A session is stored but the server could not be reached to confirm it.
  if (status === 'offline') return <ErrorState error={error} onRetry={retry} />

  if (!user) {
    return (
      <EmptyState
        icon="paw-outline"
        text={t('pets.signInPrompt')}
        action={
          <>
            <Button title={t('login.submit')} onPress={() => router.push('/login')} />
            <Button secondary title={t('register.open')} onPress={() => router.push('/register')} />
          </>
        }
      />
    )
  }

  return (
    <View style={{ flex: 1 }}>
      <Intro title={t('intro.myPets.title')} text={t('intro.myPets.text')} />
      <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 8 }}>
        <Button title={t('petForm.add')} onPress={() => router.push('/pets/new')} />
        <Button secondary title={t('reminders.title')} onPress={() => router.push('/reminders')} />
      </View>
      <PagedList<Pet>
      queryKey={['pets', user.id]}
      path={`/api/v1/pet/owner/${user.id}`}
      emptyText={t('pets.empty')}
      renderItem={(item) => (
        <PetRow
          photo={primaryPhoto(item.photos)}
          title={item.name}
          lines={[[t(`species.${item.species}`), item.breed].filter(Boolean).join(' · ')]}
          badge={(item.isLost || item.isDeceased) && (item.isDeceased ? t('pets.deceased') : t('pets.lost'))}
          onPress={() => router.push({ pathname: '/pets/[id]', params: { id: String(item.id) } })}
        />
      )}
      />
    </View>
  )
}
