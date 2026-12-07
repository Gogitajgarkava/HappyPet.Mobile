import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native'
import { CrashScreen } from '@/components/crashScreen'
import { useSubmitOnce } from '@/components/useSubmitOnce'
import { en } from '@/i18n/en'

test('the crash screen explains the problem and retries', async () => {
  const retry = jest.fn(async () => {})
  await render(<CrashScreen error={new Error('boom')} retry={retry} />)

  expect(screen.getByText(en.crash.title)).toBeTruthy()
  await fireEvent.press(screen.getByRole('button', { name: en.retry }))
  expect(retry).toHaveBeenCalledTimes(1)
})

test('a second submit is ignored until the first one ends, even if it fails', async () => {
  let fail!: (reason: Error) => void
  const task = jest.fn(() => new Promise<void>((_resolve, reject) => (fail = reject)))
  const { result } = await renderHook(() => useSubmitOnce())

  result.current(task)
  result.current(task)
  expect(task).toHaveBeenCalledTimes(1)

  await act(async () => fail(new Error('server said no')))
  result.current(task)
  expect(task).toHaveBeenCalledTimes(2)
})
