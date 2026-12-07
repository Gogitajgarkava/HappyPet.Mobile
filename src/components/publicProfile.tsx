import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Image, Share, StyleSheet, Text, View } from 'react-native'
import { apiGet, apiGetImage, apiPut } from '@/api/client'
import type { PublicProfile } from '@/api/types'
import { errorMessage } from '@/i18n'
import { Notice } from './form'
import { Button, useTheme } from './ui'

/** The public profile switch and the collar QR code of the owner's pet. */
export function PublicProfileSection({ petId, name }: { petId: string; name: string }) {
  const { t } = useTranslation()
  const theme = useTheme()
  const queryClient = useQueryClient()
  const [showQr, setShowQr] = useState(false)
  const path = `/api/v1/pet/${petId}/public-profile`
  const queryKey = ['pet', petId, 'public-profile']
  const qrKey = ['pet', petId, 'qr']

  const profile = useQuery({ queryKey, queryFn: () => apiGet<PublicProfile>(path) })
  // A refusal such as "profile disabled" will not change by asking again.
  const qr = useQuery({
    queryKey: qrKey,
    queryFn: () => apiGetImage(`/api/v1/pet/${petId}/qr`),
    enabled: showQr,
    retry: false,
  })
  const toggle = useMutation({
    mutationFn: (enabled: boolean) => apiPut<PublicProfile>(path, { enabled }),
    onSuccess: async (result) => {
      queryClient.setQueryData(queryKey, result)
      await queryClient.resetQueries({ queryKey: qrKey })
    },
  })

  const data = profile.data
  const url = data?.isEnabled ? data.publicProfileUrl : null
  const muted = { color: theme.muted }

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.fg }]}>
        {t('publicProfile.title')}
      </Text>
      <Text style={muted}>{t('publicProfile.explanation')}</Text>
      {profile.isPending && <Text style={muted}>{t('loading')}</Text>}
      {profile.isError && (
        <>
          <Notice tone="danger" text={errorMessage(profile.error)} />
          <Button secondary title={t('retry')} onPress={() => void profile.refetch()} />
        </>
      )}
      {data && (
        <>
          <Text style={[styles.state, { color: data.isEnabled ? theme.brand : theme.muted }]}>
            {t(data.isEnabled ? 'publicProfile.on' : 'publicProfile.off')}
          </Text>
          <Button
            secondary={data.isEnabled}
            title={t(data.isEnabled ? 'publicProfile.disable' : 'publicProfile.enable')}
            busy={toggle.isPending}
            onPress={() => toggle.mutate(!data.isEnabled)}
          />
          {toggle.isError && <Notice tone="danger" text={errorMessage(toggle.error)} />}
          <Button
            secondary
            title={t(showQr ? 'publicProfile.hideQr' : 'publicProfile.showQr')}
            onPress={() => setShowQr((value) => !value)}
          />
          {showQr && (
            <>
              {qr.isFetching && <Text style={muted}>{t('loading')}</Text>}
              {qr.isError && (
                <>
                  <Notice tone="danger" text={errorMessage(qr.error)} />
                  <Button secondary title={t('retry')} onPress={() => void qr.refetch()} />
                </>
              )}
              {qr.data && !qr.isError && (
                <Image
                  source={{ uri: qr.data }}
                  accessibilityLabel={t('publicProfile.qrLabel', { name })}
                  style={styles.qr}
                />
              )}
            </>
          )}
          {url && (
            <>
              <Text selectable style={muted}>
                {url}
              </Text>
              <Button
                secondary
                title={t('publicProfile.share')}
                // Dismissing the sheet, or a browser without sharing: the link stays on screen.
                onPress={() => void Share.share({ message: url }).catch(() => undefined)}
              />
            </>
          )}
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: 10, marginTop: 8 },
  title: { fontSize: 18, fontWeight: '700' },
  state: { fontSize: 16, fontWeight: '700' },
  qr: { width: '100%', maxWidth: 280, aspectRatio: 1, alignSelf: 'center', backgroundColor: '#ffffff', borderRadius: 12 },
})
