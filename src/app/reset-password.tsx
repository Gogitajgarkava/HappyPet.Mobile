import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiPost } from '@/api/client'
import { useAuth } from '@/auth/AuthContext'
import { Field, FormScreen, LinkButton, Notice } from '@/components/form'
import { Button } from '@/components/ui'
import { useSubmitOnce } from '@/components/useSubmitOnce'
import { errorMessage } from '@/i18n'

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string; change?: string; sent?: string }>()
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const [email, setEmail] = useState(params.email ?? '')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const once = useSubmitOnce()
  const [notice, setNotice] = useState<{ tone: 'danger' | 'success'; text: string } | null>(null)

  async function submit() {
    if (!email.trim() || !code || !password) {
      return setNotice({ tone: 'danger', text: t('password.required') })
    }
    if (!/^\d{6}$/.test(code)) {
      return setNotice({ tone: 'danger', text: t('password.codeFormat') })
    }
    if (password.length < 6) {
      return setNotice({ tone: 'danger', text: t('validation.passwordMin6') })
    }
    if (password !== confirm) {
      return setNotice({ tone: 'danger', text: t('validation.passwordMismatch') })
    }

    setBusy(true)
    setNotice(null)
    try {
      await apiPost('/api/v1/auth/reset-password', {
        email: email.trim(),
        code,
        newPassword: password,
      })
      // A reset revokes every refresh token. Clearing the local session avoids a half-signed-in state.
      if (user) await logout()
      router.replace({ pathname: '/login', params: { email: email.trim(), reset: '1' } })
    } catch (cause) {
      setNotice({ tone: 'danger', text: errorMessage(cause) })
      setBusy(false)
    }
  }

  return (
    <FormScreen
      title={t(params.change ? 'password.changeTitle' : 'password.resetTitle')}
      subtitle={t('password.resetSubtitle')}
    >
      {params.sent && !notice ? <Notice tone="success" text={t('password.sent')} /> : null}
      <Field
        label={t('login.email')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        autoComplete="email"
        editable={!params.email}
      />
      <Field
        label={t('password.code')}
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        maxLength={6}
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
      />
      <Field
        label={t('password.newPassword')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
      />
      <Field
        label={t('password.confirmPassword')}
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        autoComplete="new-password"
        onSubmitEditing={() => once(submit)}
      />
      {notice && <Notice {...notice} />}
      <Button title={t('password.reset')} onPress={() => once(submit)} busy={busy} />
      <LinkButton
        title={t('password.resend')}
        onPress={() =>
          router.replace({
            // Changing needs the current password again; forgetting only needs the email.
            ...(params.change
              ? { pathname: '/change-password' as const }
              : { pathname: '/forgot-password' as const, params: { email: email.trim() } }),
          })
        }
      />
    </FormScreen>
  )
}
