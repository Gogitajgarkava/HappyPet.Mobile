import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Linking, Platform, StyleSheet, Text, View } from 'react-native'
import { ApiError, apiUpload } from '@/api/client'
import type { PetPhotoItem } from '@/api/types'
import { errorMessage } from '@/i18n'
import { MAX_PHOTOS, pickPhoto } from '@/media/photo'
import { refreshPet } from '@/pets/queries'
import { Notice } from './form'
import { PhotoList } from './photoList'
import { Button, useTheme } from './ui'

type Source = 'camera' | 'library'

async function pickAndUpload(petId: string, source: Source, onDenied: () => void) {
  const form = await pickPhoto(source, onDenied)
  if (!form) return false
  await apiUpload(`/api/v1/pet/${petId}/photos`, form)
  return true
}

/** The pet's photos: adding from the gallery or camera, choosing the main one and deleting. */
export function PetPhotos({ petId, name, photos }: { petId: string; name: string; photos: PetPhotoItem[] }) {
  const { t } = useTranslation()
  const theme = useTheme()
  const queryClient = useQueryClient()
  const [denied, setDenied] = useState(false)
  const [changing, setChanging] = useState(false)
  const upload = useMutation({
    mutationFn: (source: Source) => pickAndUpload(petId, source, () => setDenied(true)),
    // Stays busy until the new photo is on screen.
    onSuccess: (uploaded) => (uploaded ? refreshPet(queryClient, petId) : undefined),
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
        name={name}
        path={`/api/v1/pet/${petId}/photos`}
        disabled={upload.isPending}
        onChanged={() => refreshPet(queryClient, petId)}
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
