import { fireEvent, render, screen } from '@testing-library/react-native'
import { Gallery } from '@/components/gallery'
import { Button } from '@/components/ui'
import { AppThemeProvider } from '@/theme'

jest.mock('@expo/vector-icons/Ionicons', () => () => null)

const photo = (id: number) => ({ id, url: `https://example.test/${id}.jpg`, isPrimary: id === 1 })
const wrap = (photos: ReturnType<typeof photo>[]) => (
  <AppThemeProvider>
    <Gallery photos={photos} width={300} />
  </AppThemeProvider>
)

test('a busy or disabled button cannot be pressed', async () => {
  const onPress = jest.fn()
  const { rerender } = await render(
    <AppThemeProvider>
      <Button title="Go" busy onPress={onPress} />
    </AppThemeProvider>,
  )
  await fireEvent.press(screen.getByRole('button', { name: 'Go' }))
  expect(onPress).not.toHaveBeenCalled()

  await rerender(
    <AppThemeProvider>
      <Button title="Go" disabled onPress={onPress} />
    </AppThemeProvider>,
  )
  await fireEvent.press(screen.getByRole('button', { name: 'Go' }))
  expect(onPress).not.toHaveBeenCalled()
})

test('the gallery counter stays valid when photos are removed', async () => {
  const { rerender } = await render(wrap([photo(1), photo(2), photo(3)]))
  await fireEvent(screen.getByTestId('gallery-list'), 'momentumScrollEnd', {
    nativeEvent: { contentOffset: { x: 600 } },
  })
  expect(screen.getByText('3/3')).toBeTruthy()

  await rerender(wrap([photo(1), photo(2)]))
  expect(screen.getByText('2/2')).toBeTruthy()
  expect(screen.queryByText('3/2')).toBeNull()
})
