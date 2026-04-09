<script setup lang="ts">
defineProps<{
  eyebrow?: string
  title: string
  subtitle?: string
}>()
</script>

<template>
  <div class="mx-auto max-w-3xl text-center">
    <p
      v-if="eyebrow"
      class="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300/90"
    >
      {{ eyebrow }}
    </p>
    <h2 class="font-display text-balance text-3xl text-slate-50 sm:text-4xl">
      {{ title }}
    </h2>
    <p
      v-if="subtitle"
      class="mt-4 text-balance text-base leading-relaxed text-slate-400"
    >
      {{ subtitle }}
    </p>
    <slot />
  </div>
</template>
