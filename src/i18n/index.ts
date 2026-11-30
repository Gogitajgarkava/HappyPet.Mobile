/* eslint-disable import/no-named-as-default-member -- the i18next instance is meant to be used this way */
import { getLocales } from 'expo-localization'
import * as SecureStore from 'expo-secure-store'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { ApiError, API_BASE_URL } from '@/api/client'
import { en } from './en'
import { ka } from './ka'

const LANGUAGE_KEY = 'happypet.lang'

void i18n.use(initReactI18next).init({
  resources: { ka: { translation: ka }, en: { translation: en } },
  lng: getLocales()[0]?.languageCode === 'en' ? 'en' : 'ka',
  fallbackLng: 'ka',
  interpolation: { escapeValue: false },
})

void SecureStore.getItemAsync(LANGUAGE_KEY).then((saved) => {
  if (saved === 'ka' || saved === 'en') void i18n.changeLanguage(saved)
})

export function toggleLanguage() {
  const next = i18n.language === 'ka' ? 'en' : 'ka'
  void i18n.changeLanguage(next)
  void SecureStore.setItemAsync(LANGUAGE_KEY, next)
}

export function errorMessage(error: unknown) {
  const code = error instanceof ApiError ? error.code : 'unknown'
  const key = `errors.${code}`
  return i18n.t(i18n.exists(key) ? key : 'errors.unknown', { url: API_BASE_URL })
}

/** Built by hand: not every JavaScript engine ships Georgian date formats. */
export function formatDate(value: string | null) {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return match ? `${match[3]}.${match[2]}.${match[1]}` : '—'
}
