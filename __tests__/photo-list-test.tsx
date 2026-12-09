import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { apiDelete, apiPutNoBody } from '@/api/client'
import { PhotoList } from '@/components/photoList'
import { en } from '@/i18n/en'
import { AppThemeProvider } from '@/theme'

// Icons are decoration here, and Jest cannot load their font loader.
jest.mock('@expo/vector-icons/Ionicons', () => () => null)

jest.mock('@/api/client', () => ({
  ...jest.requireActual('@/api/client'),
  apiDelete: jest.fn(),
  apiPutNoBody: jest.fn(),
}))

const photos = [
  { id: 1, url: 'https://example.test/1.jpg', isPrimary: true },
  { id: 2, url: 'https://example.test/2.jpg', isPrimary: false },
]

// Every query and mutation keeps a garbage-collection timer; a client that is never cleared keeps Jest's worker alive.
let client: QueryClient
beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { gcTime: 0 }, mutations: { retry: false, gcTime: 0 } } })
})
afterEach(() => {
  client.clear()
})

const show = () =>
  render(
    <QueryClientProvider client={client}>
      <AppThemeProvider>
        <PhotoList
          photos={photos}
          name="Rex"
          path="/api/v1/pet/7/photos"
          disabled={false}
          onChanged={async () => {}}
          onBusyChange={() => {}}
        />
      </AppThemeProvider>
    </QueryClientProvider>,
  )

const named = (action: string, number: number) => ({ name: `${action}: Rex, photo ${number}` })

test('a photo is made main or deleted at its own address', async () => {
  jest.mocked(apiPutNoBody).mockResolvedValue(undefined)
  jest.mocked(apiDelete).mockResolvedValue(undefined)
  await show()

  await fireEvent.press(screen.getByRole('button', named(en.photos.setMain, 2)))
  await waitFor(() => expect(apiPutNoBody).toHaveBeenCalledWith('/api/v1/pet/7/photos/2/primary'))

  await fireEvent.press(screen.getByRole('button', named(en.photos.delete, 1)))
  expect(apiDelete).not.toHaveBeenCalled()
  await fireEvent.press(screen.getByRole('button', { name: en.confirmDelete }))
  await waitFor(() => expect(apiDelete).toHaveBeenCalledWith('/api/v1/pet/7/photos/1'))
})

test('a failure is shown once, not under every photo', async () => {
  jest.mocked(apiPutNoBody).mockRejectedValue(new Error('no'))
  await show()

  await fireEvent.press(screen.getByRole('button', named(en.photos.setMain, 2)))
  expect(await screen.findAllByText(en.errors.unknown)).toHaveLength(1)
})
