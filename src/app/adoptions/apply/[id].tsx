import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiCreate, apiGet } from '@/api/client'
import type { AdoptionApplication, AdoptionListing } from '@/api/types'
import {
  adoptionApplicationFormValues,
  toAdoptionApplicationRequest,
  validateAdoptionApplication,
  type AdoptionApplicationFormValues,
} from '@/adoption/form'
import { useAuth } from '@/auth/AuthContext'
import { Field, FormScreen, LinkButton, Notice } from '@/components/form'
import { Button, ErrorState, Loading } from '@/components/ui'
import { useSubmitOnce } from '@/components/useSubmitOnce'
import { errorMessage } from '@/i18n'
import { serverFieldErrors } from '@/pets/errors'

const FIELDS = Object.keys(adoptionApplicationFormValues(null)) as (keyof AdoptionApplicationFormValues)[]

export default function ApplyForAdoptionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useTranslation()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const once = useSubmitOnce()
  const [form, setForm] = useState(() => adoptionApplicationFormValues(user))
  const [invalid, setInvalid] = useState<ReturnType<typeof validateAdoptionApplication>>({})
  const listing = useQuery({
    queryKey: ['public', `/api/v1/adoptions/listings/${id}`],
    queryFn: () => apiGet<AdoptionListing>(`/api/v1/adoptions/listings/${id}`),
  })
  const apply = useMutation({
    mutationFn: (values: AdoptionApplicationFormValues) =>
      apiCreate<AdoptionApplication>(
        `/api/v1/adoptions/listings/${id}/applications`,
        toAdoptionApplicationRequest(values),
      ),
    onSuccess: async (application) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['adoptions'] }),
        queryClient.invalidateQueries({ queryKey: ['applications'] }),
        queryClient.invalidateQueries({ queryKey: ['public'] }),
      ])
      router.replace({
        pathname: '/adoptions/application/[id]',
        params: { id: String(application.id), sent: '1' },
      })
    },
  })

  if (listing.isPending) return <Loading />
  if (!listing.data) return <ErrorState error={listing.error} onRetry={() => void listing.refetch()} />

  const set = <K extends keyof AdoptionApplicationFormValues>(
    key: K,
    value: AdoptionApplicationFormValues[K],
  ) => setForm((current) => ({ ...current, [key]: value }))
  const server = serverFieldErrors(apply.error, FIELDS)
  const error = (key: keyof AdoptionApplicationFormValues) =>
    invalid[key] ? t(`validation.${invalid[key]}`) : server[key]

  function submit() {
    const found = validateAdoptionApplication(form)
    setInvalid(found)
    apply.reset()
    if (Object.keys(found).length === 0) once(() => apply.mutateAsync(form))
  }

  if (listing.data.status !== 'Active') {
    return (
      <FormScreen title={t('adoption.applyTitle')} subtitle={listing.data.petName}>
        <Notice tone="muted" text={t('adoption.notAccepting')} />
        <LinkButton title={t('adoption.my')} onPress={() => router.push('/adoptions/my-applications')} />
      </FormScreen>
    )
  }

  return (
    <FormScreen
      title={t('adoption.applyTitle')}
      subtitle={t('adoption.applySubtitle', {
        pet: listing.data.petName,
        shelter: listing.data.shelter.organizationName,
      })}
    >
      <Field
        label={t('adoption.fullName')}
        value={form.fullName}
        onChangeText={(value) => set('fullName', value)}
        autoComplete="name"
        maxLength={100}
        error={error('fullName')}
      />
      <Field
        label={t('adoption.email')}
        value={form.email}
        onChangeText={(value) => set('email', value)}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        autoComplete="email"
        maxLength={100}
        error={error('email')}
      />
      <Field
        label={t('adoption.phone')}
        value={form.phone}
        onChangeText={(value) => set('phone', value)}
        keyboardType="phone-pad"
        autoComplete="tel"
        maxLength={20}
        error={error('phone')}
      />
      <Field
        label={t('adoption.address')}
        value={form.address}
        onChangeText={(value) => set('address', value)}
        maxLength={300}
        multiline
        error={error('address')}
      />
      <Field
        label={t('adoption.message')}
        value={form.message}
        onChangeText={(value) => set('message', value)}
        maxLength={2000}
        multiline
        error={error('message')}
      />
      {Object.keys(invalid).length > 0 && <Notice tone="danger" text={t('register.fix')} />}
      {apply.isError && (
        <Notice tone="danger" text={Object.keys(server).length ? t('register.fix') : errorMessage(apply.error)} />
      )}
      <Button title={t('adoption.submit')} onPress={submit} busy={apply.isPending} />
      <LinkButton title={t('adoption.my')} onPress={() => router.push('/adoptions/my-applications')} />
    </FormScreen>
  )
}
