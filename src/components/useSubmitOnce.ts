import { useCallback, useRef } from 'react'

/**
 * Ignores a second submit while the first is still running. A button's `busy`
 * state only disables it after the next render, and the keyboard's Enter key
 * does not look at it at all.
 */
export function useSubmitOnce() {
  const running = useRef(false)
  return useCallback((task: () => Promise<unknown>) => {
    if (running.current) return
    running.current = true
    // Failures are shown by the screen; here they only have to release the lock.
    void task()
      .catch(() => {})
      .finally(() => {
        running.current = false
      })
  }, [])
}
