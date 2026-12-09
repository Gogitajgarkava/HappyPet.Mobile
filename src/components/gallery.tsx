import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import type { Photo } from '@/api/types'
import { radius } from '@/theme'
import { PetPhoto, useTheme } from './ui'

/** Main photo first, the rest in the order they were added. */
export const orderedPhotos = <T extends Photo>(photos: T[]) => [
  ...photos.filter((photo) => photo.isPrimary),
  ...photos.filter((photo) => !photo.isPrimary),
]

/** All photos of an animal: swipe sideways, with a counter and dots. */
export function Gallery({ photos, width: given }: { photos: Photo[]; width?: number }) {
  const { t } = useTranslation()
  const theme = useTheme()
  const screen = useWindowDimensions().width
  const [page, setPage] = useState(0)
  const list = useRef<FlatList<Photo>>(null)
  const width = given ?? screen - 32
  const items = orderedPhotos(photos)
  // Photos can be removed or refetched while this is on screen: never point past the last one.
  const index = Math.min(page, Math.max(items.length - 1, 0))

  // Adjusting state while rendering is the supported way to follow a changed prop.
  if (page !== index) setPage(index)
  useEffect(() => {
    list.current?.scrollToOffset({ offset: width * index, animated: false })
  }, [index, width])

  const frame = { ...styles.photo, width }
  if (items.length <= 1) return <PetPhoto url={items[0]?.url} style={frame} />

  return (
    <View style={{ width }}>
      <FlatList
        ref={list}
        testID="gallery-list"
        horizontal
        pagingEnabled
        data={items}
        keyExtractor={(photo) => photo.url}
        showsHorizontalScrollIndicator={false}
        getItemLayout={(_, position) => ({ length: width, offset: width * position, index: position })}
        onMomentumScrollEnd={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => <PetPhoto url={item.url} style={frame} />}
      />
      <Text
        accessibilityLabel={t('photos.position', { current: index + 1, total: items.length })}
        style={[styles.counter, { backgroundColor: 'rgba(0,0,0,0.55)' }]}
      >
        {index + 1}/{items.length}
      </Text>
      <View style={styles.dots}>
        {items.map((photo, position) => (
          <View
            key={photo.url}
            style={[styles.dot, { backgroundColor: position === index ? theme.brand : theme.lineStrong }]}
          />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  photo: { aspectRatio: 4 / 3, borderRadius: radius.soft },
  counter: {
    position: 'absolute',
    top: 12,
    right: 12,
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingTop: 10 },
  dot: { width: 7, height: 7, borderRadius: 4 },
})
