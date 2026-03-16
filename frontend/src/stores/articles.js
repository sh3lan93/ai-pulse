import { defineStore } from 'pinia'
import { useToastStore } from './toast'

export const useArticlesStore = defineStore('articles', {
  state: () => ({
    items: [],
    loading: false,
    total: 0,
    page: 1,
    filters: {
      date: 'all',
      category: '',
      min_importance: '',
      is_read: '',
      is_bookmarked: '',
      source_type: '',
      q: ''
    }
  }),
  actions: {
    async fetchArticles(params = {}) {
      this.loading = true
      try {
        const query = new URLSearchParams()
        const merged = { ...this.filters, ...params }
        Object.entries(merged).forEach(([k, v]) => { if (v !== '' && v !== null && v !== undefined) query.set(k, v) })
        const res = await fetch(`/api/articles?${query}`)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        this.items = data.articles
        this.total = data.total
        this.page = data.page
        return data
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to load articles: ${err.message}`)
      } finally {
        this.loading = false
      }
    },
    async appendArticles(params = {}) {
      this.loading = true
      try {
        const query = new URLSearchParams()
        Object.entries(params).forEach(([k, v]) => { if (v !== '' && v !== null && v !== undefined) query.set(k, v) })
        const res = await fetch(`/api/articles?${query}`)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        this.items = [...this.items, ...data.articles]
        this.total = data.total
        this.page = data.page
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to load more articles: ${err.message}`)
      } finally {
        this.loading = false
      }
    },
    async patchArticle(id, data) {
      try {
        const res = await fetch(`/api/articles/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const updated = await res.json()
        const idx = this.items.findIndex(a => a.id === id)
        if (idx !== -1) this.items[idx] = { ...this.items[idx], ...updated }
        return updated
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to update article: ${err.message}`)
        throw err
      }
    },
    async rateArticle(id, score) {
      try {
        const res = await fetch(`/api/articles/${id}/rate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ score })
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return await res.json()
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to rate article: ${err.message}`)
        throw err
      }
    }
  }
})
