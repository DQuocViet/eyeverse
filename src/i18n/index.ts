import { createI18n } from 'vue-i18n'

import en from './locales/en.json'
import vi from './locales/vi.json'

export type MessageSchema = typeof vi

export const i18n = createI18n<[MessageSchema], 'vi' | 'en'>({
  legacy: false,
  locale: 'vi',
  fallbackLocale: 'en',
  messages: {
    vi,
    en,
  },
  globalInjection: true,
})
