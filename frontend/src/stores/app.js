import { defineStore } from 'pinia'
import { useToastStore } from './toast'

export const useAppStore = defineStore('app', {
  state: () => ({
    stats: {}
  }),
  actions: {
    async fetchStats() {
      try {
        const res = await fetch('/api/stats')
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        this.stats = await res.json()
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to load stats: ${err.message}`)
      }
    }
  }
})
