import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/api/client'
import { useAuth } from '@/auth/AuthContext'
import { Field, FormScreen, LinkButton, Notice } from '@/components/form'
import { Button } from '@/components/ui'
import { useSubmitOnce } from '@/components/useSubmitOnce'
import { errorMessage } from '@/i18n'

export default function LoginScreen() {
  const params = useLocalSearchParams<{ email?: string; verified?: string; reset?: string }>()
  const { login } = useAuth()
  const { t } = useTranslation()
  const [email, setEmail] = useState(params.email ?? '')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const once = useSubmitOnce()
  const [failure, setFailure] = useState<{ cause: unknown } | 'required' | null>(null)

  async function submit() {
    if (!email.trim() || !password) return setFailure('required')
    setBusy(true)
    setFailure(null)
    try {
      await login(email.trim(), password)
    } catch (cause) {
      setFailure({ cause })
      setBusy(false)
    }
  }

  const unverified =
    failure !== null &&
    failure !== 'required' &&
    failure.cause instanceof ApiError &&
    failure.cause.code === 'EMAIL_NOT_VERIFIED'

  return (
    <FormScreen title={t('login.title')} subtitle={t('login.subtitle')}>
      {params.verified && !failure ? <Notice tone="success" text={t('verify.done')} /> : null}
      {params.reset && !failure ? <Notice tone="success" text={t('password.done')} /> : null}
      <Field
        label={t('login.email')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        autoComplete="email"
      />
      <Field
        label={t('login.password')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
        onSubmitEditing={() => once(submit)}
      />
      {failure && (
        <Notice tone="danger" text={failure === 'required' ? t('login.required') : errorMessage(failure.cause)} />
      )}
      {unverified && (
        <LinkButton
          title={t('verify.enterCode')}
          onPress={() => router.push({ pathname: '/verify-email', params: { email: email.trim() } })}
        />
      )}
      <Button title={t('login.submit')} onPress={() => once(submit)} busy={busy} />
      <LinkButton
        title={t('password.forgot')}
        onPress={() => router.push({ pathname: '/forgot-password', params: { email: email.trim() } })}
      />
      <LinkButton title={t('register.open')} onPress={() => router.push('/register')} />
    </FormScreen>
  )
}
