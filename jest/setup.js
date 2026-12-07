/* eslint-env jest */
// Native modules that do not exist outside a phone.

jest.mock('@/api/storage', () => {
  const values = new Map()
  return {
    storage: {
      values,
      getSync: (key) => values.get(key) ?? null,
      get: async (key) => values.get(key) ?? null,
      set: async (key, value) => void values.set(key, value),
      remove: async (key) => void values.delete(key),
    },
  }
})

jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))
