# AI Pulse Dashboard — Design Brief for AI Design Agent

## Project Overview

Design a complete web dashboard for **AI Pulse** — a personal, locally-hosted AI trends intelligence tool. The dashboard is the primary way a Software Engineer consumes curated AI news, research, and tool releases that have been automatically aggregated from 47+ sources (RSS feeds, Reddit, GitHub), scored for relevance by a local LLM (Mistral 7B), and enriched with summaries and importance ratings by a second LLM (Llama 3 8B).

The dashboard should feel like a **personal AI briefing tool** — clean, information-dense but not overwhelming, optimized for scanning and quick decisions. Think of it as a blend between Feedly's card layout, Hacker News's information density, and a Bloomberg terminal's data-richness — but for one person's AI interests.

## Target User

A single Software Engineer who:
- Reads this dashboard every morning over coffee (5-15 minutes)
- Wants to quickly identify what's important and skip the noise
- Cares about: AI dev tools, agentic workflows, model releases, SDLC automation, context/prompt engineering
- Uses this on a desktop/laptop (Mac), primarily in a browser
- Values speed of scanning over visual flair

## Tech Stack (for design constraints)

- Vue 3 + Vite + Tailwind CSS
- Desktop-first (responsive mobile is a future enhancement, but design mobile-aware layouts)
- Dark mode primary, light mode secondary (user toggleable)
- Served locally at `http://localhost:5173`

## Color & Visual Language

- Dark theme as default (the user reads this in the morning, often before screens are bright)
- Accent color for high-importance items (warm amber/orange for 5★, cooling down to muted blue/gray for 1★)
- Category colors — each category should have a distinct, subtle color pill:
  - `dev-tools` → Blue
  - `agents-automation` → Purple
  - `model-releases` → Green
  - `sdlc-ai` → Teal
  - `context-engineering` → Orange
  - `general` → Gray
- Source type badges with subtle iconography: RSS icon, Reddit icon, GitHub icon
- Minimal borders, use spacing and subtle background shifts to separate sections
- Typography: monospace or semi-monospace for scores/numbers, clean sans-serif for body text

---

## Navigation

A **left sidebar** or **top tab bar** with 5 sections:

1. **Today's Feed** (default/home view) — "📡 Feed" or "Today"
2. **Archive** — "📚 Archive"
3. **Weekly Trends** — "📈 Trends"
4. **Bookmarks** — "🔖 Bookmarks"
5. **Sources & Calibration** — "⚙️ Sources"

Include a small stats bar somewhere persistent (header or sidebar footer) showing:
- Total articles today
- Articles scored today
- Highest-scoring article's title (truncated)

---

## Tab 1: Today's Feed (Main View)

This is the most important screen — the daily briefing.

### Header Area
- Date displayed prominently: "Tuesday, March 11, 2026"
- Quick stats: "127 articles ingested · 34 promoted · 12 high importance"
- A "Mark all as read" button

### Filter Bar (sticky, below header)
- **Category filter:** Multi-select chips for each category (dev-tools, agents-automation, model-releases, sdlc-ai, context-engineering, general). Show article count per category.
- **Source type filter:** RSS, Reddit, GitHub (toggle chips)
- **Importance filter:** Star rating selector (e.g., "3★ and above")
- **Read/Unread toggle:** "All" | "Unread" | "Read"
- **Sort:** "Importance (high→low)" | "Relevance Score (high→low)" | "Newest first"

### Article Cards
Each article is a card. Cards are the core UI element — design them carefully.

**Card layout (collapsed state — default):**
```
┌─────────────────────────────────────────────────────────────────┐
│ [Category Pill]  [Source Badge: RSS/Reddit/GitHub]    [⭐⭐⭐⭐☆] │
│                                                                   │
│ Article Title Goes Here (truncated to 2 lines max)                │
│                                                                   │
│ Source: Simon Willison · Relevance: 87/100 · 2 hours ago          │
│                                                                   │
│ AI summary: 2-3 sentence summary from Pass 2 appears here,       │
│ giving the reader enough context to decide whether to read more.  │
│                                                                   │
│ 💡 Why it matters: One sentence connecting to the reader's work.  │
│                                                                   │
│ [Tag1] [Tag2] [Tag3]                                              │
│                                                           │
│ ── Dual Score ──────────────────────────────────────────────────  │
│ AI: ★★★★☆  │  You: ☆☆☆☆☆ (clickable)                            │
│                                                                   │
│ [🔖 Bookmark]  [✓ Mark Read]  [🔗 Open Original]                 │
└─────────────────────────────────────────────────────────────────┘
```

**Card elements explained:**
- **Category pill:** Colored badge (e.g., blue "dev-tools", purple "agents-automation")
- **Source badge:** Small icon + text showing where this came from (e.g., Reddit icon + "r/LocalLLaMA", RSS icon + "The Verge AI", GitHub icon + "Ollama Releases")
- **Importance stars:** 1-5 filled stars (from Pass 2 deep analysis). This is the AI's rating.
- **Title:** Bold, clickable. Clicking opens the original URL in a new tab.
- **Metadata line:** Source name, relevance score (0-100 from Pass 1), relative time
- **Summary:** 2-3 sentence AI-generated summary (from Pass 2). Show in slightly muted text.
- **Why it matters:** Highlighted line (subtle background or left border accent) — one sentence explaining relevance to the reader's work. From Pass 2.
- **Tags:** Small pills auto-generated by Pass 2 (e.g., "MCP", "Claude Code", "testing")
- **Dual score display:** Two side-by-side star ratings:
  - "AI: ★★★★☆" — the AI's importance rating (read-only)
  - "You: ☆☆☆☆☆" — the user's rating (clickable, 1-5 stars). This is for the personal calibration/feedback loop feature.
- **Action buttons:** Bookmark toggle, Mark as read, Open original URL

**Card states:**
- **Unread:** Full opacity, subtle left border accent
- **Read:** Dimmed/reduced opacity, no left border accent
- **Bookmarked:** Small bookmark icon in the top-right corner of the card
- **High importance (4-5★):** Subtle warm glow or left border in amber
- **Low importance (1-2★):** Muted appearance

**Card interaction:**
- Click title → opens original article in new tab
- Click anywhere else on card → expands to show full details (raw content excerpt if available)
- Click user stars → instantly submits rating (no confirmation needed)
- Click bookmark icon → toggles bookmark state
- Click "Mark Read" → dims the card

### Empty States
- "No articles match your filters" — with a button to reset filters
- "No new articles today" — with info about when next ingestion runs
- "Scoring in progress..." — when articles exist but haven't been scored yet

---

## Tab 2: Archive

Same card layout as Today's Feed, but for all past articles (not just today).

### Additional controls:
- **Date range picker:** Start date and end date selector. Presets: "Last 7 days", "Last 30 days", "This month"
- **Full-text search:** Search bar that searches across titles and summaries
- **All the same filters** as Today's Feed (category, source, importance, read/unread)
- **Pagination or infinite scroll** for large result sets

### Key difference from Today's Feed:
- No "Mark all as read" button
- Search bar is more prominent
- Results sorted by date (newest first) by default

---

## Tab 3: Weekly Trends

Displays the AI-generated weekly trend analysis.

### Layout:
- **Week selector:** Dropdown or horizontal week scroller at the top showing "Week of March 10, 2026", "Week of March 3, 2026", etc.
- **Current week's trends displayed prominently**

### Trend Card:
```
┌─────────────────────────────────────────────────────────────────┐
│ 📈 Trend #1: MCP Adoption Accelerating                         │
│                                                                   │
│ Description: 2-3 sentence explanation of what's happening in     │
│ this trend area, synthesized from multiple articles this week.    │
│                                                                   │
│ 🔮 Prediction: Where this trend is heading in the coming weeks.  │
│                                                                   │
│ Evidence (4 articles):                                            │
│   • Article title 1 (clickable → opens article detail)           │
│   • Article title 2                                               │
│   • Article title 3                                               │
│   • Article title 4                                               │
└─────────────────────────────────────────────────────────────────┘
```

### Trend card elements:
- **Trend name:** Bold, descriptive short name
- **Description:** 2-3 sentence synthesis
- **Prediction:** Forward-looking statement, visually distinct (e.g., italic or different background)
- **Evidence articles:** List of linked articles that support this trend. Clicking an article shows its full card or navigates to it in the archive.

### Empty state:
- "No trend analysis available for this week yet. The analysis runs every Sunday evening."
- If there are no weeks available: "Weekly trends will appear after your first week of collecting articles."

---

## Tab 4: Bookmarks

A saved/favorites collection.

### Layout:
- Same card layout as Today's Feed
- Sorted by bookmark date (newest bookmarked first)
- Same filter bar (category, source, importance)
- **No date range picker** (bookmarks are timeless)
- Ability to unbookmark directly from this view

### Empty state:
- "No bookmarked articles yet. Bookmark articles from the Feed or Archive to save them here."

---

## Tab 5: Sources & Calibration

This is the settings/configuration view. It has two sections.

### Section A: Source Management

A **table/list view** of all configured sources:

```
┌──────────────────────────────────────────────────────────────────────┐
│ Source Name         │ Type   │ Status  │ Ingested │ Pass Rate │ Threshold │
│─────────────────────┼────────┼─────────┼──────────┼───────────┼───────────│
│ The Verge AI        │ RSS    │ 🟢 Active│ 342     │ 23%       │ [===60==] │
│ r/MachineLearning   │ Reddit │ 🟢 Active│ 156     │ 45%       │ [===60==] │
│ Dev.to AI           │ RSS    │ 🟢 Active│ 892     │ 8%        │ [===75==] │
│ Simon Willison      │ RSS    │ 🟢 Active│ 67      │ 78%       │ [===50==] │
│ Ollama Releases     │ RSS    │ 🟢 Active│ 23      │ 91%       │ [===50==] │
│ GitHub Trending     │ RSS    │ 🔴 Off   │ 0       │ —         │ [===70==] │
└──────────────────────────────────────────────────────────────────────┘
```

**Per-source controls:**
- **Active/Inactive toggle:** Green dot for active, red for disabled. Click to toggle.
- **Noise threshold slider:** Adjustable 40-90 range. Shows current value. This controls the minimum relevance score for articles from this source to be promoted to Pass 2.
- **Stats:** Total items ingested, percentage that passed the relevance threshold ("pass rate")
- **Delete button:** Remove a source (with confirmation)

**Add source form:**
- Fields: Name, Type (dropdown: RSS/Reddit/GitHub), URL, Noise Threshold (slider, default 60)
- "Add Source" button

### Section B: Calibration Stats

This section shows how well the AI scoring aligns with the user's preferences over time.

**Key metrics (displayed as cards or stat blocks):**
- **Total articles rated:** Count of user ratings
- **Average delta:** Average absolute difference between AI score and user score. Lower is better. Show trend over time.
- **Convergence chart:** A line chart showing the average delta over time (by week). The line should trend downward as the AI learns from user feedback.

**Preference profile:**
- Display the current LLM-generated preference summary in a styled quote block. Example:
  > "Mohamed consistently rates hands-on tool releases, context engineering techniques, and integration news highly (4-5★). He undervalues speculation, rumor roundups, and purely theoretical research."
- Show "Based on X ratings" below the quote
- "Recalibrate Now" button to force-regenerate the preference profile

**Rating history (optional, compact):**
- A small table or list of recent user ratings showing: Article title, AI score, User score, Delta
- Helps the user see where they're disagreeing with the AI

### Empty states:
- Sources: "No sources configured" (shouldn't happen, but handle it)
- Calibration: "No ratings yet. Rate articles in the Feed to start training the AI to match your preferences."

---

## Global UI Elements

### Header/Top Bar
- **AI Pulse** logo/wordmark (left)
- **Dark/Light mode toggle** (right)
- **Last updated:** "Data as of 6:00 AM today" (right, subtle)

### Toast Notifications
- When user rates an article: "Rating saved ★★★★☆"
- When user bookmarks: "Article bookmarked"
- When user marks as read: no toast (silent)

### Loading States
- Skeleton cards while data loads
- Spinner on individual actions (rating, bookmarking)

### Error States
- "Unable to connect to the API. Is the server running?" — with retry button
- "Failed to load articles" — with retry button

---

## Responsive Considerations

- **Primary target:** Desktop/laptop (1280px+)
- **Tablet:** Cards stack to single column, sidebar collapses to hamburger menu
- **Mobile (future):** Not required for v1, but design layouts that could gracefully degrade

---

## Data Model Reference (for realistic mock data)

### Article fields available:
- `id`: integer
- `title`: string (up to 500 chars)
- `url`: string (original article URL)
- `source_type`: "rss" | "reddit" | "github"
- `source_name`: string (e.g., "The Verge AI", "r/LocalLLaMA", "Ollama Releases")
- `relevance_score`: integer 0-100 (from Pass 1 — how relevant to the user's interests)
- `category`: "dev-tools" | "agents-automation" | "model-releases" | "sdlc-ai" | "context-engineering" | "general"
- `importance`: integer 1-5 (from Pass 2 — how important/actionable)
- `summary`: string (2-3 sentence AI summary)
- `why_it_matters`: string (one sentence connecting to user's work)
- `tags`: JSON array of strings (e.g., ["MCP", "Claude Code", "testing"])
- `published_at`: datetime
- `ingested_at`: datetime
- `is_read`: boolean
- `is_bookmarked`: boolean

### Weekly trends fields:
- `trend_name`: string
- `description`: string (2-3 sentences)
- `evidence`: array of article IDs
- `prediction`: string (future outlook)
- `week_start`: date

### Source fields:
- `name`: string
- `type`: "rss" | "reddit" | "github"
- `url`: string
- `noise_threshold`: integer 40-90
- `is_active`: boolean

### Calibration fields:
- `ai_score`: integer 1-5
- `user_score`: integer 1-5
- `delta`: integer (user_score - ai_score)
- `category`: string
- `rated_at`: datetime

---

## Design Deliverables Requested

1. **All 5 tab views** in their primary states (with realistic mock data)
2. **Article card** in all states: unread, read, bookmarked, high-importance, expanded
3. **Empty states** for each tab
4. **Dark mode** (primary) and **light mode** variants
5. **Filter bar** in active state with selections applied
6. **Source management:** table view + add source form
7. **Calibration section:** metrics, convergence chart, preference profile
8. **Responsive variants:** Desktop (1280px+) and tablet (768px)
9. **Component library:** Buttons, pills, cards, star ratings, sliders, toggles, search bar, date picker

---

## Design Principles

1. **Scannable:** The user should be able to identify the 3-5 most important articles within 10 seconds of opening the dashboard
2. **Information-dense but not cluttered:** Show all key data points without visual noise
3. **Progressive disclosure:** Show summary by default, expand for details
4. **Consistent visual hierarchy:** Importance stars > title > summary > metadata > tags
5. **Fast interactions:** One-click bookmark, one-click rating, one-click mark as read
6. **Calm aesthetics:** This is a daily tool, not a marketing page. Muted colors, subtle accents, no animations that distract from content