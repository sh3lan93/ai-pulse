<template>
  <AppLayout />
</template>

<script setup>
import { onMounted } from 'vue'
import AppLayout from './components/AppLayout.vue'
import { useTheme } from './composables/useTheme'
import { useAppStore } from './stores/app'

const { init } = useTheme()
const appStore = useAppStore()

onMounted(() => {
  init()
  appStore.fetchStats()
})
</script>
