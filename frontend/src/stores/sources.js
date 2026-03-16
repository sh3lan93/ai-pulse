import { defineStore } from 'pinia'
import { useToastStore } from './toast'

export const useSourcesStore = defineStore('sources', {
  state: () => ({
    sources: [],
    loading: false
  }),
  actions: {
    async fetchSources() {
      this.loading = true
      try {
        const res = await fetch('/api/sources')
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        this.sources = await res.json()
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to load sources: ${err.message}`)
      } finally {
        this.loading = false
      }
    },
    async createSource(data) {
      try {
        const res = await fetch('/api/sources', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const source = await res.json()
        this.sources.push(source)
        return source
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to create source: ${err.message}`)
        throw err
      }
    },
    async updateSource(id, data) {
      try {
        const res = await fetch(`/api/sources/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const updated = await res.json()
        const idx = this.sources.findIndex(s => s.id === id)
        if (idx !== -1) this.sources[idx] = { ...this.sources[idx], ...updated }
        return updated
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to update source: ${err.message}`)
        throw err
      }
    },
    async deleteSource(id) {
      try {
        const res = await fetch(`/api/sources/${id}`, { method: 'DELETE' })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        this.sources = this.sources.filter(s => s.id !== id)
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to delete source: ${err.message}`)
        throw err
      }
    }
  }
})
