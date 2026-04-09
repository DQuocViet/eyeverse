<script setup lang="ts">
withDefaults(
  defineProps<{
    /** Logo mark size in CSS pixels */
    size?: number
  }>(),
  {
    size: 36,
  },
)
</script>

<template>
  <span class="inline-flex shrink-0 items-center justify-center">
    <img
      src="/logo-mark.svg"
      alt=""
      class="select-none"
      :width="size"
      :height="size"
      decoding="async"
    />
  </span>
</template>
