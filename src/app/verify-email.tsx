import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiPost } from '@/api/client'
import { Field, FormScreen, LinkButton, Notice } from '@/components/form'
import { Button } from '@/components/ui'
import { errorMessage } from '@/i18n'

const RESEND_SECONDS = 60

export default function VerifyEmailScreen() {
  const params = useLocalSearchParams<{ email?: string }>()
  const { t } = useTranslation()
  const [email, setEmail] = useState(params.email ?? '')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{ tone: 'danger' | 'success'; text: string } | null>(null)
  const [resendAt, setResendAt] = useState(0)
  const [now, setNow] = useState(0)
  const waiting = Math.max(0, Math.ceil((resendAt - now) / 1000))

  useEffect(() => {
    if (!resendAt) return
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [resendAt])

  async function verify() {
    if (!email.trim() || !/^\d{6}$/.test(code)) {
      return setNotice({ tone: 'danger', text: t('verify.required') })
    }
    setBusy(true)
    setNotice(null)
    try {
      await apiPost('/api/v1/auth/verify-email', { email: email.trim(), code })
      router.replace({ pathname: '/login', params: { email: email.trim(), verified: '1' } })
    } catch (cause) {
      setNotice({ tone: 'danger', text: errorMessage(cause, t('verify.rejected')) })
      setBusy(false)
    }
  }

  async function resend() {
    if (!email.trim()) return setNotice({ tone: 'danger', text: t('verify.emailFirst') })
    setNotice(null)
    try {
      await apiPost('/api/v1/auth/resend-verification', { email: email.trim() })
      setNotice({ tone: 'success', text: t('verify.sent') })
      setNow(Date.now())
      setResendAt(Date.now() + RESEND_SECONDS * 1000)
    } catch (cause) {
      setNotice({ tone: 'danger', text: errorMessage(cause) })
    }
  }

  return (
    <FormScreen title={t('verify.title')} subtitle={t('verify.subtitle')}>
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
        label={t('verify.code')}
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        maxLength={6}
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
      />
      <Notice tone="success" text={t('verify.hint')} />
      {notice && <Notice {...notice} />}
      <Button title={t('verify.submit')} onPress={verify} busy={busy} />
      <LinkButton
        title={waiting ? t('verify.cooldown', { seconds: waiting }) : t('verify.resend')}
        onPress={resend}
        disabled={waiting > 0}
      />
    </FormScreen>
  )
}
