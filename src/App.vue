<script setup lang="ts">
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterView } from 'vue-router'

import { useSimulatorStore } from '@/stores/simulator'

const { locale } = useI18n()
const simulatorStore = useSimulatorStore()

watch(
  locale,
  (lang) => {
    document.documentElement.lang = lang
    simulatorStore.setLocale(lang)
  },
  { immediate: true },
)
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1 flex-col">
    <RouterView />
  </div>
</template>
