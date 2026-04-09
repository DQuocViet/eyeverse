<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'ghost' | 'outline'
    type?: 'button' | 'submit'
    disabled?: boolean
  }>(),
  {
    variant: 'primary',
    type: 'button',
    disabled: false,
  },
)

const variantClass: Record<typeof props.variant, string> = {
  primary:
    'bg-gradient-to-r from-cyan-500/90 to-violet-500/90 text-white shadow-glow hover:brightness-110 focus-visible:ring-2 focus-visible:ring-cyan-400/80',
  ghost:
    'bg-white/5 text-slate-100 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/30',
  outline:
    'border border-white/15 bg-transparent text-slate-100 hover:border-cyan-400/40 focus-visible:ring-2 focus-visible:ring-cyan-400/50',
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :class="[
      'inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40',
      variantClass[variant],
    ]"
  >
    <slot />
  </button>
</template>
