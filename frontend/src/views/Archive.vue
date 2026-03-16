<template>
  <div>
    <!-- Header with search in top-right -->
    <div class="flex items-center justify-between gap-3 px-6 py-3.5 bg-surface-card border-b border-surface-hover sticky top-0 z-10">
      <div class="flex items-center gap-3">
        <h1 class="text-lg font-semibold text-text-primary">Archive</h1>
        <span class="text-sm text-text-deep font-mono">{{ localTotal }} articles</span>
      </div>
      <input
        v-model="search"
        @input="debouncedSearch"
        placeholder="Search titles and summaries…"
        class="w-72 px-3 py-1.5 bg-surface-dark text-text-primary text-sm rounded-lg border border-surface-hover focus:outline-none focus:border-accent placeholder:text-text-deep"
      />
    </div>

    <!-- Date range + filter chips row -->
    <div class="flex items-center gap-2.5 px-6 py-2.5 bg-surface-card border-b border-surface-hover flex-wrap">
      <!-- Date range chips -->
      <button
        v-for="opt in dateOptions"
        :key="opt.value"
        @click="setDateRange(opt.value)"
        :class="['px-3 py-1 rounded text-xs font-mono transition-colors',
          selectedDate === opt.value
            ? 'bg-accent text-surface-dark font-semibold'
            : 'border border-surface-hover text-text-muted hover:border-accent hover:text-text-primary']"
      >{{ opt.label }}</button>

      <div class="w-px h-5 bg-surface-hover flex-shrink-0" />

      <!-- Category chips -->
      <button
        v-for="cat in categories"
        :key="cat.value"
        :class="['px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
          filters.category === cat.value
            ? 'bg-accent text-surface-dark'
            : 'border border-surface-hover text-text-muted hover:border-accent hover:text-text-primary']"
        @click="toggleCategory(cat.value)"
      >{{ cat.label }}</button>

      <div class="w-px h-5 bg-surface-hover flex-shrink-0" />

      <!-- Source type chips -->
      <button
        v-for="src in sourceTypes"
        :key="src.value"
        :class="['px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
          filters.source_type === src.value
            ? 'bg-accent text-surface-dark'
            : 'border border-surface-hover text-text-muted hover:border-accent hover:text-text-primary']"
        @click="toggleSourceType(src.value)"
      >{{ src.label }}</button>

      <!-- Clear -->
      <button
        v-if="hasActiveFilters"
        @click="clearFilters"
        class="ml-auto text-xs text-text-muted hover:text-text-secondary"
      >Clear</button>
    </div>

    <!-- Loading skeletons -->
    <div v-if="store.loading && store.items.length === 0" class="p-6 space-y-4">
      <div v-for="i in 3" :key="i" class="bg-surface-card rounded-lg p-4 animate-pulse">
        <div class="h-4 bg-surface-hover rounded w-1/4 mb-3"></div>
        <div class="h-5 bg-surface-hover rounded w-3/4 mb-2"></div>
        <div class="h-4 bg-surface-hover rounded w-full mb-1"></div>
        <div class="h-4 bg-surface-hover rounded w-5/6"></div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="!store.loading && store.items.length === 0" class="flex flex-col items-center justify-center py-24 text-center">
      <div class="text-4xl mb-4">🔍</div>
      <h3 class="text-text-secondary text-lg mb-2">No articles found</h3>
      <p class="text-text-muted text-sm">Try adjusting your filters or date range</p>
    </div>

    <!-- Article list -->
    <div v-else class="p-6 space-y-4">
      <ArticleCard
        v-for="article in store.items"
        :key="article.id"
        :article="article"
      />

      <!-- Pagination -->
      <div v-if="localTotal > 50" class="flex items-center justify-between pt-4 border-t border-surface-hover">
        <span class="text-sm text-text-deep font-mono">
          {{ (currentPage - 1) * 50 + 1 }}–{{ Math.min(currentPage * 50, localTotal) }} of {{ localTotal }}
        </span>
        <div class="flex gap-2">
          <button
            :disabled="currentPage === 1"
            @click="goPage(currentPage - 1)"
            class="px-3 py-1 text-sm rounded-lg bg-surface-hover text-text-secondary disabled:opacity-40 hover:text-text-primary"
          >← Prev</button>
          <button
            :disabled="currentPage * 50 >= localTotal"
            @click="goPage(currentPage + 1)"
            class="px-3 py-1 text-sm rounded-lg bg-surface-hover text-text-secondary disabled:opacity-40 hover:text-text-primary"
          >Next →</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onMounted } from 'vue'
import ArticleCard from '../components/ArticleCard.vue'
import { useArticlesStore } from '../stores/articles'

const store = useArticlesStore()
const currentPage = ref(1)
const localTotal = ref(0)
const selectedDate = ref('week')
const search = ref('')
let debounceTimer = null

const dateOptions = [
  { label: 'Last 7 days', value: 'week' },
  { label: 'All time', value: 'all' }
]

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

const filters = ref({
  category: '',
  min_importance: '',
  source_type: '',
})

const hasActiveFilters = computed(() =>
  filters.value.category || filters.value.min_importance || filters.value.source_type || search.value
)

async function load() {
  const data = await store.fetchArticles({
    date: selectedDate.value,
    q: search.value,
    ...filters.value,
    page: currentPage.value,
    limit: 50
  })
  if (data) localTotal.value = data.total
}

function setDateRange(val) {
  selectedDate.value = val
  currentPage.value = 1
  load()
}

function toggleCategory(value) {
  filters.value.category = filters.value.category === value ? '' : value
  currentPage.value = 1
  load()
}

function toggleSourceType(value) {
  filters.value.source_type = filters.value.source_type === value ? '' : value
  currentPage.value = 1
  load()
}

function clearFilters() {
  filters.value = { category: '', min_importance: '', source_type: '' }
  search.value = ''
  currentPage.value = 1
  load()
}

function debouncedSearch() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    currentPage.value = 1
    load()
  }, 300)
}

function goPage(page) {
  currentPage.value = page
  load()
  window.scrollTo(0, 0)
}

onMounted(() => load())
</script>
