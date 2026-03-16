<template>
  <Teleport to="body">
    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toastStore.toasts"
          :key="toast.id"
          class="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium pointer-events-auto shadow-lg max-w-sm cursor-pointer"
          :class="{
            'bg-red-900 border border-red-700 text-red-100': toast.type === 'error',
            'bg-green-900 border border-green-700 text-green-100': toast.type === 'success',
            'bg-slate-700 border border-slate-600 text-slate-100': toast.type === 'info'
          }"
          @click="toastStore.dismiss(toast.id)"
        >
          <span>{{ toast.type === 'error' ? '⚠️' : toast.type === 'success' ? '✓' : 'ℹ' }}</span>
          <span>{{ toast.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
import { useToastStore } from '../stores/toast'
const toastStore = useToastStore()
</script>

<style scoped>
.toast-enter-active, .toast-leave-active {
  transition: all 0.3s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
