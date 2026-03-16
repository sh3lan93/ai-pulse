<template>
  <div>
    <!-- Header with week chip selector -->
    <div class="px-6 py-4 border-b border-surface-hover bg-surface-card sticky top-0 z-10">
      <div class="flex items-center justify-between">
        <h1 class="text-lg font-semibold text-text-primary">Weekly Trends</h1>

        <!-- Week chips -->
        <div v-if="store.weeks.length" class="flex gap-2 flex-wrap">
          <button
            v-for="week in store.weeks"
            :key="week"
            :class="['px-3.5 py-1.5 rounded text-xs font-mono transition-colors',
              store.selectedWeek === week
                ? 'bg-accent text-surface-dark font-semibold'
                : 'border border-surface-hover text-text-muted hover:border-accent hover:text-text-primary']"
            @click="store.fetchTrends(week)"
          >
            {{ formatWeek(week) }}
          </button>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="store.loading" class="p-6 space-y-4">
      <div v-for="i in 3" :key="i" class="bg-surface-card rounded-lg p-4 animate-pulse">
        <div class="h-5 bg-surface-hover rounded w-1/2 mb-2"></div>
        <div class="h-4 bg-surface-hover rounded w-full mb-1"></div>
        <div class="h-4 bg-surface-hover rounded w-4/5"></div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="!store.loading && store.trends.length === 0" class="flex flex-col items-center justify-center py-24 text-center">
      <div class="text-4xl mb-4">📈</div>
      <h3 class="text-text-secondary text-lg mb-2">No trends detected yet</h3>
      <p class="text-text-muted text-sm">Check back after the first Sunday trend analysis run</p>
    </div>

    <!-- Trend cards — always expanded flat layout -->
    <div v-else class="p-6 space-y-4">
      <div
        v-for="trend in store.trends"
        :key="trend.id"
        class="bg-surface-card rounded-lg ring-1 ring-surface-hover p-4 space-y-3"
      >
        <h3 class="font-semibold text-text-primary">📈 {{ trend.trend_name }}</h3>
        <p class="text-sm text-text-secondary">{{ trend.description }}</p>

        <div v-if="trend.prediction" class="bg-surface-nav rounded px-3 py-2">
          <p class="text-sm text-accent-light italic">🔮 {{ trend.prediction }}</p>
        </div>

        <div v-if="trend.evidence && trend.evidence.length" class="space-y-1">
          <p class="text-xs font-semibold text-text-deep uppercase tracking-wide">Evidence</p>
          <p
            v-for="articleId in trend.evidence"
            :key="articleId"
            class="text-sm text-accent-pale hover:text-accent cursor-pointer"
          >• Article #{{ articleId }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useTrendsStore } from '../stores/trends'

const store = useTrendsStore()

function formatWeek(week) {
  return `Week of ${week}`
}

onMounted(async () => {
  await store.fetchWeeks()
  await store.fetchTrends(store.selectedWeek)
})
</script>
