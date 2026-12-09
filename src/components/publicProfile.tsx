import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ActivityIndicator, Image, Modal, ScrollView, Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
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
  const { width, height } = useWindowDimensions()
  // Square, and never larger than what is left after the sheet's padding, title and button. Below
  // about 140 a scanner struggles, so a very short screen scrolls the sheet instead of shrinking it.
  const qrSize = Math.max(140, Math.min(width - 100, height - 300, 340))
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
          <Button secondary icon="qr-code-outline" title={t('publicProfile.showQr')} onPress={() => setShowQr(true)} />
          <Modal visible={showQr} transparent animationType="fade" onRequestClose={() => setShowQr(false)}>
            <View style={styles.backdrop}>
              <View style={[styles.sheet, { backgroundColor: theme.surface, maxHeight: height - 40 }]}>
                <ScrollView contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
                <Text accessibilityRole="header" style={[styles.qrTitle, { color: theme.fg }]}>
                  {name}
                </Text>
                <View style={[styles.qrFrame, { width: qrSize + 32, height: qrSize + 32 }]}>
                  {qr.isFetching && <ActivityIndicator size="large" color="#0e6a45" />}
                  {qr.data && !qr.isError && !qr.isFetching && (
                    <Image
                      source={{ uri: qr.data }}
                      accessibilityLabel={t('publicProfile.qrLabel', { name })}
                      resizeMode="contain"
                      style={{ width: qrSize, height: qrSize }}
                    />
                  )}
                </View>
                {qr.isError && (
                  <>
                    <Notice tone="danger" text={errorMessage(qr.error)} />
                    <Button secondary title={t('retry')} onPress={() => void qr.refetch()} />
                  </>
                )}
                <Button title={t('publicProfile.hideQr')} onPress={() => setShowQr(false)} />
                </ScrollView>
              </View>
            </View>
          </Modal>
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
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: { alignSelf: 'stretch', maxWidth: 420, borderRadius: 24 },
  sheetContent: { gap: 14, padding: 18 },
  qrTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  // White with a margin, so a scanner always has the blank border it needs.
  qrFrame: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff', borderRadius: 16 },
})
