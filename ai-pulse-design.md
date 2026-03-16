# AI Pulse — Design Document

**Project:** AI Pulse — Local AI-Powered Trends Dashboard
**Author:** Mohamed (Senior Android Engineer)
**Date:** March 4, 2026
**Last Updated:** March 13, 2026
**Status:** Approved for Implementation

---

## 1. Problem Statement

Keeping up with AI trends is overwhelming. There are too many sources to monitor (Twitter/X, Reddit, GitHub, blogs, newsletters), important developments are discovered too late, and the signal-to-noise ratio is brutal. There is no centralized, personalized system to aggregate, filter, and surface what actually matters.

## 2. Solution Overview

**AI Pulse** is a fully local, self-hosted system that aggregates AI content from multiple sources, uses a two-pass Ollama LLM pipeline to filter and analyze relevance, stores everything in SQLite, and presents it through a Vue.js dashboard with scoring, categorization, weekly trend detection, and bookmarking.

### Core Principles

- **Fully local:** n8n (self-hosted), Ollama, SQLite, local web server. No cloud dependencies.
- **Personalized relevance:** Content is scored against a specific topic profile — AI dev tools, AI agents & automation, model releases, SDLC excellence with AI, context engineering, and workflow automation.
- **Tiered intelligence:** Cheap fast model for bulk filtering, heavier model only for high-signal content.
- **Read on your own schedule:** Daily batch processing, no real-time pressure.

## 3. Architecture

```
┌─────────────── Mac (Native) ───────────────┐
│                                              │
│  Ollama (Metal GPU acceleration)             │
│  ├── Mistral 7B (Pass 1: score/categorize)   │
│  └── Llama 3 8B (Pass 2: deep analysis)      │
│         ▲                                    │
│         │ http://localhost:11434              │
└─────────┼────────────────────────────────────┘
          │
          │ http://host.docker.internal:11434
          │
┌─────────┼──── Docker (Colima VM) ────────────┐
│         │                                      │
│  ┌──────┴─────────────────────────────────┐   │
│  │           n8n (Orchestrator)             │   │
│  │                                         │   │
│  │  ┌──────────┐ ┌──────────┐              │   │
│  │  │ RSS Feeds│ │  Reddit  │ (+ GitHub,   │   │
│  │  │  (News)  │ │ JSON API │  Tech Blogs) │   │
│  │  └────┬─────┘ └────┬─────┘              │   │
│  │       └──────┬──────┘                    │   │
│  │              │                           │   │
│  │        Deduplication                     │   │
│  │        (URL hash)                        │   │
│  │              │                           │   │
│  │        ┌─────▼──────┐                    │   │
│  │        │   SQLite   │ (shared volume)    │   │
│  │        └─────┬──────┘                    │   │
│  │              │                           │   │
│  │     Ollama HTTP Request ────────────────────► Ollama (native)
│  │     (via host.docker.internal)           │   │
│  │              │                           │   │
│  │        ┌─────▼──────┐                    │   │
│  │        │   SQLite   │ ◄── Enriched       │   │
│  │        └────────────┘                    │   │
│  └──────────────────────────────────────────┘   │
│                                                  │
│  ┌──────────────────────────────────────────┐   │
│  │  n8n Task Runner (sidecar)               │   │
│  │  Python & JS code execution              │   │
│  └──────────────────────────────────────────┘   │
│                                                  │
└──────────────────────────────────────────────────┘
          │
    ┌─────▼───────┐
    │  Local API   │
    │  (Express.js)│
    └──────┬───────┘
           │
    ┌──────▼───────┐
    │  Vue.js      │
    │  Dashboard   │
    │  localhost   │
    └──────────────┘
```

**Key architectural decision:** Ollama runs natively on macOS (not in Docker) because Docker on Mac cannot access Apple Silicon's Metal GPU. Running Ollama in Docker forces CPU-only inference, which is 5-10x slower. The n8n container reaches native Ollama via `host.docker.internal:11434`.

## 4. Ingestion Layer (n8n Workflows)

### Schedule

Single daily cron trigger at **6:00 AM local time**, with five parallel branches.

### Branch 1 — RSS Feeds (News & General)

- n8n built-in RSS Read node
- Sources: The Verge AI, TechCrunch AI, Ars Technica, MIT Technology Review, AI-focused newsletters (The Batch, The Rundown AI)
- Extracts: title, URL, publish date, raw content/excerpt

### Branch 2 — Reddit

- Reddit public JSON API (append `.json` to subreddit URLs, no auth required)
- Subreddits: r/MachineLearning, r/LocalLLaMA, r/androiddev
- Pre-filter: only posts with 50+ upvotes in the last 24 hours
- Extracts: title, URL, score, selftext, subreddit

### Branch 3 — GitHub

- **Trending repos:** Scrape `github.com/trending?since=daily` or use community trending API
- **Release tracking:** Watch specific repos via Atom feeds (`/releases.atom`) — n8n RSS node handles natively
- Starter watchlist: ollama, langchain, LlamaIndex, open-webui, n8n, transformers, vllm
- Extracts: repo name, description, stars, release notes
- **Rate limit note:** Unauthenticated GitHub API requests are limited to 60/hour per IP. Generate a fine-grained Personal Access Token (PAT) with read-only access and pass it in the HTTP Request node header (`Authorization: Bearer <TOKEN>`) to increase the limit to 5,000/hour.

### Branch 4 — Twitter/X

- **Primary method:** Self-hosted RSSHub (Docker container) generating RSS from Twitter accounts/searches
- **Fallback:** Skip for v1 — most viral AI tweets reach Reddit within hours
- Target accounts: AI researchers, tool maintainers, key industry voices

### Branch 5 — Tech Blogs

Four sub-categories with different signal levels:

**Company Engineering Blogs (high signal):**
- OpenAI Blog, Google AI Blog, Anthropic Research, Meta AI, Microsoft Research, DeepMind
- GitHub Blog (AI & ML), GitHub Copilot Blog
- Most have native RSS/Atom feeds (Anthropic requires community-generated feed)

**Individual Developer Blogs (high signal):**
- Simon Willison, Andrej Karpathy, Lilian Weng, Chip Huyen
- Pure RSS feeds

**Platform Blogs (high signal):**
- Hugging Face, Ollama, LangChain, n8n
- Native RSS feeds

**Community Platforms (noisy — higher filter threshold):**
- Dev.to: RSS by tag → `dev.to/feed/tag/ai`, `dev.to/feed/tag/llm`
- Medium: RSS by tag → `medium.com/feed/tag/artificial-intelligence`
- Hashnode: RSS by tag
- These sources require a **relevance score of 75+** (instead of 60+) to reach Pass 2

### Deduplication

- SHA-256 hash of each URL checked against `articles.url_hash` before insert
- `INSERT OR IGNORE` leverages the UNIQUE constraint on `url_hash` for automatic dedup

### Source Configuration

All sources are managed via the `sources` SQLite table (CRUD from dashboard). Each source has a configurable `noise_threshold` for per-source relevance tuning.

## 5. AI Processing Layer (Ollama)

### Pass 1 — Fast Filter & Categorize

**Model:** Mistral 7B (fast, low resource usage)

**Prompt template:**
```
You are an AI relevance scorer for a Software Engineer interested in:
1. AI-powered dev tools (Copilot, Cursor, Gemini CLI, Claude Code, Windsurf, etc.)
2. AI agents & automation (MCP, tool use, agentic workflows, autonomous coding agents)
3. New model releases & benchmarks (GPT, Claude, Gemini, open-source LLMs)
4. SDLC excellence with AI (testing, CI/CD, code review, QA automation, deployment)
5. Context engineering & prompt engineering (system prompts, RAG, context windows, prompt patterns)
6. AI-assisted automation (workflow automation, n8n, scripting, infrastructure as code)

Scoring guidelines:
- 80-100: Directly actionable for a hands-on engineer — new tools, releases, techniques they can use today
- 60-79: Relevant industry development — worth knowing but not immediately actionable
- 40-59: Tangentially related — general AI news with some engineering relevance
- 0-39: Not relevant — business/policy news, hype, speculation, or unrelated topics

Given this article:
Title: {title}
Source: {source_name}
Content: {raw_content}

Return ONLY valid JSON, no other text:
{"relevance_score": <0-100>, "category": "<dev-tools|agents-automation|model-releases|sdlc-ai|context-engineering|general>", "reasoning": "<one sentence explaining the score>"}
```

**Context Window Safety:** Mistral 7B and Llama 3 8B have 8K token context windows (~32K characters). Some blog posts and GitHub READMEs can easily exceed this, causing API failures or garbage output. Before every Ollama call, a Python Code node must defensively truncate `raw_content` to **3,000 characters** (~750 tokens). Combined with the prompt template (~500 tokens) and response budget, this stays well within the 8K limit. The raw_content is already capped at 5,000 characters during ingestion, but this additional truncation provides defense-in-depth for the scoring prompt.

**Thresholds:**
| Score | Action |
|-------|--------|
| 0-39 | Discarded (not stored in enriched view) |
| 40-59 | Stored as low priority, visible in archive only |
| 60+ | Promoted to Pass 2 (default threshold) |
| 75+ | Required for noisy sources (Medium, Dev.to, Hashnode) |

### Pass 2 — Deep Analysis

**Model:** Llama 3 8B

**Prompt template:**
```
You are an AI analyst writing for a Software Engineer who works on
AI-powered dev tooling, agentic workflows, context engineering,
prompt engineering, and workflow automation. He cares about practical,
engineering-focused insights he can apply immediately.

Analyze this article:
Title: {title}
Source: {source_name}
Category: {category}
Content: {raw_content}

Return ONLY valid JSON:
{
  "summary": "<2-3 sentence plain-language summary>",
  "importance": <1-5>,
  "importance_reasoning": "<why this rating>",
  "why_it_matters": "<one sentence connecting this to the reader's work>",
  "tags": ["<tag1>", "<tag2>", "<tag3>"]
}
```

### Weekly Trend Detection (Sunday evening cron)

**Model:** Llama 3 8B

Collects all articles rated 4-5 stars from the past week and sends as a batch:

```
You are a technology trend analyst. Below are the top-rated AI articles
from this week.

{batch of article summaries}

Identify 3-5 emerging patterns or trends. For each:
{
  "trends": [
    {
      "trend_name": "<short descriptive name>",
      "description": "<what is happening, 2-3 sentences>",
      "evidence_article_ids": [<list of article IDs>],
      "prediction": "<where this trend is heading>"
    }
  ]
}
```

### Concurrency & Memory Management

To prevent VRAM exhaustion (Out of Memory errors) when processing large morning batches (100+ articles), n8n workflows must explicitly route requests to Ollama sequentially:
- Use **Loop Over Items** nodes (batch size of 1) before Ollama API calls.
- Process articles sequentially rather than in parallel. Extended background processing time (e.g., 15-30 mins) is perfectly acceptable given the asynchronous reading model.

**Ollama `keep_alive` management (critical for 18 GB systems):** By default, Ollama keeps a model loaded in memory for 5 minutes after the last request. If Pass 2 (Llama 3 8B, ~6 GB) starts while Mistral 7B (~5 GB) is still loaded from Pass 1, both models occupy ~11 GB simultaneously, leaving almost no headroom for macOS, Docker, and n8n — causing aggressive swap or OOM.

- **Pass 1 requests:** Include `"keep_alive": "10m"` to keep Mistral loaded during the batch for fast sequential processing. After the loop completes, an "Unload Mistral" node sends `POST http://host.docker.internal:11434/api/generate` with `{"model": "mistral", "prompt": "", "keep_alive": 0}` to force-unload before Pass 2 begins.
- **Pass 2 requests:** Use default `keep_alive` (5 minutes) since Llama 3 8B is the last model to run and auto-unloads after inactivity.

### n8n Workflow: Ingestion (Built)

```
Schedule Trigger (6:00 AM daily)
├── Branch 1 — RSS:
│   Fetch RSS Sources (Python: SELECT from sources WHERE type='rss')
│       → Loop Over Items
│           → RSS Read (URL: {{ $json.url }})
│               → Edit Fields (add source_name, noise_threshold; keep all fields)
│                   → Insert Articles (Python: hash URL, INSERT OR IGNORE into articles)
│                       → back to Loop
│
└── Branch 2 — Reddit:
    Fetch Reddit Sources (Python: SELECT from sources WHERE type='reddit')
        → Loop Over Items
            → HTTP Request (GET {{ $json.url }}, User-Agent: AI-Pulse/1.0)
                → Edit Fields (add source_name, noise_threshold; keep all fields)
                    → Insert Reddit Articles (Python: parse data.children, INSERT OR IGNORE)
                        → back to Loop
```

### n8n Workflow: Pass 1 Scoring (Built)

```
Schedule Trigger (7:00 AM daily)
    → Fetch Unscored Articles (Python: SELECT WHERE relevance_score = 0 LIMIT 200)
        → Loop Articles (batch size: 1)
            → Prepare Prompt (Python: truncate content to 3000 chars, build JSON body with json.dumps)
                → Ollama Score Article (HTTP Request: POST http://host.docker.internal:11434/api/generate, Raw body mode)
                    → Add Article ID (Edit Fields: attach id from Prepare Prompt node)
                        → Update Article Score (Python: parse JSON response, UPDATE articles SET relevance_score, category)
                            → back to Loop
        → [done output] → Batch Summary (Python: count scored/remaining) → Unload Mistral (HTTP Request: keep_alive=0)
```

**Implementation notes:**
- The Prepare Prompt node uses Python `json.dumps()` to build the complete HTTP body, ensuring correct boolean types (`stream: false`) and proper string escaping for article content.
- The HTTP Request node uses **Raw** body mode with `Content-Type: application/json` to pass the pre-built JSON through without re-parsing.
- Parse errors set `relevance_score = 1` (not 0) so failed articles aren't re-processed on the next run.
- Ollama API endpoint: `http://host.docker.internal:11434/api/generate` (reaches native macOS Ollama from inside Docker).
- **Continue On Fail** is enabled on Ollama Score Article and Update Article Score nodes so one bad article doesn't stop the entire batch.
- Schedule runs every 4 hours during backlog clearing, then switches to daily at 7 AM.

### n8n Workflow: Pass 2 Deep Analysis (Built)

```
Schedule Trigger (every 4 hours during backlog, then daily)
    → Unload Mistral (free memory for Llama 3)
        → Fetch Promoted Articles (Python: SELECT WHERE relevance_score >= 60 AND importance IS NULL, LIMIT 100)
            → Loop Promoted Articles (batch size: 1)
                → Prepare Pass 2 Prompt (Python: truncate to 3000 chars, build JSON body with llama3:8b)
                    → Ollama Deep Analysis (HTTP Request: POST, Raw body, timeout 300000)
                        → Add Article ID (Edit Fields)
                            → Update Deep Analysis (Python: parse response, UPDATE summary, importance, why_it_matters, tags)
                                → back to Loop
            → [done] → Batch Summary → Unload Llama 3 (HTTP Request: keep_alive=0)
```

**Implementation notes:**
- Unloads Mistral before starting to ensure enough memory for Llama 3 8B on 18 GB systems.
- Pass 2 only processes articles that scored 60+ in Pass 1 and haven't been analyzed yet (`importance IS NULL`).
- Timeout set to 5 minutes (300000ms) since Llama 3 8B is slower than Mistral.
- Parse errors set `importance = 1` so failed articles aren't re-processed.
- Articles are enriched with: summary (2-3 sentences), importance (1-5 stars), why_it_matters, and auto-generated tags.

### n8n Workflow: Weekly Trend Detection (Built)

```
Schedule Trigger (Sunday 8:00 PM)
    → Free Memory (unload any loaded model)
        → Fetch Top Articles (Python: importance >= 4, last 7 days, LIMIT 40)
            → Has Articles? (IF: status == "ready")
                → [true] → Ollama Trend Analysis (HTTP Request: llama3:8b, timeout 300000)
                    → Store Weekly Trends (Python: parse trends, DELETE old week, INSERT into weekly_trends)
                        → Unload Llama 3
                → [false] → (workflow ends silently)
```

**Implementation notes:**
- Prompt includes article titles, categories, sources, importance ratings, and summaries for context.
- LLM identifies 3-5 emerging patterns with trend name, description, evidence (article IDs), and prediction.
- Old trends for the same week are deleted before inserting new ones (idempotent).
- If no articles with importance >= 4 exist for the week, the workflow exits early via the IF node.

### GitHub Ingestion (No Separate Branch Needed)

GitHub data is fully covered via RSS sources in the existing ingestion workflow:
- **Release tracking:** 12 repos tracked via GitHub Atom feeds (`/releases.atom`) — added as `type = 'rss'` sources (migration `003-seed-github-releases.sql`).
- **Trending repos:** 6 language-specific daily trending feeds from the GitHubTrendingRSS community project (migration `004-seed-github-trending.sql`).
- Both are picked up automatically by the existing RSS ingestion branch — no dedicated GitHub workflow branch was required.

## 6. Personal Calibration (Feedback Loop)

The system learns from your ratings over time, making AI scoring increasingly personalized.

### User Scoring

Every article card in the dashboard shows two scores side by side: the AI's importance rating and a clickable user rating (`AI: ★★★★☆ | You: ☆☆☆☆☆`). One click to set a 1-5 star rating. Zero friction.

### Calibration Library

Every rating is stored as a calibration record containing the article summary, category, AI score, user score, and the delta between them. Over time, this builds a profile of where the AI over-scores vs under-scores.

### Few-Shot Injection

Before each scoring run, n8n queries the calibration table for the **10 most informative examples**:

- 3-4 examples where the user scored **much higher** than AI (AI is missing what matters)
- 3-4 examples where the user scored **much lower** than AI (AI is over-valuing noise)
- 2-3 examples where scores **agreed** (anchoring correct behavior)

These are injected into both Pass 1 and Pass 2 prompts as few-shot examples:

```
Here are examples of how the user rated previous articles:

Article: "New MCP protocol enables tool chaining across agents"
Category: agents-automation
AI scored: 72 | User scored: 95 (AI undervalued this)

Article: "GPT-5 rumors and speculation roundup"
Category: model-releases
AI scored: 80 | User scored: 25 (AI overvalued this — user prefers confirmed news, not speculation)

Article: "Gemini CLI adds Jira integration"
Category: dev-tools
AI scored: 85 | User scored: 90 (AI was accurate)

Article: "How to structure system prompts for reliable JSON output"
Category: context-engineering
AI scored: 55 | User scored: 90 (AI undervalued this — user cares deeply about prompt patterns)

Use these examples to calibrate your scoring. The user prefers practical,
confirmed, engineering-focused content over hype and speculation.
```

### Preference Profile (Auto-Generated)

Every 50 ratings, a dedicated n8n workflow triggers the LLM to analyze all calibration data and produce a **preference summary** — a natural language paragraph describing the user's taste. Example output:

> "Mohamed consistently rates hands-on tool releases, context engineering techniques, and integration news highly (4-5★). He undervalues speculation, rumor roundups, and purely theoretical research. He responds strongly to anything related to MCP, CLI tooling, prompt patterns, and workflow automation. He's neutral on benchmark-only model announcements unless they have practical implications."

This preference summary is prepended to every future scoring prompt, acting as a persistent personality profile that improves even the few-shot example selection.

### Convergence Tracking

The dashboard tracks the average absolute delta between AI and user scores over time. As the system learns, this delta should decrease — a measurable signal that calibration is working.

## 7. Database Schema (SQLite)

### Write-Ahead Logging (WAL Mode)

SQLite's default journal mode locks the entire database during writes, causing `SQLITE_BUSY` errors when multiple n8n branches write concurrently (e.g., RSS and Reddit ingestion running in parallel). WAL mode allows concurrent reads and writes, eliminating this issue.

Enable once on database creation (persists permanently):
```sql
PRAGMA journal_mode=WAL;
```

### `articles` table

```sql
CREATE TABLE articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url_hash TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    source_type TEXT NOT NULL,          -- rss, reddit, github, twitter, blog
    source_name TEXT,                    -- e.g. "Simon Willison", "r/LocalLLaMA"
    raw_content TEXT,
    relevance_score INTEGER DEFAULT 0,  -- 0-100 from Pass 1
    category TEXT,                       -- dev-tools, agents-automation, model-releases, sdlc-ai, context-engineering, general
    importance INTEGER,                  -- 1-5 stars from Pass 2 (NULL if not promoted)
    summary TEXT,                        -- from Pass 2
    why_it_matters TEXT,                 -- from Pass 2
    tags TEXT,                           -- JSON array
    published_at DATETIME,
    ingested_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_read BOOLEAN DEFAULT 0,
    is_bookmarked BOOLEAN DEFAULT 0,
    bookmarked_at DATETIME
);

CREATE INDEX idx_articles_category ON articles(category);
CREATE INDEX idx_articles_importance ON articles(importance);
CREATE INDEX idx_articles_ingested ON articles(ingested_at);
CREATE INDEX idx_articles_bookmarked ON articles(is_bookmarked);
```

### `calibration` table

```sql
CREATE TABLE calibration (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER NOT NULL REFERENCES articles(id),
    ai_score INTEGER NOT NULL,           -- AI's importance rating (1-5)
    user_score INTEGER NOT NULL,          -- User's rating (1-5)
    delta INTEGER NOT NULL,               -- user_score - ai_score
    category TEXT NOT NULL,
    summary TEXT NOT NULL,                -- article summary for few-shot context
    rated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_calibration_delta ON calibration(ABS(delta) DESC);
CREATE INDEX idx_calibration_category ON calibration(category);
```

### `preference_profile` table

```sql
CREATE TABLE preference_profile (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    summary TEXT NOT NULL,                -- LLM-generated preference description
    based_on_count INTEGER NOT NULL,      -- how many ratings this was built from
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### `weekly_trends` table

```sql
CREATE TABLE weekly_trends (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    week_start DATE NOT NULL,
    trend_name TEXT NOT NULL,
    description TEXT NOT NULL,
    evidence TEXT NOT NULL,              -- JSON array of article IDs
    prediction TEXT,
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_trends_week ON weekly_trends(week_start);
```

### `sources` table

```sql
CREATE TABLE sources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,                  -- rss, reddit, github, twitter, blog
    url TEXT NOT NULL,
    noise_threshold INTEGER DEFAULT 60,  -- custom relevance cutoff
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Data Retention & Pruning

To prevent SQLite database bloat and maintain optimal query performance over time, a standalone n8n workflow or cron job will manage data pruning:
- **Schedule:** Runs weekly (e.g., Sunday morning).
- **Action:** Executes `DELETE FROM articles WHERE ingested_at < datetime('now', '-30 days') AND is_bookmarked = 0;`
- This ensures only the last 30 days of unbookmarked content is retained, while keeping calibration records and bookmarks indefinitely.

## 8. Dashboard (Vue.js)

### Tech Stack

- **Vue 3** with Composition API
- **Vite** for dev/build
- **Pinia** for state management (lightweight)
- **Tailwind CSS** for styling
- Served locally via `vite preview` or a simple static server

### Tab 1 — Today's Feed

- Article cards sorted by importance (5★ first)
- Each card: title, source badge, category pill, importance stars, summary, "why it matters" line
- **Dual score display:** `AI: ★★★★☆ | You: ☆☆☆☆☆` — clickable user stars for instant rating
- Click to expand details or open original URL in browser
- Mark as read (dims card)
- Bookmark toggle (star icon)
- Filter bar: category, source type, importance, read/unread

### Tab 2 — Archive

- Same card layout, all past articles
- Date range picker
- Full-text search across titles and summaries
- Category and source filters

### Tab 3 — Weekly Trends

- Current week's trend report displayed prominently
- Each trend as an expandable card: name, description, linked evidence articles, prediction
- Week selector dropdown to browse previous reports

### Tab 4 — Bookmarks

- All bookmarked articles, sorted by bookmark date (newest first)
- Same filter bar as Today's Feed (category, source, importance)
- Bookmarked items are excluded from any future data retention cleanup

### Tab 5 — Sources & Calibration

- List all sources with status (active/inactive)
- Per-source stats: items ingested, % that passed filtering
- Noise threshold slider (40-90) per source
- Add / remove / toggle sources
- **Calibration Stats section:**
  - Total articles rated
  - Average delta over time (convergence chart — are AI and user scores aligning?)
  - Current preference profile summary (LLM-generated)
  - "Recalibrate Now" button to force-regenerate the preference profile
- Helps tune signal quality over time

### API Layer

Thin REST API served by **Express.js** (recommended over n8n webhooks):

**Why Express.js over n8n webhooks:** n8n webhooks work for simple triggers (e.g., "Rate Article" POST) but are sluggish and clunky for serving dashboard GET requests with advanced filtering (date ranges, full-text search, pagination, multiple query parameters). A dedicated Express.js server provides direct, fast SQLite access with proper query building. It runs as a lightweight Node.js service alongside the Vue dashboard, either as a separate Docker container or a simple `node server.js` process.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/articles` | GET | List articles with filters (date, category, importance, read, bookmarked) |
| `/api/articles/:id` | PATCH | Toggle read/bookmarked status |
| `/api/articles/:id/rate` | POST | Submit user rating (1-5), creates calibration record |
| `/api/trends` | GET | List weekly trends (filterable by week) |
| `/api/sources` | GET | List all sources |
| `/api/sources` | POST | Add new source |
| `/api/sources/:id` | PATCH | Update source (threshold, active status) |
| `/api/sources/:id` | DELETE | Remove source |
| `/api/calibration/stats` | GET | Calibration stats (total ratings, avg delta, convergence data) |
| `/api/calibration/profile` | GET | Current preference profile summary |
| `/api/calibration/profile` | POST | Force-regenerate preference profile |
| `/api/stats` | GET | Dashboard stats (total items, pass rate, top sources) |

Base URL: `http://localhost:3000`

## 9. Infrastructure & Requirements

### Services

| Service | Runtime | Image / Setup | Purpose |
|---------|---------|--------------|---------|
| n8n | Docker (Colima) | `n8nio/n8n` | Workflow orchestration |
| n8n Task Runner | Docker (Colima) | `n8nio/runners` | Python & JS code execution (sidecar) |
| Ollama | **Native macOS** | `brew install ollama` or official `.app` | LLM inference with Metal GPU acceleration |
| SQLite | File-based | Shared via Docker volume mount | Data storage |
| Vue Dashboard | Native or Docker | `node:20` or static serve | Frontend UI |
| RSSHub (optional) | Docker | `diygod/rsshub` | Twitter/X RSS generation |

**Why Ollama runs natively:** Docker on Mac (via Colima or Docker Desktop) cannot pass through Apple Silicon's Metal GPU. Containerized Ollama runs on CPU only, resulting in 5-10x slower inference (~45-60s per article vs ~5-15s with GPU). Native Ollama accesses Metal directly, achieving ~30 tokens/sec on M3/M4. The n8n container communicates with native Ollama via `http://host.docker.internal:11434`.

### Docker Compose Reference

```yaml
services:
  n8n:
    image: n8nio/n8n:latest
    container_name: n8n
    restart: always
    extra_hosts:
      - "host.docker.internal:host-gateway"  # Access native Ollama
    ports:
      - "5678:5678"
      - "5679:5679"
    environment:
      - N8N_RUNNERS_ENABLED=true
      - N8N_RUNNERS_MODE=external
      - N8N_RUNNERS_BROKER_LISTEN_ADDRESS=0.0.0.0
      - N8N_RUNNERS_AUTH_TOKEN=<your-token>
    volumes:
      - ~/.n8n:/home/node/.n8n
      - ~/ai-pulse/data:/data/ai-pulse

  n8n-task-runner:
    image: n8nio/runners:latest
    container_name: n8n-task-runner
    restart: always
    extra_hosts:
      - "host.docker.internal:host-gateway"
    environment:
      - N8N_RUNNERS_AUTH_TOKEN=<your-token>
      - N8N_RUNNERS_TASK_BROKER_URI=http://n8n:5679
    volumes:
      - ~/ai-pulse/data:/data/ai-pulse
      - ~/n8n-task-runners.json:/etc/n8n-task-runners.json:ro
    depends_on:
      - n8n
```

**Note:** Ollama is NOT in docker-compose. It runs natively on macOS with `OLLAMA_METAL=1 ollama serve` or via the official Ollama app.

### Target Hardware

**Machine:** Mac with Apple Silicon (M3/M4), 18 GB unified memory

| Component | Spec | Notes |
|-----------|------|-------|
| Chip | Apple M3/M4 | Unified memory architecture — Ollama uses Metal GPU acceleration natively (not via Docker) |
| Unified Memory | 18 GB | Sufficient for 7B/8B models with headroom for Docker + n8n |
| Storage | 20 GB free minimum | ~5 GB per model + SQLite + Docker images |

### Model Selection for 18 GB

n8n runs models **sequentially** (not simultaneously), so Ollama loads/unloads between passes. Peak memory usage is one model at a time.

| Model | Role | Memory Usage | Speed on M3/M4 | Fit |
|-------|------|-------------|-----------------|-----|
| Mistral 7B | Pass 1: filter & categorize | ~5 GB | ~30-50 tokens/sec | ✅ Comfortable |
| Llama 3 8B | Pass 2: deep analysis + weekly trends | ~6 GB | ~25-40 tokens/sec | ✅ Comfortable |
| Llama 3 13B Q4 | Alternative Pass 2 (higher quality) | ~9 GB | ~15-25 tokens/sec | ⚠️ Fits but tight |
| Llama 3 70B Q4 | — | ~40 GB | — | ❌ Won't fit |

**Recommended setup:** Mistral 7B + Llama 3 8B. This leaves ~6-7 GB free for macOS, Docker, n8n, and the Vue dashboard. The personal calibration feature compensates for the smaller model size by injecting your preference data as few-shot examples, significantly improving relevance accuracy over time.

### Ollama Setup (Native macOS with Metal GPU)

```bash
# Install Ollama
brew install ollama

# Enable Metal GPU acceleration permanently
launchctl setenv OLLAMA_METAL 1
echo 'export OLLAMA_METAL=1' >> ~/.zshrc
source ~/.zshrc

# Pull models
ollama pull mistral      # Pass 1: fast filter (~5 GB)
ollama pull llama3:8b    # Pass 2: deep analysis (~6 GB)

# Start Ollama
ollama serve
```

**Verify GPU is active:**
```bash
ollama run mistral "Say hello" --verbose
ollama ps   # PROCESSOR column should show "100% GPU"
```

**Why Metal must be explicitly enabled:** The Homebrew installation of Ollama may not auto-detect Apple Silicon's Metal GPU, defaulting to CPU-only inference. Setting `OLLAMA_METAL=1` forces the Metal backend. The official `.app` from ollama.com typically handles this automatically.

### Performance Estimate

With a daily batch of ~200-400 ingested articles:

| Stage | Articles Processed | Est. Time on M3/M4 |
|-------|--------------------|---------------------|
| Pass 1 (Mistral 7B) | 200-400 items | ~5-10 minutes |
| Pass 2 (Llama 3 8B) | ~50-100 items (promoted) | ~5-15 minutes |
| Weekly Trends | ~20-40 top items | ~2-5 minutes |

Total daily processing: **~10-25 minutes**, well within a morning cron window before you start work.

### Docker & Colima Setup Notes (Lessons Learned)

**n8n v2 is distroless:** The official `n8nio/n8n` image has no package manager (`apk`, `apt-get` are both missing). Python execution requires the external task runner sidecar (`n8nio/runners`).

**Task runner config for Python:** The default `n8nio/runners` image blocks all Python stdlib imports. To enable them, create a custom `n8n-task-runners.json` with `"N8N_RUNNERS_STDLIB_ALLOW": "*"` and mount it at `/etc/n8n-task-runners.json:ro`. The environment variable `N8N_RUNNERS_STDLIB_ALLOW` is ignored due to a known bug — the config file override is the only working approach.

**Python Code node limitations:** The n8n Python runner supports only `_items` (in "Run Once for All Items" mode) and `_item` (in "Run Once for Each Item" mode). It does not support `_()`, `_input.all()`, or accessing other nodes' data directly. Items in `_items` are dictionaries with data nested under `item['json']`. Many Python builtins like `type()` are blocked in the sandbox. To pass data from other nodes into a Python Code node, use an Edit Fields node beforehand to attach the needed fields.

**Colima volume mounts:** When using Colima instead of Docker Desktop on Mac, use absolute paths for volume mounts. Relative paths (`./`) may silently fail. Spaces in directory names can also cause mount issues.

**Colima memory allocation:** Colima's default VM memory is too low for LLM workloads. Allocate at least 12 GB: `colima start --memory 12`. However, since Ollama now runs natively (not in Docker), Colima only needs enough memory for n8n and the task runner — the default is usually sufficient.

**Docker on Mac cannot access Metal GPU:** This is a fundamental limitation of Apple's Hypervisor.framework. Docker containers (via Colima or Docker Desktop) run inside a Linux VM that has no access to the Metal API. Ollama inside Docker falls back to CPU-only inference, resulting in ~45-60 seconds per article vs ~5-15 seconds with native Metal GPU. This is why Ollama must run natively on macOS.

**`host.docker.internal` on Colima:** Unlike Docker Desktop, Colima does not automatically resolve `host.docker.internal`. Add `extra_hosts: ["host.docker.internal:host-gateway"]` to each service in docker-compose.yml that needs to reach the host machine (e.g., for Ollama).

**HTTP Request body typing:** n8n's HTTP Request node "Using Fields" mode sends all values as strings, which breaks APIs that expect strict types (e.g., Ollama expects `stream: false` as boolean, not `"false"`). Solution: Build the JSON body in a Python Code node using `json.dumps()` and send it via the HTTP Request node's "Raw" body mode with `Content-Type: application/json`.

## 10. Future Enhancements (Out of Scope for v1)

- **YouTube channel tracking** — monitor AI-focused YouTube channels via RSS
- **Twitter/X native integration** — if RSSHub proves unreliable
- **Bookmark folders/tags** — organize saved items into collections
- **Email digest export** — optional weekly email summary
- **Team sharing** — share bookmarks or trend reports with teammates
- **Mobile-responsive dashboard** — optimized for phone browsing

## 11. Implementation Order (Suggested Phases)

**Phase 1 — Foundation** ✅ (Completed March 11, 2026)
- Set up Docker containers (n8n + task runner via Colima, Ollama native on macOS)
- Configured task runner with custom `n8n-task-runners.json` for Python stdlib access
- Created SQLite schema with migrations (`001-schema.sql`, `002-seed-sources.sql`, `003-seed-github-releases.sql`, `004-seed-github-trending.sql`)
- Seeded 47+ sources (RSS, Reddit, company blogs, research, community platforms, GitHub releases, GitHub trending)
- Built n8n ingestion workflow: RSS branch (26 sources) + Reddit branch (3 subreddits)
- Built n8n Pass 1 scoring workflow: Fetch unscored → Prepare Prompt (Python) → Ollama Mistral 7B (HTTP Request, Raw body) → Parse & Update SQLite
- Resolved: Docker GPU limitation (Ollama moved to native), n8n distroless image, task runner stdlib bug, Python sandbox limitations, Colima volume mounts, HTTP Request type casting

**Phase 2 — Intelligence** ✅ (Completed March 13, 2026)
- Built Pass 2 deep analysis workflow: Llama 3 8B enriches promoted articles (score 60+) with summaries, importance ratings (1-5★), "why it matters," and auto-tags
- Added GitHub release tracking: 12 repos via Atom feeds as RSS sources (migration `003-seed-github-releases.sql`)
- Added GitHub trending: 6 language-specific daily feeds via GitHubTrendingRSS community project (migration `004-seed-github-trending.sql`)
- Built weekly trend detection workflow: Sunday 8 PM cron, analyzes top-rated articles (importance 4-5★), identifies 3-5 emerging patterns with predictions
- All GitHub data flows through existing RSS ingestion — no separate branch needed
- Optimized scoring: Continue On Fail for resilience, Batch Summary nodes, scheduled every 4 hours during backlog clearing
- Total n8n workflows: 4 (Ingestion, Pass 1 Scoring, Pass 2 Deep Analysis, Weekly Trends)

**Phase 3 — Dashboard** ✅ (Completed March 14, 2026)
- Built Express.js API (`api/`) on port 3000 with `better-sqlite3` v12 (synchronous, WAL mode)
- 5 route modules: `/api/articles` (filters, pagination, bookmark, rate), `/api/trends`, `/api/sources` (CRUD + pass-rate stats), `/api/calibration` (stats, profile, recalibrate), `/api/stats`
- Scaffolded Vue 3 SPA (`frontend/`) with Vite, Tailwind CSS v3 (Slate/Indigo dark-first palette), Pinia, vue-router@4
- Vite dev proxy routes `/api` → `http://localhost:3000` (no CORS config needed)
- Theme system: `useTheme` composable — `localStorage` persistence + `prefers-color-scheme` detection, `dark` class on `<html>`
- Layout: fixed 240px left sidebar (logo, nav, source count footer, sun/moon toggle) + scrollable `<router-view>`
- Shared components: `ArticleCard` (Spotlight redesign — gradient header band, priority dot indicator, labelled Save button), `StarRating`, `FilterBar` (debounced search + selects), `ErrorToast` (Teleport, Pinia-backed, all store errors wired)
- 5 views: Today's Feed (IntersectionObserver infinite scroll), Archive (pagination + date range), Trends (`<details>` accordions + week selector), Bookmarks, Sources + Calibration Stats (convergence bar chart, preference profile, recalibrate button)
- Root `package.json` with `concurrently` — `npm run dev` starts both API (:3000) and frontend (:5173)
- ArticleCard redesigned: Spotlight layout with gradient header, glowing priority dot (indigo=4-5★, green=2-3★), `@click.stop` on interactive footer controls

**Phase 4 — Personal Calibration** (partially complete via Phase 3)
- ✅ Dual-score UI (AI score + user rating) on article cards
- ✅ Calibration API endpoints (rate, stats, profile, recalibrate)
- ✅ Calibration Stats section in Sources tab (convergence chart, preference profile)
- ⬜ Few-shot injection into Pass 1 and Pass 2 n8n prompts
- ⬜ Preference profile auto-generation n8n workflow (every 50 ratings)

**Phase 5 — Polish** (partially complete via Phase 3)
- ✅ Weekly Trends tab
- ✅ Bookmarks tab
- ✅ Source management UI with stats and noise threshold tuning
- ⬜ Testing and tuning of relevance prompts

**Phase 6 — Optional**
- Twitter/X via RSSHub
- Any v2 enhancements based on usage