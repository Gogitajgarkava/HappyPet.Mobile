import { useMutation } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, Text, View } from 'react-native'
import { apiDelete, apiPutNoBody } from '@/api/client'
import { errorMessage } from '@/i18n'
import { Notice } from './form'
import { Button, DeleteButton, PetPhoto, useTheme } from './ui'

/** Saved photos of a pet or a listing, each with "make main" and delete. */
export function PhotoList({
  photos,
  name,
  path,
  disabled,
  onChanged,
  onBusyChange,
}: {
  photos: { id: number; url: string; isPrimary: boolean }[]
  /** Said in each photo's label, so that identical buttons can be told apart. */
  name: string
  /** The collection address, such as /api/v1/pet/1/photos. */
  path: string
  /** Something else, such as an upload, is changing the photos. */
  disabled: boolean
  onChanged: () => Promise<unknown>
  onBusyChange: (busy: boolean) => void
}) {
  const { t } = useTranslation()
  const theme = useTheme()
  const makePrimary = useMutation({
    mutationFn: (photoId: number) => apiPutNoBody(`${path}/${photoId}/primary`),
    onSuccess: onChanged,
  })
  const remove = useMutation({
    mutationFn: (photoId: number) => apiDelete(`${path}/${photoId}`),
    onSuccess: onChanged,
  })
  const changing = makePrimary.isPending || remove.isPending
  const error = makePrimary.error ?? remove.error

  useEffect(() => onBusyChange(changing), [changing, onBusyChange])

  if (photos.length === 0) return <Text style={{ color: theme.muted }}>{t('photos.empty')}</Text>

  return (
    <View style={styles.rows}>
      {photos.map((photo, index) => {
        const label = t('photos.item', { name, number: index + 1 })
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
                  disabled={disabled || changing}
                  onPress={() => {
                    remove.reset()
                    makePrimary.mutate(photo.id)
                  }}
                />
              )}
              <DeleteButton
                title={t('photos.delete')}
                accessibilityLabel={`${t('photos.delete')}: ${label}`}
                question={t('photos.deleteQuestion')}
                busy={remove.isPending && remove.variables === photo.id}
                onConfirm={() => {
                  if (disabled || changing) return
                  makePrimary.reset()
                  remove.mutate(photo.id)
                }}
              />
            </View>
          </View>
        )
      })}
      {error && <Notice tone="danger" text={errorMessage(error)} />}
    </View>
  )
}

const styles = StyleSheet.create({
  rows: { gap: 12 },
  row: { flexDirection: 'row', gap: 12, padding: 10, borderWidth: 1, borderRadius: 16 },
  thumbnail: { width: 96, height: 96, borderRadius: 12 },
  info: { flex: 1, gap: 6, justifyContent: 'center' },
})
