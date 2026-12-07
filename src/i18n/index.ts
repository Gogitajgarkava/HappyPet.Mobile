/* eslint-disable import/no-named-as-default-member -- the i18next instance is meant to be used this way */
import { getLocales } from 'expo-localization'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { ApiError, API_BASE_URL, setApiLanguage } from '@/api/client'
import { storage } from '@/api/storage'
import { en } from './en'
import { ka } from './ka'

const LANGUAGE_KEY = 'happypet.lang'

void i18n.use(initReactI18next).init({
  resources: { ka: { translation: ka }, en: { translation: en } },
  lng: getLocales()[0]?.languageCode === 'en' ? 'en' : 'ka',
  fallbackLng: 'ka',
  interpolation: { escapeValue: false },
})

i18n.on('languageChanged', setApiLanguage)
setApiLanguage(i18n.language)

void storage.get(LANGUAGE_KEY).then((saved) => {
  if (saved === 'ka' || saved === 'en') void i18n.changeLanguage(saved)
})

export function setLanguage(next: 'ka' | 'en') {
  void i18n.changeLanguage(next)
  void storage.set(LANGUAGE_KEY, next)
}

/** `rejected` explains BUSINESS_RULE_VIOLATION, which the API uses for several cases. */
export function errorMessage(error: unknown, rejected?: string) {
  if (error instanceof ApiError) {
    // Field messages come from the API in Georgian, as on the web.
    const field = Object.values(error.fieldErrors ?? {}).flat()[0]
    if (field) return field
    if (rejected && error.code === 'BUSINESS_RULE_VIOLATION') return rejected
  }
  const code = error instanceof ApiError ? error.code : 'unknown'
  const key = `errors.${code}`
  return i18n.t(i18n.exists(key) ? key : 'errors.unknown', { url: API_BASE_URL })
}

/** Built by hand: not every JavaScript engine ships Georgian date formats. */
export function formatDate(value: string | null) {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return match ? `${match[3]}.${match[2]}.${match[1]}` : '—'
}
