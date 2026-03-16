<template>
  <div class="flex items-center gap-0.5">
    <button
      v-for="star in 5"
      :key="star"
      @click="!readonly && emit('update:value', star)"
      :class="[
        'text-sm transition-colors',
        readonly ? 'cursor-default' : 'cursor-pointer hover:text-yellow-400',
        star <= (hovered || value) ? 'text-yellow-400' : 'text-text-muted'
      ]"
      @mouseenter="!readonly && (hovered = star)"
      @mouseleave="!readonly && (hovered = 0)"
    >★</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  value: { type: Number, default: 0 },
  readonly: { type: Boolean, default: false }
})

const emit = defineEmits(['update:value'])
const hovered = ref(0)
</script>
