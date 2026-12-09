import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { router } from 'expo-router'
import { ApiError, apiCreate, apiDelete } from '@/api/client'
import ChangePasswordScreen from '@/app/change-password'
import { DeleteAccount } from '@/components/deleteAccount'
import { en } from '@/i18n/en'
import { ka } from '@/i18n/ka'
import { AppThemeProvider } from '@/theme'

jest.mock('@expo/vector-icons/Ionicons', () => () => null)
jest.mock('expo-router', () => ({ router: { replace: jest.fn(), push: jest.fn() } }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))

jest.mock('@/api/client', () => ({
  ...jest.requireActual('@/api/client'),
  apiDelete: jest.fn(),
  apiCreate: jest.fn(),
}))

const mockLogout = jest.fn(async () => {})
jest.mock('@/auth/AuthContext', () => ({
  useAuth: () => ({ user: { id: 42, email: 'nino@example.test' }, logout: mockLogout }),
}))

const show = (screenElement: React.ReactElement) => render(<AppThemeProvider>{screenElement}</AppThemeProvider>)

beforeEach(() => jest.clearAllMocks())

describe('account deletion', () => {
  test('asks first, then deletes the signed-in user, signs out and leaves', async () => {
    jest.mocked(apiDelete).mockResolvedValue(undefined)
    await show(<DeleteAccount />)

    await fireEvent.press(screen.getByRole('button', { name: en.settings.deleteAccount }))
    expect(screen.getByText(en.settings.deleteAccountQuestion)).toBeTruthy()
    expect(apiDelete).not.toHaveBeenCalled()

    await fireEvent.press(screen.getByRole('button', { name: en.settings.deleteAccountConfirm }))
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/'))
    expect(apiDelete).toHaveBeenCalledTimes(1)
    expect(apiDelete).toHaveBeenCalledWith('/api/v1/user/42')
    expect(mockLogout).toHaveBeenCalledTimes(1)
  })

  test('cancelling calls nothing', async () => {
    await show(<DeleteAccount />)
    await fireEvent.press(screen.getByRole('button', { name: en.settings.deleteAccount }))
    await fireEvent.press(screen.getByRole('button', { name: en.cancel }))
    expect(screen.getByRole('button', { name: en.settings.deleteAccount })).toBeTruthy()
    expect(apiDelete).not.toHaveBeenCalled()
  })

  test('a failure stays signed in and is shown', async () => {
    jest.mocked(apiDelete).mockRejectedValue(new ApiError(403, 'FORBIDDEN'))
    await show(<DeleteAccount />)

    await fireEvent.press(screen.getByRole('button', { name: en.settings.deleteAccount }))
    await fireEvent.press(screen.getByRole('button', { name: en.settings.deleteAccountConfirm }))

    expect(await screen.findByText(en.errors.unknown)).toBeTruthy()
    expect(mockLogout).not.toHaveBeenCalled()
    expect(router.replace).not.toHaveBeenCalled()
  })

  test('both languages have the strings', () => {
    for (const key of ['deleteAccount', 'deleteAccountQuestion', 'deleteAccountConfirm'] as const) {
      expect(en.settings[key]).toBeTruthy()
      expect(ka.settings[key]).toBeTruthy()
    }
    expect(en.errors.CURRENT_PASSWORD_INCORRECT).toBeTruthy()
    expect(ka.errors.CURRENT_PASSWORD_INCORRECT).toBeTruthy()
  })
})

describe('change password, step one', () => {
  test('asks for the code with the current password, then goes on to the reset form', async () => {
    jest.mocked(apiCreate).mockResolvedValue(undefined)
    await show(<ChangePasswordScreen />)

    await fireEvent.changeText(screen.getByLabelText(en.password.current), 'Old-pass1')
    await fireEvent.press(screen.getByRole('button', { name: en.password.sendCode }))

    await waitFor(() => expect(router.push).toHaveBeenCalled())
    expect(apiCreate).toHaveBeenCalledWith('/api/v1/auth/change-password/code', { currentPassword: 'Old-pass1' })
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/reset-password',
      params: { email: 'nino@example.test', change: '1', sent: '1' },
    })
  })

  test('sends nothing without a password', async () => {
    await show(<ChangePasswordScreen />)
    await fireEvent.press(screen.getByRole('button', { name: en.password.sendCode }))
    expect(await screen.findByText(en.password.currentRequired)).toBeTruthy()
    expect(apiCreate).not.toHaveBeenCalled()
  })

  test('a wrong current password is explained and does not continue', async () => {
    jest.mocked(apiCreate).mockRejectedValue(new ApiError(400, 'CURRENT_PASSWORD_INCORRECT'))
    await show(<ChangePasswordScreen />)

    await fireEvent.changeText(screen.getByLabelText(en.password.current), 'nope')
    await fireEvent.press(screen.getByRole('button', { name: en.password.sendCode }))

    expect(await screen.findByText(en.errors.CURRENT_PASSWORD_INCORRECT)).toBeTruthy()
    expect(router.push).not.toHaveBeenCalled()
  })
})
