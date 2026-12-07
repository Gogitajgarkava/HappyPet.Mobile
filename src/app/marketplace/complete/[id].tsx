import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiCreate, apiGet } from '@/api/client'
import type { CompleteMarketplaceListingResponse, MarketplaceListing } from '@/api/types'
import { Field, FormScreen, Notice } from '@/components/form'
import { Button, ErrorState, Loading } from '@/components/ui'
import { useSubmitOnce } from '@/components/useSubmitOnce'
import { errorMessage } from '@/i18n'
import {
  emptyCompleteListing,
  toCompleteListingRequest,
  validateCompleteListing,
  type CompleteListingFormValues,
} from '@/marketplace/complete'
import { refreshListing } from '@/marketplace/queries'
import { listingStatus } from '@/marketplace/status'
import { serverFieldErrors } from '@/pets/errors'

const FIELDS = Object.keys(emptyCompleteListing()) as (keyof CompleteListingFormValues)[]

export default function CompleteListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const once = useSubmitOnce()
  const [form, setForm] = useState(emptyCompleteListing)
  const [invalid, setInvalid] = useState<ReturnType<typeof validateCompleteListing>>({})
  const listing = useQuery({
    queryKey: ['listing', id],
    queryFn: () => apiGet<MarketplaceListing>(`/api/v1/marketplace/listings/${id}`),
  })
  const complete = useMutation({
    mutationFn: (values: CompleteListingFormValues) =>
      apiCreate<CompleteMarketplaceListingResponse>(
        `/api/v1/marketplace/listings/${id}/complete`,
        toCompleteListingRequest(values),
      ),
    onSuccess: async () => {
      await refreshListing(queryClient, id)
      router.replace({ pathname: '/marketplace/[id]', params: { id, completed: '1' } })
    },
  })

  if (listing.isPending) return <Loading />
  if (!listing.data) return <ErrorState error={listing.error} onRetry={() => void listing.refetch()} />

  const set = <K extends keyof CompleteListingFormValues>(key: K, value: CompleteListingFormValues[K]) =>
    setForm((current) => ({ ...current, [key]: value }))
  const server = serverFieldErrors(complete.error, FIELDS)
  const error = (key: keyof CompleteListingFormValues) =>
    invalid[key] ? t(`validation.${invalid[key]}`) : server[key]

  function submit() {
    const found = validateCompleteListing(form)
    setInvalid(found)
    complete.reset()
    if (Object.keys(found).length === 0) once(() => complete.mutateAsync(form))
  }

  if (listingStatus(listing.data) !== 'Active') {
    return (
      <FormScreen title={t('marketplace.completeTitle')} subtitle={t('marketplace.completeSubtitle')}>
        <Notice tone="danger" text={t('marketplace.notActive')} />
      </FormScreen>
    )
  }

  return (
    <FormScreen title={t('marketplace.completeTitle')} subtitle={t('marketplace.completeSubtitle')}>
      <Notice tone="muted" text={t('marketplace.completeHint')} />
      <Field
        label={t('marketplace.buyerName')}
        value={form.buyerFullName}
        onChangeText={(value) => set('buyerFullName', value)}
        maxLength={100}
        error={error('buyerFullName')}
      />
      <Field
        label={t('marketplace.buyerPersonalId')}
        value={form.buyerPersonalId}
        onChangeText={(value) => set('buyerPersonalId', value)}
        keyboardType="number-pad"
        maxLength={11}
        error={error('buyerPersonalId')}
      />
      <Field
        label={t('marketplace.buyerPhone')}
        value={form.buyerPhone}
        onChangeText={(value) => set('buyerPhone', value)}
        keyboardType="phone-pad"
        maxLength={20}
        error={error('buyerPhone')}
      />
      <Field
        label={t('marketplace.buyerAddress')}
        value={form.buyerAddress}
        onChangeText={(value) => set('buyerAddress', value)}
        maxLength={300}
        multiline
        error={error('buyerAddress')}
      />
      <Field
        label={t('marketplace.notes')}
        value={form.notes}
        onChangeText={(value) => set('notes', value)}
        maxLength={500}
        multiline
        error={error('notes')}
      />
      {Object.keys(invalid).length > 0 && <Notice tone="danger" text={t('register.fix')} />}
      {complete.isError && (
        <Notice tone="danger" text={Object.keys(server).length ? t('register.fix') : errorMessage(complete.error)} />
      )}
      <Button title={t('marketplace.complete')} onPress={submit} busy={complete.isPending} />
    </FormScreen>
  )
}
