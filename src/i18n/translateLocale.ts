import { i18n } from '@/i18n'

export type AppLocale = 'vi' | 'en'

/** Resolve a message for a specific locale outside Vue components (e.g. canvas textures). */
export function translateForLocale(key: string, locale: AppLocale): string {
  return String(i18n.global.t(key, {}, { locale }))
}

export function normalizeAppLocale(code: string): AppLocale {
  return code === 'en' ? 'en' : 'vi'
}
