<template>
  <div class="flex h-screen bg-surface-dark text-text-primary overflow-hidden">
    <!-- Sidebar -->
    <aside class="w-60 flex-shrink-0 flex flex-col bg-surface-card border-r border-surface-hover">
      <!-- Logo -->
      <div class="px-4 py-5 border-b border-surface-hover">
        <span class="text-lg font-bold text-accent-pale">⚡ AI Pulse</span>
      </div>

      <!-- Nav items -->
      <nav class="flex-1 py-3 space-y-0.5 px-2">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors"
          :class="isActive(item.to)
            ? 'bg-surface-nav border-l-[3px] border-accent text-accent-pale font-bold'
            : 'text-text-muted hover:bg-surface-hover hover:text-text-primary'"
        >
          <span class="text-base" :class="isActive(item.to) ? '' : 'text-text-deep'">{{ item.icon }}</span>
          <span>{{ item.label }}</span>
          <span v-if="item.badge" class="ml-auto bg-accent text-surface-dark text-xs rounded-full px-1.5 py-0.5 min-w-5 text-center">{{ item.badge }}</span>
        </RouterLink>
      </nav>

      <!-- Footer stats -->
      <div class="px-4 py-3 border-t border-surface-hover text-xs text-text-deep font-mono">
        <div>{{ appStore.stats.sources_active || 0 }} sources</div>
        <div>{{ appStore.stats.total_articles || 0 }} articles</div>
      </div>

      <!-- Theme toggle -->
      <div class="px-4 py-3 border-t border-surface-hover">
        <button
          @click="toggle"
          class="flex items-center gap-2 text-sm text-text-deep hover:text-text-primary transition-colors w-full"
        >
          <span>{{ isDark ? '☀️' : '🌙' }}</span>
          <span>{{ isDark ? 'Light mode' : 'Dark mode' }}</span>
        </button>
      </div>
    </aside>

    <!-- Main content -->
    <main class="flex-1 overflow-y-auto">
      <router-view />
    </main>

    <!-- Error toast notifications -->
    <ErrorToast />
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { useTheme } from '../composables/useTheme'
import { useAppStore } from '../stores/app'
import { useArticlesStore } from '../stores/articles'
import ErrorToast from './ErrorToast.vue'
import { computed } from 'vue'

const route = useRoute()
const { isDark, toggle } = useTheme()
const appStore = useAppStore()
const articlesStore = useArticlesStore()

const unreadCount = computed(() => {
  return appStore.stats.total_articles ?
    (appStore.stats.total_articles - (appStore.stats.scored_articles || 0)) : 0
})

function isActive(path) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

const navItems = computed(() => [
  { to: '/', icon: '📰', label: 'Today', badge: null },
  { to: '/archive', icon: '🗂', label: 'Archive', badge: null },
  { to: '/trends', icon: '📈', label: 'Trends', badge: null },
  { to: '/bookmarks', icon: '🔖', label: 'Bookmarks', badge: null },
  { to: '/sources', icon: '⚙️', label: 'Sources', badge: null },
])
</script>
