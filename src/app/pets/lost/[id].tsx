import { useMutation, useQueryClient } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Linking, Platform } from 'react-native'
import { apiCreate } from '@/api/client'
import { Field, FormScreen, Notice } from '@/components/form'
import { Button } from '@/components/ui'
import { errorMessage } from '@/i18n'
import { serverFieldErrors } from '@/pets/errors'
import { addressAt, currentPosition } from '@/pets/location'
import { lostFormValues, toLostRequest, validateLost, type LostFormValues } from '@/pets/lostForm'
import { refreshPet } from '@/pets/queries'
import { useSubmitOnce } from '@/components/useSubmitOnce'

const SERVER_FIELDS = ['lastSeenAt', 'latitude', 'longitude', 'lastSeenAddress', 'contactPhone'] as const

export default function ReportLostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const once = useSubmitOnce()
  const [form, setForm] = useState(() => lostFormValues())
  const [invalid, setInvalid] = useState<ReturnType<typeof validateLost>>({})

  const set = <K extends keyof LostFormValues>(key: K, value: LostFormValues[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const locate = useMutation({
    mutationFn: async () => {
      const result = await currentPosition()
      if ('failure' in result) return result.failure
      set('position', result)
      const address = await addressAt(result)
      // An address the owner typed is never overwritten.
      setForm((current) => ({ ...current, lastSeenAddress: current.lastSeenAddress || address }))
      return null
    },
  })

  const save = useMutation({
    mutationFn: async () => {
      await apiCreate(`/api/v1/pet/${id}/lost`, toLostRequest(form))
      await refreshPet(queryClient, id)
    },
    onSuccess: () => router.dismissTo({ pathname: '/pets/[id]', params: { id } }),
  })

  function submit() {
    const found = validateLost(form)
    setInvalid(found)
    if (Object.keys(found).length > 0) return save.reset()
    once(() => save.mutateAsync())
  }

  const server = serverFieldErrors(save.error, SERVER_FIELDS)
  const error = (key: keyof LostFormValues, fromServer?: string) =>
    invalid[key] ? t(`validation.${invalid[key]}`) : fromServer

  return (
    <FormScreen title={t('lostPet.report')} subtitle={t('lostPet.subtitle')}>
      <Notice tone="muted" text={t('lostPet.public')} />
      <Field
        label={t('lostPet.date')}
        value={form.date}
        onChangeText={(value) => set('date', value)}
        keyboardType="numbers-and-punctuation"
        maxLength={10}
        error={error('date', server.lastSeenAt)}
      />
      <Field
        label={t('lostPet.time')}
        value={form.time}
        onChangeText={(value) => set('time', value)}
        keyboardType="numbers-and-punctuation"
        maxLength={5}
        error={error('time')}
      />
      <Button secondary title={t('lostPet.locate')} busy={locate.isPending} onPress={() => locate.mutate()} />
      {form.position && (
        <Notice
          tone="success"
          text={t('lostPet.position', {
            latitude: form.position.latitude.toFixed(5),
            longitude: form.position.longitude.toFixed(5),
          })}
        />
      )}
      {locate.data && <Notice tone="danger" text={t(`lostPet.failure.${locate.data}`)} />}
      {locate.data === 'denied' && Platform.OS !== 'web' && (
        <Button secondary title={t('openSettings')} onPress={() => void Linking.openSettings()} />
      )}
      {!form.position && (invalid.position || server.latitude || server.longitude) && (
        <Notice tone="danger" text={error('position', server.latitude ?? server.longitude)!} />
      )}
      <Field
        label={t('lostPet.address')}
        value={form.lastSeenAddress}
        onChangeText={(value) => set('lastSeenAddress', value)}
        maxLength={300}
        error={server.lastSeenAddress}
      />
      <Field
        label={t('lostPet.phone')}
        value={form.contactPhone}
        onChangeText={(value) => set('contactPhone', value)}
        keyboardType="phone-pad"
        autoComplete="tel"
        maxLength={20}
        error={error('contactPhone', server.contactPhone)}
      />
      {Object.keys(invalid).length > 0 && <Notice tone="danger" text={t('register.fix')} />}
      {save.isError && <Notice tone="danger" text={errorMessage(save.error)} />}
      <Button title={t('lostPet.submit')} busy={save.isPending} disabled={locate.isPending} onPress={submit} />
    </FormScreen>
  )
}
