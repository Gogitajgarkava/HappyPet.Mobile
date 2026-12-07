import { useMutation, useQueryClient } from '@tanstack/react-query'
import { File as LocalFile } from 'expo-file-system'
import * as ImagePicker from 'expo-image-picker'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native'
import { ApiError, apiUpload } from '@/api/client'
import type { PetPhotoItem } from '@/api/types'
import { errorMessage } from '@/i18n'
import { refreshPet } from '@/pets/queries'
import { Notice } from './form'
import { Button, PetPhoto, useTheme } from './ui'

// The API's limits.
const MAX_PHOTOS = 10
const MAX_BYTES = 5 * 1024 * 1024

type Source = 'camera' | 'library'

const OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  // Below 1 the picker re-encodes, which keeps camera photos under the size limit.
  quality: 0.7,
  // The API takes JPEG, PNG and WebP, so iPhone HEIC photos must be converted.
  preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
}

/** Resolves to false when the user backs out or has not allowed the camera. */
async function pickAndUpload(petId: string, source: Source, onDenied: () => void) {
  if (source === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
    onDenied()
    return false
  }
  const result = await (source === 'camera'
    ? ImagePicker.launchCameraAsync(OPTIONS)
    : ImagePicker.launchImageLibraryAsync(OPTIONS))
  if (result.canceled) return false

  const asset = result.assets[0]
  // Expo's fetch sends files as Blobs: the browser's own, or one read from disk on a phone.
  const file = Platform.OS === 'web' ? asset.file! : new LocalFile(asset.uri)
  if (file.size > MAX_BYTES) throw new ApiError(400, 'IMAGE_TOO_LARGE')

  const form = new FormData()
  form.append('file', file as Blob)
  await apiUpload(`/api/v1/pet/${petId}/photos`, form)
  return true
}

/** The pet's photos, with adding from the gallery or the camera. */
export function PetPhotos({ petId, name, photos }: { petId: string; name: string; photos: PetPhotoItem[] }) {
  const { t } = useTranslation()
  const theme = useTheme()
  const queryClient = useQueryClient()
  const [denied, setDenied] = useState(false)
  const upload = useMutation({
    mutationFn: (source: Source) => pickAndUpload(petId, source, () => setDenied(true)),
    // Stays busy until the new photo is on screen.
    onSuccess: (uploaded) => (uploaded ? refreshPet(queryClient, petId) : undefined),
  })
  const full = photos.length >= MAX_PHOTOS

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
        <ScrollView horizontal contentContainerStyle={styles.row}>
          {photos.map((photo, index) => (
            <View key={photo.id} accessible accessibilityLabel={t('photos.item', { name, number: index + 1 })}>
              <PetPhoto url={photo.url} style={styles.thumbnail} />
            </View>
          ))}
        </ScrollView>
      )}
      {full && <Notice tone="muted" text={t('photos.limit', { max: MAX_PHOTOS })} />}
      <Button
        secondary
        title={t('photos.gallery')}
        busy={upload.isPending && upload.variables === 'library'}
        disabled={full || upload.isPending}
        onPress={() => add('library')}
      />
      <Button
        secondary
        title={t('photos.camera')}
        busy={upload.isPending && upload.variables === 'camera'}
        disabled={full || upload.isPending}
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
  row: { gap: 8 },
  thumbnail: { width: 96, height: 96, borderRadius: 12 },
})
