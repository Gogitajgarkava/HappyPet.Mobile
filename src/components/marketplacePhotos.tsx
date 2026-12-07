import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Linking, Platform, StyleSheet, Text, View } from 'react-native'
import { ApiError, apiUpload } from '@/api/client'
import type { MarketplaceListingPhoto } from '@/api/types'
import { errorMessage } from '@/i18n'
import { MAX_PHOTOS, pickPhoto } from '@/media/photo'
import { refreshListing } from '@/marketplace/queries'
import { Notice } from './form'
import { PhotoList } from './photoList'
import { Button, useTheme } from './ui'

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
  const [changing, setChanging] = useState(false)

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
  const full = photos.length >= MAX_PHOTOS
  const busy = upload.isPending || changing

  const add = (source: Source) => {
    setDenied(false)
    upload.mutate(source)
  }

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.fg }]}>
        {t('photos.title')}
      </Text>
      <PhotoList
        photos={photos}
        name={t('marketplace.photoName')}
        path={`/api/v1/marketplace/listings/${listingId}/photos`}
        disabled={upload.isPending}
        onChanged={refresh}
        onBusyChange={setChanging}
      />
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
})
