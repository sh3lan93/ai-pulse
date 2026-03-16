# Open Source Readiness Assessment — AI Pulse

*Assessed: 2026-03-16*

---

## Verdict: Not yet — but close. Three blockers, a few cleanups.

---

## 🔴 Blockers (must fix before publishing)

### 1. Hardcoded secret in `docker-compose.yml`
**File:** `docker-compose.yml` lines 15 and 27
```
N8N_RUNNERS_AUTH_TOKEN=ai-pulse-runner-token-2026
```
This token is committed in plaintext and will be public the moment the repo is pushed. Anyone who clones the repo gets it.

**Fix:** Move to a `.env` file, add `.env.example` with placeholder, update `docker-compose.yml` to reference `${N8N_RUNNERS_AUTH_TOKEN}`.

---

### 2. Live SQLite database is in the repo
**Files:** `data/ai-pulse.db`, `data/ai-pulse.db-shm`, `data/ai-pulse.db-wal`

These files contain personal data: 2,470 articles, star ratings, calibration records, and the preference profile. They must never be published.

**Fix:** Add a root `.gitignore` that covers `data/*.db*`. The migration SQL files in `data/migrations/` are fine — they're the only thing contributors need to recreate the schema from scratch.

---

### 3. No root `.gitignore`
There is a `.gitignore` inside `frontend/` but nothing at the project root. Without it, `node_modules/`, `data/ai-pulse.db`, `.superpowers/`, `CLAUDE.md`, and `.env` would all be committed.

This is the root cause of blockers 1 and 2.

**Fix:** Create `.gitignore` at project root covering at minimum:
```
.env
data/*.db
data/*.db-shm
data/*.db-wal
node_modules/
.superpowers/
CLAUDE.md
```

---

## 🟡 Should fix (not dangerous, but bad for first impressions)

### 4. No root `README.md`
The design doc (`ai-pulse-design.md`) is thorough but it's a spec, not a setup guide. A contributor who clones the repo has no idea how to run it.

**Fix:** Write a concise `README.md` covering: what the project is, prerequisites (Mac + Apple Silicon, Ollama, Docker/Colima, Node 20+), setup steps, and how to run with `npm run dev`.

---

### 5. n8n workflows are not in the repo
The 4 n8n workflow JSON files live in `~/.n8n` (the Docker volume), not in the project directory. The most interesting part of the project — the LLM pipeline — is completely invisible to anyone who clones the repo.

**Fix:** Export all 4 workflows from the n8n UI (Settings → Download) and commit them to `n8n-workflows/`:
- `n8n-workflows/01-ingestion.json`
- `n8n-workflows/02-pass1-scoring.json`
- `n8n-workflows/03-pass2-analysis.json`
- `n8n-workflows/04-weekly-trends.json`

---

### 6. `.superpowers/` and `CLAUDE.md` should not be public
- `.superpowers/brainstorm/` contains internal AI session artifacts (HTML prototypes, event logs) with no value to contributors.
- `CLAUDE.md` contains your absolute machine path (`/Users/mohamedshalan/pet-projects/AI Puls/`) and is a Claude Code internal config file.

**Fix:** Add both to `.gitignore`.

---

## 🟢 Already in good shape

- `data/migrations/` — clean, well-commented SQL, exactly what contributors need to recreate the schema
- `frontend/` — no hardcoded personal data, well-structured, token-based theming
- `api/` — no credentials anywhere in the route or server code
- `docker-compose.yml` — solid starting point once the token is extracted
- `n8n-task-runners.json` — safe to publish, no sensitive data
- The blog post (`blog-post.md`) is a great companion for the repo

---

## Publish-Ready Checklist

```
[x] Create root .gitignore
      covers: .env, data/*.db*, .superpowers/, node_modules/, CLAUDE.md

[x] Extract auth token to .env
      docker-compose.yml references ${N8N_RUNNERS_AUTH_TOKEN}

[x] Add .env.example
      N8N_RUNNERS_AUTH_TOKEN=your-secret-token-here

[x] Export n8n workflows
      save to n8n-workflows/*.json (4 workflows)

[x] Write root README.md
      prerequisites, setup steps, npm run dev

[x] Add CLAUDE.md and .superpowers/ to .gitignore
```
