<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'

import AppLogo from '@/components/common/AppLogo.vue'
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue'
</script>

<template>
  <div class="flex h-full min-h-0 min-w-0 flex-1 flex-col lg:overflow-hidden">
    <header
      class="sticky top-0 z-50 shrink-0 border-b border-white/5 bg-surface-950/95 backdrop-blur-xl"
    >
      <div
        class="mx-auto flex w-full max-w-[min(100%,96rem)] items-center justify-between gap-4 px-3 py-3.5 sm:px-5 sm:py-3.5 lg:px-8"
      >
        <RouterLink
          to="/"
          class="group flex min-w-0 flex-col gap-1 text-slate-100 sm:flex-row sm:items-center sm:gap-4"
          :aria-label="$t('app.name')"
        >
          <div class="flex min-w-0 items-center gap-2.5">
            <AppLogo :size="36" />
            <span
              class="font-sans text-xl font-semibold tracking-tight text-white antialiased sm:text-2xl"
            >
              {{ $t('app.name') }}
            </span>
          </div>
          <p
            class="max-w-[min(100%,42rem)] pl-[46px] text-[11px] leading-snug text-slate-400 sm:max-w-md sm:border-l sm:border-white/10 sm:pl-4 sm:text-xs sm:leading-relaxed sm:text-slate-500"
          >
            {{ $t('app.tagline') }}
          </p>
        </RouterLink>
        <div class="flex items-center gap-3">
          <LanguageSwitcher />
        </div>
      </div>
    </header>

    <main
      class="relative z-0 flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto lg:overflow-y-hidden"
    >
      <RouterView />
    </main>
  </div>
</template>
