import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Linking, Platform, StyleSheet, Text, View } from 'react-native'
import { ApiError, apiDelete, apiPutNoBody, apiUpload } from '@/api/client'
import type { MarketplaceListingPhoto } from '@/api/types'
import { errorMessage } from '@/i18n'
import { MAX_PHOTOS, pickPhoto } from '@/media/photo'
import { refreshListing } from '@/marketplace/queries'
import { Notice } from './form'
import { Button, DeleteButton, PetPhoto, useTheme } from './ui'

type Source = 'camera' | 'library'

/** Photos belong to a listing and can only be added after it was created. */
export function MarketplacePhotos({
  listingId,
  photos,
}: {
  listingId: string
  photos: MarketplaceListingPhoto[]
}) {
  const { t } = useTranslation()
  const theme = useTheme()
  const queryClient = useQueryClient()
  const [denied, setDenied] = useState(false)

  const refresh = () => refreshListing(queryClient, listingId)
  const upload = useMutation({
    mutationFn: async (source: Source) => {
      const form = await pickPhoto(source, () => setDenied(true))
      if (!form) return false
      await apiUpload<MarketplaceListingPhoto>(`/api/v1/marketplace/listings/${listingId}/photos`, form)
      return true
    },
    onSuccess: (uploaded) => (uploaded ? refresh() : undefined),
  })
  const makePrimary = useMutation({
    mutationFn: (photoId: number) =>
      apiPutNoBody(`/api/v1/marketplace/listings/${listingId}/photos/${photoId}/primary`),
    onSuccess: refresh,
  })
  const remove = useMutation({
    mutationFn: (photoId: number) =>
      apiDelete(`/api/v1/marketplace/listings/${listingId}/photos/${photoId}`),
    onSuccess: refresh,
  })
  const full = photos.length >= MAX_PHOTOS
  const busy = upload.isPending || makePrimary.isPending || remove.isPending

  const add = (source: Source) => {
    setDenied(false)
    upload.mutate(source)
  }

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.fg }]}>
        {t('photos.title')}
      </Text>
      {photos.length === 0 ? (
        <Text style={{ color: theme.muted }}>{t('photos.empty')}</Text>
      ) : (
        <View style={styles.rows}>
          {photos.map((photo, index) => {
            // Every row has the same buttons, so each one says which photo it acts on.
            const label = t('photos.item', { name: t('marketplace.photoName'), number: index + 1 })
            return (
            <View key={photo.id} style={[styles.row, { borderColor: theme.line }]}>
              <PetPhoto url={photo.url} style={styles.thumbnail} />
              <View style={styles.info}>
                <Text style={{ color: theme.muted }}>{label}</Text>
                {photo.isPrimary ? (
                  <Text style={{ color: theme.brand, fontWeight: '700' }}>{t('photos.main')}</Text>
                ) : (
                  <Button
                    secondary
                    title={t('photos.setMain')}
                    accessibilityLabel={`${t('photos.setMain')}: ${label}`}
                    busy={makePrimary.isPending && makePrimary.variables === photo.id}
                    disabled={busy}
                    onPress={() => makePrimary.mutate(photo.id)}
                  />
                )}
                <DeleteButton
                  title={t('photos.delete')}
                  accessibilityLabel={`${t('photos.delete')}: ${label}`}
                  question={t('photos.deleteQuestion')}
                  busy={remove.isPending && remove.variables === photo.id}
                  onConfirm={() => remove.mutate(photo.id)}
                />
                {(makePrimary.error || remove.error) && (
                  <Notice
                    tone="danger"
                    text={errorMessage(makePrimary.error ?? remove.error)}
                  />
                )}
              </View>
            </View>
            )
          })}
        </View>
      )}
      {full && <Notice tone="muted" text={t('photos.limit', { max: MAX_PHOTOS })} />}
      <Button
        secondary
        title={t('photos.gallery')}
        busy={upload.isPending && upload.variables === 'library'}
        disabled={full || busy}
        onPress={() => add('library')}
      />
      <Button
        secondary
        title={t('photos.camera')}
        busy={upload.isPending && upload.variables === 'camera'}
        disabled={full || busy}
        onPress={() => add('camera')}
      />
      {upload.data === true && !upload.isPending && <Notice tone="success" text={t('photos.uploaded')} />}
      {upload.isError && (
        <Notice
          tone="danger"
          text={upload.error instanceof ApiError ? errorMessage(upload.error) : t('photos.failed')}
        />
      )}
      {denied && (
        <>
          <Notice tone="danger" text={t('photos.denied')} />
          {Platform.OS !== 'web' && (
            <Button secondary title={t('openSettings')} onPress={() => void Linking.openSettings()} />
          )}
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: 10, marginTop: 8 },
  title: { fontSize: 18, fontWeight: '700' },
  rows: { gap: 12 },
  row: { flexDirection: 'row', gap: 12, padding: 10, borderWidth: 1, borderRadius: 16 },
  thumbnail: { width: 96, height: 96, borderRadius: 12 },
  info: { flex: 1, gap: 6, justifyContent: 'center' },
})
