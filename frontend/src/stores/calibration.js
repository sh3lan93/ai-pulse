import { defineStore } from 'pinia'
import { useToastStore } from './toast'

export const useCalibrationStore = defineStore('calibration', {
  state: () => ({
    stats: {},
    profile: {},
    loading: false
  }),
  actions: {
    async fetchStats() {
      this.loading = true
      try {
        const res = await fetch('/api/calibration/stats')
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        this.stats = await res.json()
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to load calibration stats: ${err.message}`)
      } finally {
        this.loading = false
      }
    },
    async fetchProfile() {
      try {
        const res = await fetch('/api/calibration/profile')
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        this.profile = await res.json()
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to load profile: ${err.message}`)
      }
    },
    async triggerRecalibration() {
      try {
        const res = await fetch('/api/calibration/profile', { method: 'POST' })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return await res.json()
      } catch (err) {
        const toastStore = useToastStore()
        toastStore.show(`Failed to trigger recalibration: ${err.message}`)
        throw err
      }
    }
  }
})
