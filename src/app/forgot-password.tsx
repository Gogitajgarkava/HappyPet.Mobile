import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiPost } from '@/api/client'
import { Field, FormScreen, LinkButton, Notice } from '@/components/form'
import { Button } from '@/components/ui'
import { useSubmitOnce } from '@/components/useSubmitOnce'
import { errorMessage } from '@/i18n'

export default function ForgotPasswordScreen() {
  const { email: initialEmail, change } = useLocalSearchParams<{ email?: string; change?: string }>()
  const { t } = useTranslation()
  const [email, setEmail] = useState(initialEmail ?? '')
  const [busy, setBusy] = useState(false)
  const once = useSubmitOnce()
  const [notice, setNotice] = useState<{ tone: 'danger' | 'success'; text: string } | null>(null)

  async function submit() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setNotice({ tone: 'danger', text: t('validation.emailInvalid') })
    }
    setBusy(true)
    setNotice(null)
    try {
      await apiPost('/api/v1/auth/forgot-password', { email: email.trim() })
      router.push({
        pathname: '/reset-password',
        params: { email: email.trim(), ...(change ? { change: '1' } : {}), sent: '1' },
      })
    } catch (cause) {
      setNotice({ tone: 'danger', text: errorMessage(cause) })
      setBusy(false)
    }
  }

  return (
    <FormScreen
      title={t(change ? 'password.changeTitle' : 'password.forgotTitle')}
      subtitle={t(change ? 'password.changeSubtitle' : 'password.forgotSubtitle')}
    >
      <Field
        label={t('login.email')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        autoComplete="email"
        editable={!change}
      />
      <Notice tone="muted" text={t('password.codeHint')} />
      {notice && <Notice {...notice} />}
      <Button title={t('password.sendCode')} onPress={() => once(submit)} busy={busy} />
      <LinkButton title={t('login.submit')} onPress={() => router.replace('/login')} />
    </FormScreen>
  )
}
