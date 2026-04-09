<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import { useSimulatorStore } from '@/stores/simulator'

const { locale } = useI18n()
const store = useSimulatorStore()

function setLang(code: 'vi' | 'en') {
  locale.value = code
  store.setLocale(code)
}
</script>

<template>
  <div
    class="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 text-xs font-medium text-slate-200"
    role="group"
    :aria-label="$t('common.language')"
  >
    <button
      type="button"
      class="rounded-full px-3 py-1 transition-colors"
      :class="locale === 'vi' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'"
      @click="setLang('vi')"
    >
      VI
    </button>
    <button
      type="button"
      class="rounded-full px-3 py-1 transition-colors"
      :class="locale === 'en' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'"
      @click="setLang('en')"
    >
      EN
    </button>
  </div>
</template>
