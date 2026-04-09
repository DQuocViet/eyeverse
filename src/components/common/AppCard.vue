<script setup lang="ts">
defineProps<{
  elevated?: boolean
}>()
</script>

<template>
  <div
    :class="[
      'min-w-0 rounded-3xl border border-white/10 bg-surface-900/60 p-5 backdrop-blur-xl transition-shadow duration-300 sm:p-6',
      elevated ? 'shadow-card hover:border-white/15' : '',
    ]"
  >
    <slot />
  </div>
</template>
