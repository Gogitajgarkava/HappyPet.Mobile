import { useMutation } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiPut } from '@/api/client'
import type { UpdateUserRequest, User } from '@/api/types'
import { useAuth } from '@/auth/AuthContext'
import { Field, FormScreen, Notice } from '@/components/form'
import { Button, ErrorState } from '@/components/ui'
import { useSubmitOnce } from '@/components/useSubmitOnce'
import { errorMessage } from '@/i18n'
import { serverFieldErrors } from '@/pets/errors'
import {
  profileFormValues,
  toUpdateUserRequest,
  validateProfile,
  type ProfileFormValues,
} from '@/profile/form'

const FIELDS: (keyof ProfileFormValues)[] = ['firstName', 'lastName', 'phoneNumber', 'address']

export default function EditProfileScreen() {
  const { t } = useTranslation()
  const { user, refreshUser } = useAuth()
  const once = useSubmitOnce()
  const [form, setForm] = useState<ProfileFormValues>(() =>
    user ? profileFormValues(user) : { firstName: '', lastName: '', phoneNumber: '', address: '' },
  )
  const [invalid, setInvalid] = useState<ReturnType<typeof validateProfile>>({})
  const save = useMutation({
    mutationFn: (request: UpdateUserRequest) => apiPut<User>(`/api/v1/user/${user!.id}`, request),
    onSuccess: async () => {
      await refreshUser().catch(() => null)
      router.back()
    },
  })

  if (!user) return <ErrorState error={null} onRetry={() => router.replace('/my-pets')} />

  const set = <K extends keyof ProfileFormValues>(key: K, value: ProfileFormValues[K]) =>
    setForm((current) => ({ ...current, [key]: value }))
  const server = serverFieldErrors(save.error, FIELDS)
  const error = (key: keyof ProfileFormValues) =>
    invalid[key] ? t(`validation.${invalid[key]}`) : server[key]

  function submit() {
    const found = validateProfile(form)
    setInvalid(found)
    save.reset()
    if (Object.keys(found).length === 0) once(() => save.mutateAsync(toUpdateUserRequest(form)))
  }

  return (
    <FormScreen title={t('profile.editTitle')} subtitle={t('profile.editSubtitle')}>
      <Notice tone="muted" text={user.email} />
      <Field
        label={t('register.firstName')}
        value={form.firstName}
        onChangeText={(value) => set('firstName', value)}
        autoComplete="given-name"
        maxLength={50}
        error={error('firstName')}
      />
      <Field
        label={t('register.lastName')}
        value={form.lastName}
        onChangeText={(value) => set('lastName', value)}
        autoComplete="family-name"
        maxLength={50}
        error={error('lastName')}
      />
      <Field
        label={t('register.phoneNumber')}
        value={form.phoneNumber}
        onChangeText={(value) => set('phoneNumber', value)}
        keyboardType="phone-pad"
        autoComplete="tel"
        maxLength={20}
        error={error('phoneNumber')}
      />
      <Field
        label={t('register.address')}
        value={form.address}
        onChangeText={(value) => set('address', value)}
        maxLength={200}
        multiline
        error={error('address')}
      />
      {Object.keys(invalid).length > 0 && <Notice tone="danger" text={t('register.fix')} />}
      {save.isError && (
        <Notice tone="danger" text={Object.keys(server).length ? t('register.fix') : errorMessage(save.error)} />
      )}
      <Button title={t('save')} onPress={submit} busy={save.isPending} />
    </FormScreen>
  )
}
