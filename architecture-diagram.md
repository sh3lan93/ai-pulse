# AI Pulse — Architecture Flow

```mermaid
flowchart TD
    subgraph SOURCES["📡 Sources  (47+)"]
        RSS["🗞️ RSS Feeds<br/>OpenAI · Anthropic · HF<br/>Simon Willison · arXiv…"]
        REDDIT["💬 Reddit<br/>r/MachineLearning<br/>r/LocalLLaMA"]
        GITHUB["🐙 GitHub<br/>Release Atoms<br/>Trending Repos"]
    end

    subgraph INGEST["⚙️ n8n  (6 AM daily)"]
        direction TB
        DEDUP["🔁 Deduplicate<br/>SHA-256 URL hash"]
    end

    subgraph DB["🗄️ SQLite"]
        RAW["raw articles<br/>~200–400 / day"]
    end

    subgraph PASS1["🤖 Pass 1  (Mistral 7B)"]
        SCORE["Score 0–100<br/>Categorize<br/>~5–15s / article"]
        GATE{"> 60?"}
    end

    subgraph PASS2["🧠 Pass 2  (Llama 3 8B)"]
        ENRICH["Summary<br/>Importance ★1–5<br/>Why it matters<br/>~30–60s / article"]
    end

    subgraph WEEKLY["📅 Weekly  (Sunday 8 PM)"]
        TRENDS["Trend Detection<br/>3–5 patterns<br/>+ predictions"]
    end

    subgraph DASH["🖥️ Dashboard  (Vue 3)"]
        FEED["Today's Feed"]
        ARCHIVE["Archive"]
        TRENDSVIEW["Weekly Trends"]
        BOOKMARKS["Bookmarks"]
        SOURCES_TAB["Sources &<br/>Calibration"]
    end

    RSS --> INGEST
    REDDIT --> INGEST
    GITHUB --> INGEST

    INGEST --> DEDUP
    DEDUP --> DB

    DB --> SCORE
    SCORE --> GATE
    GATE -- "❌ < 60<br/>stored, not promoted" --> DB
    GATE -- "✅ promoted" --> ENRICH
    ENRICH --> DB

    DB --> TRENDS
    TRENDS --> DB

    DB --> FEED
    DB --> ARCHIVE
    DB --> TRENDSVIEW
    DB --> BOOKMARKS
    DB --> SOURCES_TAB

    style SOURCES fill:#0D1B2A,stroke:#2A3B52,color:#778DA9
    style INGEST fill:#0F2537,stroke:#2A3B52,color:#778DA9
    style DB fill:#162032,stroke:#5BC0BE,color:#A8E6E4
    style PASS1 fill:#0F2537,stroke:#2A3B52,color:#778DA9
    style PASS2 fill:#0F2537,stroke:#2A3B52,color:#778DA9
    style WEEKLY fill:#0F2537,stroke:#2A3B52,color:#778DA9
    style DASH fill:#1B263B,stroke:#5BC0BE,color:#A8E6E4
```

---

**Reading the diagram:**

- Every morning at 6 AM, n8n pulls from all sources and deduplicates by URL hash
- Pass 1 (fast, cheap Mistral 7B) scores every article — only 60+ scores get promoted
- Pass 2 (slower Llama 3 8B) deeply enriches the promoted subset with summaries, importance ratings, and a "why it matters" sentence
- SQLite is the single source of truth — both the pipeline and the dashboard talk only to it
- Sunday evenings, the weekly trend detection pass runs across the week's top-rated articles
- The Vue dashboard reads everything from SQLite via a local Express.js API
