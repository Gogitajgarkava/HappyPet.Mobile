import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { TextInputProps } from 'react-native'
import { apiPost } from '@/api/client'
import {
  emptyRegistration,
  toRequest,
  validateRegistration,
  type Registration,
  type RegistrationErrors,
} from '@/auth/registration'
import { Field, FormScreen, Notice } from '@/components/form'
import { Button } from '@/components/ui'
import { useSubmitOnce } from '@/components/useSubmitOnce'
import { errorMessage } from '@/i18n'

const fields: [keyof Registration, TextInputProps][] = [
  ['personalId', { keyboardType: 'number-pad', maxLength: 11 }],
  ['firstName', { autoComplete: 'given-name' }],
  ['lastName', { autoComplete: 'family-name' }],
  ['birthDate', { keyboardType: 'numbers-and-punctuation', placeholder: '31.01.2000', maxLength: 10 }],
  ['email', { autoComplete: 'email', keyboardType: 'email-address', autoCapitalize: 'none', autoCorrect: false }],
  ['phoneNumber', { autoComplete: 'tel', keyboardType: 'phone-pad', maxLength: 13 }],
  ['password', { autoComplete: 'new-password', secureTextEntry: true }],
  ['confirmPassword', { autoComplete: 'new-password', secureTextEntry: true }],
  ['address', {}],
]

export default function RegisterScreen() {
  const { t } = useTranslation()
  const [form, setForm] = useState(emptyRegistration)
  const [errors, setErrors] = useState<RegistrationErrors>({})
  const [failure, setFailure] = useState<{ cause: unknown } | null>(null)
  const [busy, setBusy] = useState(false)
  const once = useSubmitOnce()

  async function submit() {
    const found = validateRegistration(form)
    setErrors(found)
    setFailure(null)
    if (Object.keys(found).length > 0) return

    setBusy(true)
    try {
      await apiPost('/api/v1/user/add-user', toRequest(form))
      router.replace({ pathname: '/verify-email', params: { email: form.email.trim() } })
    } catch (cause) {
      setFailure({ cause })
      setBusy(false)
    }
  }

  return (
    <FormScreen title={t('register.title')} subtitle={t('register.subtitle')}>
      {fields.map(([key, props]) => (
        <Field
          key={key}
          label={t(`register.${key}`)}
          value={form[key]}
          onChangeText={(value) => setForm((current) => ({ ...current, [key]: value }))}
          error={errors[key] && t(`validation.${errors[key]}`)}
          // Enter on the last field submits; the guard also covers a double press on the button.
          {...(key === 'address' ? { returnKeyType: 'done' as const, onSubmitEditing: () => once(submit) } : {})}
          {...props}
        />
      ))}
      {Object.keys(errors).length > 0 && <Notice tone="danger" text={t('register.fix')} />}
      {failure && <Notice tone="danger" text={errorMessage(failure.cause, t('register.rejected'))} />}
      <Button title={t('register.submit')} onPress={() => once(submit)} busy={busy} />
    </FormScreen>
  )
}
