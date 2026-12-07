import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiCreate, apiPut } from '@/api/client'
import type { Vaccination } from '@/api/types'
import { ChoiceField } from '@/components/controls'
import { Field, FormScreen, Notice } from '@/components/form'
import { Button, EmptyState, ErrorState, Loading } from '@/components/ui'
import { vaccinationsQuery } from '@/components/vaccinations'
import { errorMessage } from '@/i18n'
import { serverFieldErrors } from '@/pets/errors'
import { refreshPet } from '@/pets/queries'
import {
  toVaccinationRequest,
  validateVaccination,
  vaccinationFormValues,
  type VaccinationFormValues,
} from '@/pets/vaccinationForm'
import { useSubmitOnce } from '@/components/useSubmitOnce'

const FIELDS = Object.keys(vaccinationFormValues()) as (keyof VaccinationFormValues)[]

/** Adds a vaccination, or edits the one named by `vaccinationId`. */
export default function VaccinationScreen() {
  const { petId, vaccinationId } = useLocalSearchParams<{ petId: string; vaccinationId?: string }>()
  const { t } = useTranslation()
  // The API has no call for a single record, so it is taken from the list.
  const list = useQuery({ ...vaccinationsQuery(petId), enabled: !!vaccinationId, refetchOnMount: 'always' })

  if (!vaccinationId) return <VaccinationForm petId={petId} />
  if (!list.isFetchedAfterMount) return <Loading />
  if (!list.data) return <ErrorState error={list.error} onRetry={() => void list.refetch()} />

  const record = list.data.find((item) => String(item.id) === vaccinationId)
  if (!record) return <EmptyState icon="medkit-outline" text={t('vaccination.missing')} />
  return <VaccinationForm petId={petId} record={record} />
}

function VaccinationForm({ petId, record }: { petId: string; record?: Vaccination }) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const once = useSubmitOnce()
  const [form, setForm] = useState(() => vaccinationFormValues(record))
  const [invalid, setInvalid] = useState<ReturnType<typeof validateVaccination>>({})
  const save = useMutation({
    mutationFn: async () => {
      const path = `/api/v1/pet/${petId}/vaccinations`
      const request = toVaccinationRequest(form, record)
      await (record ? apiPut(`${path}/${record.id}`, request) : apiCreate(path, request))
      await refreshPet(queryClient, petId)
    },
    onSuccess: () => router.dismissTo({ pathname: '/pets/[id]', params: { id: petId } }),
  })

  const set = <K extends keyof VaccinationFormValues>(key: K, value: VaccinationFormValues[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  function submit() {
    const found = validateVaccination(form, !!record)
    setInvalid(found)
    if (Object.keys(found).length > 0) return save.reset()
    once(() => save.mutateAsync())
  }

  const server = serverFieldErrors(save.error, FIELDS)
  const error = (key: keyof VaccinationFormValues) => (invalid[key] ? t(`validation.${invalid[key]}`) : server[key])

  const field = (key: 'vaccineName' | 'disease' | 'vaccinatedAt' | 'nextDueAt') => {
    const isDate = key === 'vaccinatedAt' || key === 'nextDueAt'
    return (
      <Field
        label={t(`vaccination.${key}`)}
        value={form[key]}
        onChangeText={(value) => set(key, value)}
        keyboardType={isDate ? 'numbers-and-punctuation' : 'default'}
        placeholder={isDate ? '31.01.2026' : undefined}
        maxLength={isDate ? 10 : 100}
        error={error(key)}
      />
    )
  }

  return (
    <FormScreen
      title={t(record ? 'edit' : 'vaccination.add')}
      subtitle={t(record ? 'vaccination.editSubtitle' : 'vaccination.addSubtitle')}
    >
      {field('vaccineName')}
      {field('disease')}
      {field('vaccinatedAt')}
      <ChoiceField
        label={t('vaccination.immunityYears')}
        value={form.immunityYears}
        onChange={(value) => set('immunityYears', value)}
        options={[
          { value: '', label: t('vaccination.manual') },
          ...(['1', '2', '3'] as const).map((value) => ({
            value,
            label: t('vaccination.years', { count: Number(value) }),
          })),
        ]}
        error={error('immunityYears')}
      />
      {form.immunityYears ? <Notice tone="muted" text={t('vaccination.computed')} /> : field('nextDueAt')}
      {Object.keys(invalid).length > 0 && <Notice tone="danger" text={t('register.fix')} />}
      {save.isError && <Notice tone="danger" text={errorMessage(save.error)} />}
      <Button title={t('save')} onPress={submit} busy={save.isPending} />
    </FormScreen>
  )
}
