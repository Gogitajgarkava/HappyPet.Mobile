import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

// expo-secure-store has no browser implementation. The browser is only used to
// preview the app during development, so the tab's sessionStorage is enough there.
const isWeb = Platform.OS === 'web'

export const storage = {
  getSync: (key: string) =>
    isWeb ? (globalThis.sessionStorage?.getItem(key) ?? null) : SecureStore.getItem(key),
  get: async (key: string) =>
    isWeb ? (globalThis.sessionStorage?.getItem(key) ?? null) : SecureStore.getItemAsync(key),
  set: async (key: string, value: string) =>
    isWeb ? globalThis.sessionStorage?.setItem(key, value) : SecureStore.setItemAsync(key, value),
  remove: async (key: string) =>
    isWeb ? globalThis.sessionStorage?.removeItem(key) : SecureStore.deleteItemAsync(key),
}
