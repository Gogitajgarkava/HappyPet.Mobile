import { File as LocalFile } from 'expo-file-system'
import * as ImagePicker from 'expo-image-picker'
import { Platform } from 'react-native'
import { ApiError } from '@/api/client'

export const MAX_PHOTOS = 10
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024

type PhotoSource = 'camera' | 'library'

const OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  // Below 1 the picker re-encodes, which keeps camera photos under the size limit.
  quality: 0.7,
  // The API takes JPEG, PNG and WebP, so iPhone HEIC photos must be converted.
  preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
}

/**
 * Opens the camera or gallery and returns an upload body.
 * Resolves to null when the user backs out or has not allowed the camera.
 */
export async function pickPhoto(source: PhotoSource, onDenied: () => void): Promise<FormData | null> {
  if (source === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
    onDenied()
    return null
  }
  const result = await (source === 'camera'
    ? ImagePicker.launchCameraAsync(OPTIONS)
    : ImagePicker.launchImageLibraryAsync(OPTIONS))
  if (result.canceled) return null

  const asset = result.assets[0]
  // Expo's fetch sends files as Blobs: the browser's own, or one read from disk on a phone.
  const file = Platform.OS === 'web' ? asset.file! : new LocalFile(asset.uri)
  if (file.size > MAX_PHOTO_BYTES) throw new ApiError(400, 'IMAGE_TOO_LARGE')

  const form = new FormData()
  form.append('file', file as Blob)
  return form
}
