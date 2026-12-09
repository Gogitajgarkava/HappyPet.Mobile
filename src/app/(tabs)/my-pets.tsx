import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { apiGet } from '@/api/client'
import type { Pet, Vaccination } from '@/api/types'
import { useAuth } from '@/auth/AuthContext'
import { PagedList } from '@/components/browse'
import { MyHeader, PetTile, SignedOut } from '@/components/myPage'
import { ErrorState } from '@/components/ui'

export default function MyPetsScreen() {
  const { status, user, error, retry } = useAuth()
  const { t } = useTranslation()
  // Same request and cache entry as the reminders screen.
  const due = useQuery({
    queryKey: ['reminders', 'due'],
    queryFn: () => apiGet<Vaccination[]>('/api/v1/pet/vaccinations/due?daysAhead=30'),
    enabled: Boolean(user),
  })

  // A session is stored but the server could not be reached to confirm it.
  if (status === 'offline') return <ErrorState error={error} onRetry={retry} />
  if (!user) return <SignedOut />

  const waiting = due.data ?? []
  const duePets = new Set(waiting.map((item) => item.petId))

  return (
    <PagedList<Pet>
      columns={2}
      header={<MyHeader user={user} due={waiting} />}
      onRefresh={() => void due.refetch()}
      queryKey={['pets', user.id]}
      path={`/api/v1/pet/owner/${user.id}`}
      emptyText={t('pets.empty')}
      renderItem={(item) => <PetTile pet={item} vaccineDue={duePets.has(item.id)} />}
    />
  )
}
