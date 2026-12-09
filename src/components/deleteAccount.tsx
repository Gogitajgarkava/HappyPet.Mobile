import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiDelete } from '@/api/client'
import { useAuth } from '@/auth/AuthContext'
import { errorMessage } from '@/i18n'
import { Notice } from './form'
import { DeleteButton } from './ui'
import { useSubmitOnce } from './useSubmitOnce'

/** Deletes the signed-in user's account after one explicit confirmation, then signs out. */
export function DeleteAccount() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const once = useSubmitOnce()

  if (!user) return null
  const id = user.id

  async function remove() {
    setBusy(true)
    setError(null)
    try {
      await apiDelete(`/api/v1/user/${id}`)
      // Clears the stored session and every private cache; the account no longer exists.
      await logout()
      router.replace('/')
    } catch (cause) {
      setError(errorMessage(cause))
      setBusy(false)
    }
  }

  return (
    <>
      <DeleteButton
        title={t('settings.deleteAccount')}
        question={t('settings.deleteAccountQuestion')}
        confirmTitle={t('settings.deleteAccountConfirm')}
        busy={busy}
        onConfirm={() => once(remove)}
      />
      {error && <Notice tone="danger" text={error} />}
    </>
  )
}
