# Article Card Redesign Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `ArticleCard.vue` from a flat bordered card into a Spotlight layout with a gradient header band, priority dot indicator, and a labelled Save button — improving visual hierarchy and personality.

**Architecture:** Two-file change. First extend the Tailwind palette with a `surface.header` token (`#1e1b4b`), then rewrite the card into three explicit zones: gradient header (category + importance + title), body (why it matters → summary → tags), footer (AI rating · user rating · save button).

**Tech Stack:** Vue 3 Composition API, Tailwind CSS v3, Pinia (`useArticlesStore`)

**Spec:** `docs/superpowers/specs/2026-03-14-article-card-redesign.md`

---

## Chunk 1: Tailwind token + ArticleCard rewrite

### Task 1: Add `surface.header` Tailwind colour token

**Files:**
- Modify: `frontend/tailwind.config.js`

- [ ] **Step 1: Add the token**

In `frontend/tailwind.config.js`, add `header: '#1e1b4b'` to the `surface` block:

```js
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        surface: {
          dark: '#0f172a',
          card: '#1e293b',
          hover: '#334155',
          header: '#1e1b4b'   // ← new
        },
        accent: {
          DEFAULT: '#6366f1',
          light: '#818cf8'
        },
        text: {
          primary: '#f1f5f9',
          secondary: '#94a3b8',
          muted: '#475569'
        }
      }
    }
  },
  plugins: []
}
```

- [ ] **Step 2: Verify build still passes**

```bash
cd "/Users/mohamedshalan/pet-projects/AI Puls/frontend"
npx vite build --mode development 2>&1 | tail -5
```

Expected: `✓ built in ...ms` with no errors.

---

### Task 2: Rewrite `ArticleCard.vue`

**Files:**
- Modify: `frontend/src/components/ArticleCard.vue`

- [ ] **Step 1: Replace the entire file with the new implementation**

```vue
<template>
  <div
    :class="[
      'bg-surface-card rounded-lg border-l-4 hover:bg-surface-hover transition-colors cursor-pointer overflow-hidden',
      categoryBorderColor
    ]"
    @click="openArticle"
  >
    <!-- Zone 1: Header (gradient band) -->
    <div
      :class="[
        'bg-gradient-to-br from-[#1e1b4b] to-surface-card px-4 pt-3 pb-3 border-b border-slate-700',
        article.is_read ? 'opacity-60' : ''
      ]"
    >
      <!-- Top row: category pill + importance indicator -->
      <div class="flex items-center justify-between mb-2">
        <span :class="['text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full', categoryPillClass]">
          {{ article.category || 'general' }}
        </span>

        <div v-if="importanceInfo" class="flex items-center gap-1.5">
          <span :class="['w-2 h-2 rounded-full flex-shrink-0', importanceInfo.dotClass]" />
          <span class="text-xs text-text-muted">{{ importanceInfo.label }}</span>
        </div>
      </div>

      <!-- Title -->
      <h3 class="text-base font-bold text-text-primary leading-snug">{{ article.title }}</h3>
    </div>

    <!-- Zone 2: Body -->
    <div :class="['px-4 py-3', article.is_read ? 'opacity-60' : '']">
      <!-- Why it matters -->
      <p v-if="article.why_it_matters" class="text-sm text-accent-light italic mb-2">
        <span class="text-accent not-italic mr-1">→</span>{{ article.why_it_matters }}
      </p>

      <!-- Summary -->
      <p v-if="article.summary" class="text-sm text-text-secondary leading-relaxed mb-2">
        {{ article.summary }}
      </p>

      <!-- Tags -->
      <div v-if="article.tags && article.tags.length" class="flex flex-wrap gap-1 mb-2">
        <span
          v-for="tag in article.tags"
          :key="tag"
          class="text-xs bg-surface-dark text-text-muted px-2 py-0.5 rounded"
        >{{ tag }}</span>
      </div>
    </div>

    <!-- Zone 3: Footer -->
    <div class="flex items-center justify-between px-4 py-2 border-t border-slate-700">
      <!-- Left: source · time -->
      <span class="text-xs text-text-muted truncate mr-3">
        {{ [article.source_name, relativeTime].filter(Boolean).join(' · ') }}
      </span>

      <!-- Right: AI rating + user rating + save button -->
      <div class="flex items-center gap-3 flex-shrink-0">
        <!-- AI stars (readonly) -->
        <div class="flex items-center gap-1 text-xs text-text-muted">
          <span>AI:</span>
          <StarRating :value="article.importance || 0" :readonly="true" />
        </div>

        <!-- User stars (interactive, stops card click) -->
        <div class="flex items-center gap-1 text-xs text-text-muted" @click.stop>
          <span>You:</span>
          <StarRating :value="userScore" @update:value="rateArticle" />
        </div>

        <!-- Save button (stops card click, disabled while pending) -->
        <button
          @click.stop="toggleBookmark"
          :disabled="bookmarkPending"
          :class="[
            'flex items-center gap-1 text-xs px-2 py-1 rounded transition-colors',
            article.is_bookmarked
              ? 'text-yellow-400 bg-yellow-400/10 hover:bg-yellow-400/20'
              : 'text-text-muted bg-surface-hover hover:text-text-secondary',
            bookmarkPending ? 'opacity-50 cursor-not-allowed' : ''
          ]"
        >
          <span>{{ article.is_bookmarked ? '🔖' : '☆' }}</span>
          <span>{{ article.is_bookmarked ? 'Saved' : 'Save' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import StarRating from './StarRating.vue'
import { useArticlesStore } from '../stores/articles'

const props = defineProps({
  article: { type: Object, required: true }
})

const emit = defineEmits(['rated'])
const articlesStore = useArticlesStore()
const userScore = ref(0)
const bookmarkPending = ref(false)

function openArticle() {
  if (props.article.url) {
    window.open(props.article.url, '_blank', 'noopener noreferrer')
  }
  if (!props.article.is_read) {
    articlesStore.patchArticle(props.article.id, { is_read: true })
  }
}

async function toggleBookmark() {
  if (bookmarkPending.value) return
  bookmarkPending.value = true
  try {
    await articlesStore.patchArticle(props.article.id, {
      is_bookmarked: !props.article.is_bookmarked
    })
  } finally {
    bookmarkPending.value = false
  }
}

async function rateArticle(score) {
  userScore.value = score
  await articlesStore.rateArticle(props.article.id, score)
  emit('rated', { id: props.article.id, score })
}

// Relative time from ingested_at
const relativeTime = computed(() => {
  if (!props.article.ingested_at) return ''
  const diff = Math.floor((Date.now() - new Date(props.article.ingested_at)) / 60000)
  if (diff < 60) return `${diff}m`
  if (diff < 1440) return `${Math.floor(diff / 60)}h`
  return `${Math.floor(diff / 1440)}d`
})

// Importance dot: indigo for 4-5, green for 2-3, nothing for 0-1/null
const importanceInfo = computed(() => {
  const v = props.article.importance
  if (v >= 4) return { dotClass: 'bg-indigo-500 shadow-[0_0_6px_rgba(99,102,241,0.6)]', label: 'High priority' }
  if (v >= 2) return { dotClass: 'bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.6)]', label: 'Notable' }
  return null
})

// Left border colour by category
const categoryBorderColor = computed(() => ({
  'dev-tools': 'border-green-500',
  'agents': 'border-indigo-500',
  'model-releases': 'border-orange-500',
  'sdlc-ai': 'border-yellow-500',
  'context-engineering': 'border-blue-500',
  'general': 'border-slate-500'
})[props.article.category] || 'border-slate-500')

// Category pill colour
const categoryPillClass = computed(() => ({
  'dev-tools': 'bg-green-900/50 text-green-400',
  'agents': 'bg-indigo-900/50 text-indigo-400',
  'model-releases': 'bg-orange-900/50 text-orange-400',
  'sdlc-ai': 'bg-yellow-900/50 text-yellow-400',
  'context-engineering': 'bg-blue-900/50 text-blue-400',
  'general': 'bg-slate-700 text-slate-400'
})[props.article.category] || 'bg-slate-700 text-slate-400')
</script>
```

- [ ] **Step 2: Verify the build passes**

```bash
cd "/Users/mohamedshalan/pet-projects/AI Puls/frontend"
npx vite build --mode development 2>&1 | tail -8
```

Expected: `✓ built in ...ms` with no errors. The `ArticleCard` chunk will appear in the output.

- [ ] **Step 3: Smoke-test visually**

Start the dev servers and open the app:

```bash
# Terminal 1 — API
cd "/Users/mohamedshalan/pet-projects/AI Puls/api"
node server.js

# Terminal 2 — Frontend
cd "/Users/mohamedshalan/pet-projects/AI Puls/frontend"
npx vite
```

Open `http://localhost:5173`. Navigate to Today's Feed. Verify:
- [ ] Cards have a gradient header band (dark navy → slate)
- [ ] High-importance articles (4–5 ★) show an indigo glowing dot + "High priority"
- [ ] Medium articles (2–3 ★) show a green dot + "Notable"
- [ ] Low/unscored articles show no dot
- [ ] Title is large and bold inside the header band
- [ ] "Why it matters" appears as italic indigo text with `→` prefix
- [ ] Footer shows `AI: ★★★☆☆` + `You: ☆☆☆☆☆` + `☆ Save` button
- [ ] Clicking `☆ Save` saves the article and changes to `🔖 Saved` without opening the article
- [ ] Clicking the star rating in "You:" does not open the article
- [ ] Read articles are dimmed (opacity-60 on header + body zones)
- [ ] Clicking anywhere else on the card opens the article URL
