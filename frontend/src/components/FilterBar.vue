<template>
  <div class="flex items-center gap-2.5 px-6 py-2.5 bg-surface-card border-b border-surface-hover flex-wrap">
    <!-- Category chips -->
    <button
      v-for="cat in categories"
      :key="cat.value"
      :class="['flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
        modelValue.category === cat.value
          ? 'bg-accent text-surface-dark'
          : 'border border-surface-hover text-text-muted hover:border-accent hover:text-text-primary']"
      @click="toggleCategory(cat.value)"
    >
      {{ cat.label }}
      <span
        v-if="modelValue.category === cat.value && articleCounts[cat.value] != null"
        class="bg-accent-light/30 text-surface-dark text-[9px] rounded-full px-1.5 py-px font-bold"
      >{{ articleCounts[cat.value] }}</span>
    </button>

    <!-- Separator -->
    <div class="w-px h-5 bg-surface-hover flex-shrink-0" />

    <!-- Source type chips -->
    <button
      v-for="src in sourceTypes"
      :key="src.value"
      :class="['px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
        modelValue.source_type === src.value
          ? 'bg-accent text-surface-dark'
          : 'border border-surface-hover text-text-muted hover:border-accent hover:text-text-primary']"
      @click="toggleSourceType(src.value)"
    >
      {{ src.label }}
    </button>

    <!-- Separator -->
    <div class="w-px h-5 bg-surface-hover flex-shrink-0" />

    <!-- Importance filter -->
    <button
      :class="['font-mono text-xs px-2.5 py-1 rounded-full transition-colors',
        modelValue.min_importance
          ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40'
          : 'border border-surface-hover text-text-muted hover:border-accent hover:text-text-primary']"
      @click="cycleImportance"
    >
      {{ importanceLabel }}
    </button>

    <!-- Separator -->
    <div class="w-px h-5 bg-surface-hover flex-shrink-0" />

    <!-- Sort label -->
    <span class="font-mono text-xs text-text-muted">Importance ↓</span>

    <!-- Unread toggle (Today's Feed only) -->
    <label v-if="showUnread" class="flex items-center gap-1.5 text-xs text-text-muted cursor-pointer ml-auto">
      <input
        type="checkbox"
        :checked="modelValue.is_read === '0'"
        @change="update('is_read', $event.target.checked ? '0' : '')"
        class="accent-accent rounded"
      />
      Unread only
    </label>

    <!-- Clear filters -->
    <button
      v-if="hasActiveFilters"
      @click="clearFilters"
      :class="['text-xs text-text-muted hover:text-text-secondary', showUnread ? '' : 'ml-auto']"
    >
      Clear
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ q: '', category: '', min_importance: '', source_type: '', is_read: '' })
  },
  showUnread: { type: Boolean, default: false },
  articleCounts: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['update:modelValue'])

const categories = [
  { label: 'All', value: '' },
  { label: 'Agents', value: 'agents-automation' },
  { label: 'Dev Tools', value: 'dev-tools' },
  { label: 'Models', value: 'model-releases' },
  { label: 'SDLC', value: 'sdlc-ai' },
  { label: 'Context', value: 'context-engineering' },
  { label: 'General', value: 'general' },
]

const sourceTypes = [
  { label: 'RSS', value: 'rss' },
  { label: 'Reddit', value: 'reddit' },
  { label: 'GitHub', value: 'github' },
]

const importanceLevels = ['', '2', '3', '4', '5']
const importanceLabelMap = {
  '': 'Any ★',
  '2': '★★+',
  '3': '★★★+',
  '4': '★★★★+',
  '5': '★★★★★',
}

function update(key, value) {
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}

function toggleCategory(value) {
  update('category', props.modelValue.category === value ? '' : value)
}

function toggleSourceType(value) {
  update('source_type', props.modelValue.source_type === value ? '' : value)
}

function cycleImportance() {
  const idx = importanceLevels.indexOf(props.modelValue.min_importance)
  const next = importanceLevels[(idx + 1) % importanceLevels.length]
  update('min_importance', next)
}

function clearFilters() {
  emit('update:modelValue', { q: '', category: '', min_importance: '', source_type: '', is_read: '' })
}

const importanceLabel = computed(() => importanceLabelMap[props.modelValue.min_importance] || 'Any ★')

const hasActiveFilters = computed(() => {
  const v = props.modelValue
  return v.q || v.category || v.min_importance || v.source_type || v.is_read
})
</script>
