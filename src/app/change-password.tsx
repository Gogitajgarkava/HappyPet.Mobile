import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiCreate } from '@/api/client'
import { useAuth } from '@/auth/AuthContext'
import { Field, FormScreen, Notice } from '@/components/form'
import { Button } from '@/components/ui'
import { useSubmitOnce } from '@/components/useSubmitOnce'
import { errorMessage } from '@/i18n'

/** Step one of changing a password: prove the current one, then the code is emailed. */
export default function ChangePasswordScreen() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [current, setCurrent] = useState('')
  const [busy, setBusy] = useState(false)
  const once = useSubmitOnce()
  const [error, setError] = useState<string | null>(null)

  async function submit() {
    if (!current) return setError(t('password.currentRequired'))
    setBusy(true)
    setError(null)
    try {
      await apiCreate('/api/v1/auth/change-password/code', { currentPassword: current })
      router.push({ pathname: '/reset-password', params: { email: user?.email ?? '', change: '1', sent: '1' } })
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  return (
    <FormScreen title={t('password.changeTitle')} subtitle={t('password.changeSubtitle')}>
      <Field
        label={t('password.current')}
        value={current}
        onChangeText={setCurrent}
        secureTextEntry
        autoComplete="current-password"
        onSubmitEditing={() => once(submit)}
      />
      <Notice tone="muted" text={t('password.codeHint')} />
      {error && <Notice tone="danger" text={error} />}
      <Button title={t('password.sendCode')} onPress={() => once(submit)} busy={busy} />
    </FormScreen>
  )
}
