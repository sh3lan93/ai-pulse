<template>
  <div
    class="flex flex-row bg-surface-card rounded-lg ring-1 ring-surface-hover overflow-hidden hover:bg-surface-card/80 cursor-pointer transition-colors"
    @click="openArticle"
  >
    <!-- 4px colored category bar -->
    <div :class="['w-1 flex-shrink-0 self-stretch', categoryBarColor]" />

    <!-- Body: vertical layout -->
    <div class="flex flex-col flex-1 min-w-0">
      <!-- Zone 1: Header (flat, no gradient) -->
      <div
        :class="[
          'bg-surface-header px-4 pt-3 pb-3 border-b border-surface-hover',
          article.is_read ? 'opacity-60' : ''
        ]"
      >
        <!-- Top row: category pill + importance indicator -->
        <div class="flex items-center justify-between mb-2">
          <span :class="['text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full', categoryPillClass]">
            {{ article.category || 'general' }}
          </span>

          <div v-if="importanceInfo" class="flex items-center gap-1.5">
            <span :class="['w-2 h-2 rounded-full flex-shrink-0', importanceInfo.dotClass]" />
            <span class="text-xs text-text-muted">{{ importanceInfo.label }}</span>
          </div>
        </div>

        <!-- Title -->
        <h3 class="text-base font-bold text-text-primary leading-snug">{{ article.title }}</h3>
      </div>

      <!-- Zone 2: Body -->
      <div :class="['px-4 py-3', article.is_read ? 'opacity-60' : '']">
        <!-- Why it matters -->
        <p v-if="article.why_it_matters" class="text-sm text-accent-light italic mb-2">
          <span class="text-accent not-italic mr-1">→</span>{{ article.why_it_matters }}
        </p>

        <!-- Summary -->
        <p v-if="article.summary" class="text-sm text-text-secondary leading-relaxed mb-2">
          {{ article.summary }}
        </p>

        <!-- Tags -->
        <div v-if="article.tags && article.tags.length" class="flex flex-wrap gap-1 mb-2">
          <span
            v-for="tag in article.tags"
            :key="tag"
            class="text-xs bg-surface-dark text-text-muted px-2 py-0.5 rounded"
          >{{ tag }}</span>
        </div>
      </div>

      <!-- Zone 3: Footer -->
      <div class="flex items-center justify-between px-4 py-2 border-t border-surface-hover">
        <!-- Left: source · time -->
        <span class="text-xs text-text-deep font-mono truncate mr-3">
          {{ [article.source_name, relativeTime].filter(Boolean).join(' · ') }}
        </span>

        <!-- Right: AI rating + user rating + save button -->
        <div class="flex items-center gap-3 flex-shrink-0">
          <!-- AI stars (readonly) -->
          <div class="flex items-center gap-1 text-xs text-text-muted">
            <span>AI:</span>
            <StarRating :value="article.importance || 0" :readonly="true" />
          </div>

          <!-- User stars (interactive, stops card click) -->
          <div class="flex items-center gap-1 text-xs text-text-muted" @click.stop>
            <span>You:</span>
            <StarRating :value="userScore" @update:value="rateArticle" />
          </div>

          <!-- Save button (stops card click, disabled while pending) -->
          <button
            @click.stop="toggleBookmark"
            :disabled="bookmarkPending"
            :class="[
              'flex items-center gap-1 text-xs px-2 py-1 rounded transition-colors',
              article.is_bookmarked
                ? 'text-yellow-400 bg-yellow-400/10 hover:bg-yellow-400/20'
                : 'text-text-muted bg-surface-hover hover:text-text-secondary',
              bookmarkPending ? 'opacity-50 cursor-not-allowed' : ''
            ]"
          >
            <span>{{ article.is_bookmarked ? '🔖' : '☆' }}</span>
            <span>{{ article.is_bookmarked ? 'Saved' : 'Save' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import StarRating from './StarRating.vue'
import { useArticlesStore } from '../stores/articles'

const props = defineProps({
  article: { type: Object, required: true }
})

const emit = defineEmits(['rated'])
const articlesStore = useArticlesStore()
const userScore = ref(0)
const bookmarkPending = ref(false)

function openArticle() {
  if (props.article.url) {
    window.open(props.article.url, '_blank', 'noopener noreferrer')
  }
  if (!props.article.is_read) {
    articlesStore.patchArticle(props.article.id, { is_read: true })
  }
}

async function toggleBookmark() {
  if (bookmarkPending.value) return
  bookmarkPending.value = true
  try {
    await articlesStore.patchArticle(props.article.id, {
      is_bookmarked: !props.article.is_bookmarked
    })
  } finally {
    bookmarkPending.value = false
  }
}

async function rateArticle(score) {
  userScore.value = score
  await articlesStore.rateArticle(props.article.id, score)
  emit('rated', { id: props.article.id, score })
}

// Relative time from ingested_at
const relativeTime = computed(() => {
  if (!props.article.ingested_at) return ''
  const diff = Math.floor((Date.now() - new Date(props.article.ingested_at)) / 60000)
  if (diff < 60) return `${diff}m`
  if (diff < 1440) return `${Math.floor(diff / 60)}h`
  return `${Math.floor(diff / 1440)}d`
})

// Importance dot: teal for 4-5, green for 2-3, nothing for 0-1/null
const importanceInfo = computed(() => {
  const v = props.article.importance
  if (v >= 4) return { dotClass: 'bg-accent shadow-[0_0_6px_rgba(91,192,190,0.6)]', label: 'High priority' }
  if (v >= 2) return { dotClass: 'bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.6)]', label: 'Notable' }
  return null
})

// 4px side bar colour by category
const categoryBarColor = computed(() => ({
  'agents-automation': 'bg-accent',
  'agents':            'bg-accent',
  'dev-tools':         'bg-blue-500',
  'model-releases':    'bg-green-500',
  'sdlc-ai':           'bg-yellow-500',
  'context-engineering': 'bg-orange-500',
  'general':           'bg-text-muted',
})[props.article.category] || 'bg-text-muted')

// Category pill colour
const categoryPillClass = computed(() => ({
  'agents-automation': 'bg-accent/20 text-accent-pale',
  'agents':            'bg-accent/20 text-accent-pale',
  'dev-tools':         'bg-blue-900/50 text-blue-400',
  'model-releases':    'bg-green-900/50 text-green-400',
  'sdlc-ai':           'bg-yellow-900/50 text-yellow-400',
  'context-engineering': 'bg-orange-900/50 text-orange-400',
  'general':           'bg-surface-hover text-text-muted'
})[props.article.category] || 'bg-surface-hover text-text-muted')
</script>
