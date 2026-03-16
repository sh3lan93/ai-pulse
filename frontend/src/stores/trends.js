import { defineStore } from 'pinia'
import { useToastStore } from './toast'

export const useTrendsStore = defineStore('trends', {
  state: () => ({
    trends: [],
    weeks: [],
    selectedWeek: null,
    loading: false
  }),
  actions: {
    async fetchTrends(week) {
      this.loading = true
      try {
        const url = week ? `/api/trends?week=${week}` : '/api/trends'
        const res = await fetch(url)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        this.trends = await res.json()
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to load trends: ${err.message}`)
      } finally {
        this.loading = false
      }
    },
    async fetchWeeks() {
      try {
        const res = await fetch('/api/trends/weeks')
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        this.weeks = data.weeks || []
        if (this.weeks.length && !this.selectedWeek) {
          this.selectedWeek = this.weeks[0]
        }
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to load weeks: ${err.message}`)
      }
    }
  }
})
