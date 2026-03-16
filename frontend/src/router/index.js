import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', component: () => import('../views/TodayFeed.vue'), meta: { title: 'Today · AI Pulse' } },
  { path: '/archive', component: () => import('../views/Archive.vue'), meta: { title: 'Archive · AI Pulse' } },
  { path: '/trends', component: () => import('../views/Trends.vue'), meta: { title: 'Trends · AI Pulse' } },
  { path: '/bookmarks', component: () => import('../views/Bookmarks.vue'), meta: { title: 'Bookmarks · AI Pulse' } },
  { path: '/sources', component: () => import('../views/Sources.vue'), meta: { title: 'Sources · AI Pulse' } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.afterEach((to) => {
  document.title = to.meta.title || 'AI Pulse'
})

export default router
