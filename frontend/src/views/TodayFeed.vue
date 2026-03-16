<template>
  <div>
    <!-- Header -->
    <div class="px-6 py-4 border-b border-surface-hover bg-surface-card flex items-center justify-between sticky top-0 z-10">
      <div>
        <h1 class="text-lg font-semibold text-text-primary">Today's Feed</h1>
        <p class="text-sm text-text-deep font-mono">{{ todayCount }} articles · {{ unreadCount }} unread</p>
      </div>
    </div>

    <!-- Filter bar -->
    <FilterBar v-model="filters" :showUnread="true" @update:modelValue="onFilterChange" />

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
      <div class="text-4xl mb-4">📭</div>
      <h3 class="text-text-secondary text-lg mb-2">No articles today</h3>
      <p class="text-text-muted text-sm">Check back after the ingestion workflow runs</p>
    </div>

    <!-- Article list -->
    <div v-else class="p-6 space-y-4">
      <ArticleCard
        v-for="article in store.items"
        :key="article.id"
        :article="article"
      />

      <!-- Load more trigger -->
      <div ref="loadMoreTrigger" class="h-4" />

      <!-- Loading more indicator -->
      <div v-if="store.loading && store.items.length > 0" class="flex justify-center py-4">
        <div class="text-text-muted text-sm">Loading more...</div>
      </div>

      <!-- End of list -->
      <div v-if="!hasMore && store.items.length > 0" class="text-center text-text-muted text-sm py-4">
        All {{ store.total }} articles loaded
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import ArticleCard from '../components/ArticleCard.vue'
import FilterBar from '../components/FilterBar.vue'
import { useArticlesStore } from '../stores/articles'

const store = useArticlesStore()
const loadMoreTrigger = ref(null)
let observer = null
let currentPage = 1

const filters = ref({
  q: '',
  category: '',
  min_importance: '2',
  source_type: '',
  is_read: ''
})

const todayCount = computed(() => store.total)
const unreadCount = computed(() => store.items.filter(a => !a.is_read).length)
const hasMore = computed(() => store.items.length < store.total)

async function load(reset = false) {
  if (reset) {
    currentPage = 1
    store.items = []
  }
  await store.fetchArticles({
    date: 'today',
    ...filters.value,
    page: currentPage,
    limit: 20
  })
}

function onFilterChange(newFilters) {
  filters.value = newFilters
  load(true)
}

async function loadMore() {
  if (store.loading || !hasMore.value) return
  currentPage++
  await store.appendArticles({
    date: 'today',
    ...filters.value,
    page: currentPage,
    limit: 20
  })
}

onMounted(() => {
  load(true)
  observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) loadMore()
  }, { threshold: 0.1 })
  if (loadMoreTrigger.value) observer.observe(loadMoreTrigger.value)
})

onUnmounted(() => {
  if (observer) observer.disconnect()
})
</script>
