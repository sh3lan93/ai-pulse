<template>
  <div>
    <div class="px-6 py-4 border-b border-surface-hover bg-surface-card sticky top-0 z-10">
      <h1 class="text-lg font-semibold text-text-primary">Sources & Calibration</h1>
    </div>

    <div class="p-6 space-y-8">
      <!-- Sources section -->
      <section>
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-semibold text-text-primary">Sources</h2>
          <button
            @click="showAddForm = !showAddForm"
            class="px-3 py-1.5 text-sm bg-accent text-surface-dark rounded-lg hover:bg-accent-light transition-colors"
          >
            + Add Source
          </button>
        </div>

        <!-- Add source form -->
        <div v-if="showAddForm" class="bg-surface-card rounded-lg p-4 mb-4 border border-surface-hover">
          <h3 class="text-sm font-medium text-text-primary mb-3">New Source</h3>
          <div class="grid grid-cols-2 gap-3 mb-3">
            <input v-model="newSource.name" placeholder="Name" class="px-3 py-1.5 bg-surface-hover text-text-primary text-sm rounded border border-surface-hover focus:outline-none focus:border-accent" />
            <select v-model="newSource.type" class="px-3 py-1.5 bg-surface-hover text-text-primary text-sm rounded border border-surface-hover focus:outline-none focus:border-accent">
              <option value="rss">RSS</option>
              <option value="reddit">Reddit</option>
              <option value="github">GitHub</option>
            </select>
            <input v-model="newSource.url" placeholder="URL" class="col-span-2 px-3 py-1.5 bg-surface-hover text-text-primary text-sm rounded border border-surface-hover focus:outline-none focus:border-accent" />
          </div>
          <div class="flex items-center gap-3 mb-3">
            <label class="text-sm text-text-secondary">Noise threshold: {{ newSource.noise_threshold }}</label>
            <input type="range" v-model.number="newSource.noise_threshold" min="40" max="90" class="flex-1 accent-teal-500" />
          </div>
          <div class="flex gap-2">
            <button @click="addSource" class="px-3 py-1.5 text-sm bg-accent text-surface-dark rounded hover:bg-accent-light">Add</button>
            <button @click="showAddForm = false" class="px-3 py-1.5 text-sm text-text-secondary hover:text-text-primary">Cancel</button>
          </div>
        </div>

        <!-- Sources list -->
        <div v-if="sourcesStore.loading" class="space-y-2">
          <div v-for="i in 5" :key="i" class="h-12 bg-surface-card rounded animate-pulse"></div>
        </div>

        <div v-else-if="sourcesStore.sources.length === 0" class="text-center py-8 text-text-muted">
          No sources configured
        </div>

        <div v-else class="bg-surface-card rounded-lg overflow-hidden">
          <div class="grid grid-cols-12 gap-2 px-4 py-2 text-xs font-medium text-text-deep font-mono border-b border-surface-hover uppercase tracking-wide">
            <div class="col-span-3">Name</div>
            <div class="col-span-1">Type</div>
            <div class="col-span-2 text-center">Articles</div>
            <div class="col-span-2 text-center">Pass rate</div>
            <div class="col-span-2 text-center">Threshold</div>
            <div class="col-span-1 text-center">Active</div>
            <div class="col-span-1"></div>
          </div>

          <div
            v-for="source in sourcesStore.sources"
            :key="source.id"
            class="grid grid-cols-12 gap-2 px-4 py-3 items-center text-sm border-b border-surface-hover last:border-0 hover:bg-surface-hover"
          >
            <div class="col-span-3 text-text-primary font-medium truncate" :title="source.name">{{ source.name }}</div>
            <div class="col-span-1 text-text-muted">{{ source.type }}</div>
            <div class="col-span-2 text-center text-text-secondary">{{ source.article_count || 0 }}</div>
            <div class="col-span-2 text-center" :class="source.pass_rate > 10 ? 'text-green-400' : 'text-text-muted'">
              {{ source.pass_rate != null ? source.pass_rate + '%' : '—' }}
            </div>
            <div class="col-span-2 text-center">
              <input
                type="range"
                :value="source.noise_threshold"
                min="40" max="90"
                @change="updateThreshold(source.id, $event.target.value)"
                class="w-full accent-teal-500"
                :title="`Threshold: ${source.noise_threshold}`"
              />
            </div>
            <div class="col-span-1 text-center">
              <input
                type="checkbox"
                :checked="source.is_active"
                @change="sourcesStore.updateSource(source.id, { is_active: $event.target.checked ? 1 : 0 })"
                class="accent-teal-500"
              />
            </div>
            <div class="col-span-1 text-center">
              <button @click="deleteSource(source)" class="text-text-muted hover:text-red-400 text-sm">✕</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Calibration Stats section -->
      <section>
        <h2 class="text-base font-semibold text-text-primary mb-4">Calibration Stats</h2>

        <div v-if="calibrationStore.loading" class="space-y-2">
          <div v-for="i in 3" :key="i" class="h-8 bg-surface-card rounded animate-pulse"></div>
        </div>

        <div v-else>
          <!-- Summary stats -->
          <div class="grid grid-cols-2 gap-4 mb-6">
            <div class="bg-surface-card rounded-lg p-4">
              <div class="text-2xl font-bold text-accent-pale">{{ calibrationStore.stats.total_ratings || 0 }}</div>
              <div class="text-sm text-text-muted font-mono uppercase tracking-wide text-xs">Total ratings</div>
            </div>
            <div class="bg-surface-card rounded-lg p-4">
              <div class="text-2xl font-bold" :class="Math.abs(calibrationStore.stats.avg_delta || 0) < 1 ? 'text-green-400' : 'text-yellow-400'">
                {{ calibrationStore.stats.avg_delta != null ? (calibrationStore.stats.avg_delta > 0 ? '+' : '') + calibrationStore.stats.avg_delta : '—' }}
              </div>
              <div class="text-sm text-text-muted font-mono uppercase tracking-wide text-xs">Avg delta (you vs AI)</div>
            </div>
          </div>

          <!-- By category table -->
          <div v-if="calibrationStore.stats.by_category?.length" class="bg-surface-card rounded-lg overflow-hidden mb-6">
            <div class="px-4 py-2 border-b border-surface-hover">
              <h3 class="text-sm font-medium text-text-primary">By Category</h3>
            </div>
            <div class="divide-y divide-surface-hover">
              <div v-for="row in calibrationStore.stats.by_category" :key="row.category" class="flex items-center justify-between px-4 py-2 text-sm">
                <span class="text-text-secondary">{{ row.category }}</span>
                <span class="text-text-muted">{{ row.count }} ratings</span>
                <span :class="row.avg_delta > 0 ? 'text-green-400' : row.avg_delta < 0 ? 'text-red-400' : 'text-text-muted'">
                  {{ row.avg_delta > 0 ? '+' : '' }}{{ row.avg_delta }}
                </span>
              </div>
            </div>
          </div>

          <!-- Convergence chart (simple CSS bars) -->
          <div v-if="calibrationStore.stats.convergence?.length" class="bg-surface-card rounded-lg p-4 mb-6">
            <h3 class="text-sm font-medium text-text-primary mb-3">Calibration convergence (avg |delta|)</h3>
            <div class="flex items-end gap-1 h-20">
              <div
                v-for="point in calibrationStore.stats.convergence"
                :key="point.week"
                class="flex-1 bg-accent rounded-t transition-all"
                :style="{ height: `${Math.min(100, (point.avg_abs_delta / 4) * 100)}%` }"
                :title="`${point.week}: ${point.avg_abs_delta}`"
              />
            </div>
            <div class="flex justify-between text-xs text-text-muted mt-1">
              <span>{{ calibrationStore.stats.convergence[0]?.week }}</span>
              <span>{{ calibrationStore.stats.convergence[calibrationStore.stats.convergence.length - 1]?.week }}</span>
            </div>
          </div>

          <!-- Preference profile -->
          <div v-if="calibrationStore.profile?.summary" class="bg-surface-card rounded-lg p-4 mb-6">
            <h3 class="text-sm font-medium text-text-primary mb-2">Your preference profile</h3>
            <blockquote class="text-sm text-text-secondary italic border-l-[3px] border-accent pl-3">
              {{ calibrationStore.profile.summary }}
            </blockquote>
            <p class="text-xs text-text-muted mt-2">Based on {{ calibrationStore.profile.based_on_count }} ratings · {{ calibrationStore.profile.generated_at }}</p>
          </div>

          <!-- Recalibrate button -->
          <button
            @click="recalibrate"
            :disabled="recalibrateStatus === 'queued'"
            class="px-4 py-2 border border-accent text-accent-light text-sm rounded-lg hover:bg-accent/10 disabled:opacity-50 transition-colors"
          >
            {{ recalibrateStatus === 'queued' ? '✓ Queued' : 'Recalibrate Now' }}
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useSourcesStore } from '../stores/sources'
import { useCalibrationStore } from '../stores/calibration'

const sourcesStore = useSourcesStore()
const calibrationStore = useCalibrationStore()

const showAddForm = ref(false)
const recalibrateStatus = ref(null)

const newSource = ref({
  name: '',
  type: 'rss',
  url: '',
  noise_threshold: 60
})

async function addSource() {
  if (!newSource.value.name || !newSource.value.url) return
  try {
    await sourcesStore.createSource({ ...newSource.value })
    showAddForm.value = false
    newSource.value = { name: '', type: 'rss', url: '', noise_threshold: 60 }
  } catch {
    // Toast already shown by store — keep form open for retry
  }
}

async function updateThreshold(id, value) {
  await sourcesStore.updateSource(id, { noise_threshold: parseInt(value) })
}

async function deleteSource(source) {
  if (confirm(`Delete source "${source.name}"?`)) {
    await sourcesStore.deleteSource(source.id)
  }
}

async function recalibrate() {
  const result = await calibrationStore.triggerRecalibration()
  if (result.status === 'queued') {
    recalibrateStatus.value = 'queued'
    setTimeout(() => { recalibrateStatus.value = null }, 3000)
  }
}

onMounted(async () => {
  await Promise.all([
    sourcesStore.fetchSources(),
    calibrationStore.fetchStats(),
    calibrationStore.fetchProfile()
  ])
})
</script>
