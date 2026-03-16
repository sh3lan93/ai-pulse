<template>
  <div>
    <div class="px-6 py-4 border-b border-surface-hover bg-surface-card sticky top-0 z-10">
      <h1 class="text-lg font-semibold text-text-primary">Bookmarks</h1>
      <p class="text-sm text-text-deep font-mono">{{ store.items.length }} saved articles</p>
    </div>

    <FilterBar v-model="filters" @update:modelValue="onFilterChange" />

    <!-- Loading skeletons -->
    <div v-if="store.loading && store.items.length === 0" class="p-6 space-y-4">
      <div v-for="i in 3" :key="i" class="bg-surface-card rounded-lg p-4 animate-pulse">
        <div class="h-4 bg-surface-hover rounded w-1/4 mb-3"></div>
        <div class="h-5 bg-surface-hover rounded w-3/4 mb-2"></div>
        <div class="h-4 bg-surface-hover rounded w-full"></div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="!store.loading && store.items.length === 0" class="flex flex-col items-center justify-center py-24 text-center">
      <div class="text-4xl mb-4">🔖</div>
      <h3 class="text-text-secondary text-lg mb-2">No bookmarks yet</h3>
      <p class="text-text-muted text-sm">Click the bookmark icon on any article to save it here</p>
    </div>

    <!-- Article list -->
    <div v-else class="p-6 space-y-4">
      <ArticleCard
        v-for="article in store.items"
        :key="article.id"
        :article="article"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import ArticleCard from '../components/ArticleCard.vue'
import FilterBar from '../components/FilterBar.vue'
import { useArticlesStore } from '../stores/articles'

const store = useArticlesStore()

const filters = ref({
  q: '',
  category: '',
  min_importance: '',
  source_type: '',
  is_read: ''
})

async function load() {
  await store.fetchArticles({
    is_bookmarked: '1',
    ...filters.value,
    limit: 100
  })
}

function onFilterChange(newFilters) {
  filters.value = newFilters
  load()
}

onMounted(() => load())
</script>
