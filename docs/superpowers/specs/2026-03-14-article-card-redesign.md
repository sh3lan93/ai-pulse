# ArticleCard Redesign — Spec

**Date:** 2026-03-14
**Status:** Approved
**Component:** `frontend/src/components/ArticleCard.vue`

## Problem

The current card has two issues:
- **Weak visual hierarchy** — title doesn't dominate; metadata, summary, and actions compete equally for attention
- **Generic appearance** — flat card with a left border, no sense of structure or brand personality

## Design Decisions

### Direction: Spotlight

Three-zone layout with a gradient header band that frames the title and gives it maximum visual weight.

### Tailwind config addition

Add `surface-header: '#1e1b4b'` to the `colors.surface` block in `tailwind.config.js` so the gradient can be expressed as a Tailwind arbitrary-value class rather than an inline style:

```js
surface: {
  dark: '#0f172a',
  card: '#1e293b',
  hover: '#334155',
  header: '#1e1b4b'   // ← add this
}
```

The header gradient is then: `bg-gradient-to-br from-[#1e1b4b] to-surface-card`
(Tailwind's `bg-gradient-to-br` is sufficiently close to 135° — no inline style needed.)

### Zone 1 — Header (gradient band)

- Background: `bg-gradient-to-br from-[#1e1b4b] to-surface-card`
- Hover treatment: the root card element keeps `hover:bg-surface-hover`, which tints zones 2 & 3. Zone 1's gradient is intentionally fixed — it does not shift on hover.
- Top row: `[category pill]` left · `[● importance label]` right
- Title: `text-base font-bold text-text-primary leading-snug` (size increased from current `font-semibold` base)
- Separated from body by `border-b border-slate-700`

**Importance indicator:**

| `article.importance` | Dot colour | Label |
|---|---|---|
| 4 or 5 | Indigo glow `#6366f1` | "High priority" |
| 2 or 3 | Green glow `#22c55e` | "Notable" |
| 0, 1, or null | No dot, no label | — |

Importance 0/null (unscored) and importance 1 (low priority) are intentionally indistinguishable — both show no indicator. Low-scored articles get no header decoration.

When `is_read = true` the whole card is `opacity-60`; the dot fades with it — no special dot suppression logic needed.

### Zone 2 — Body (`px-4 py-3`)

1. **Why it matters** (first, if present): `→` prefix in `text-accent` + italic `text-sm text-accent-light`. No background block.
2. **Summary** (second, if present): `text-sm text-text-secondary leading-relaxed`
3. **Tags** (third, if present): same `flex flex-wrap gap-1 mb-2` chip row as current, `mb-2` spacing — the footer's `border-t` provides visual separation below.

### Zone 3 — Footer (`px-4 py-2 border-t border-slate-700`)

- Left: `source_name · relative_time` — `text-xs text-text-muted`
- Right (flex row, gap-2):
  - `AI: ` + readonly `StarRating` with `value = article.importance || 0` (no remapping — 1–5 maps directly to filled stars)
  - `You: ` + interactive `StarRating` with `value = userScore` and `@click.stop`
  - **Save button**: `☆ Save` when `!article.is_bookmarked`, `🔖 Saved` when bookmarked. The button is `disabled` during the async `toggleBookmark` call (set a local `bookmarkPending` ref) to prevent double-clicks. No spinner needed — disabling for the duration of the await is sufficient.

**`userScore` initial value:** The `articles` DB table has no `user_score` column (ratings live in the `calibration` table). Seeding from the article object is not possible without an extra API join. `userScore` initialises as `ref(0)` (unrated display). This is a known limitation — a future improvement can add a `/api/articles/:id/rating` endpoint.

## Component Interface

No changes to props or emits:
- `props.article` — same shape
- `emit('rated', { id, score })` — unchanged

## Files Changed

1. `frontend/tailwind.config.js` — add `surface.header` colour token
2. `frontend/src/components/ArticleCard.vue` — implement redesign
