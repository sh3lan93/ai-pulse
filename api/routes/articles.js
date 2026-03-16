const express = require('express');
const router = express.Router();
const db = require('../db');

// GET / — list articles with filtering, pagination
router.get('/', (req, res) => {
  try {
    const {
      date = 'all',
      category,
      min_importance,
      is_read,
      is_bookmarked,
      source_type,
      q,
      page = 1,
      limit = 50
    } = req.query;

    const conditions = [];
    const params = [];

    // Date filter
    if (date === 'today') {
      conditions.push("DATE(ingested_at) = DATE('now')");
    } else if (date === 'week') {
      conditions.push("ingested_at >= datetime('now', '-7 days')");
    }

    // Category filter (case-insensitive — LLM emits mixed-case values e.g. SDLC-AI vs sdlc-ai)
    if (category) {
      conditions.push('LOWER(category) = LOWER(?)');
      params.push(category);
    }

    // Min importance filter
    if (min_importance !== undefined) {
      conditions.push('importance >= ?');
      params.push(parseInt(min_importance, 10));
    }

    // is_read filter
    if (is_read !== undefined) {
      conditions.push('is_read = ?');
      params.push(parseInt(is_read, 10));
    }

    // is_bookmarked filter
    if (is_bookmarked !== undefined) {
      conditions.push('is_bookmarked = ?');
      params.push(parseInt(is_bookmarked, 10));
    }

    // source_type filter
    if (source_type) {
      conditions.push('source_type = ?');
      params.push(source_type);
    }

    // Full-text search on title + summary
    if (q) {
      conditions.push("(title LIKE ? OR summary LIKE ?)");
      params.push(`%${q}%`, `%${q}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Count total for pagination
    const countSql = `SELECT COUNT(*) as count FROM articles ${whereClause}`;
    const { count: total } = db.prepare(countSql).get(...params);

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(200, parseInt(limit, 10)));
    const offset = (pageNum - 1) * limitNum;

    const dataSql = `
      SELECT * FROM articles
      ${whereClause}
      ORDER BY importance DESC, ingested_at DESC
      LIMIT ? OFFSET ?
    `;

    const articles = db.prepare(dataSql).all(...params, limitNum, offset);

    // Parse tags JSON field
    const parsed = articles.map(article => ({
      ...article,
      tags: article.tags ? JSON.parse(article.tags) : []
    }));

    res.json({ articles: parsed, total, page: pageNum, limit: limitNum });
  } catch (err) {
    console.error('GET /articles error:', err);
    res.status(500).json({ error: err.message });
  }
});

// PATCH /:id — update is_read / is_bookmarked
router.patch('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { is_read, is_bookmarked } = req.body;

    const sets = [];
    const params = [];

    if (is_read !== undefined) {
      sets.push('is_read = ?');
      params.push(is_read ? 1 : 0);
    }

    if (is_bookmarked !== undefined) {
      sets.push('is_bookmarked = ?');
      params.push(is_bookmarked ? 1 : 0);

      if (is_bookmarked) {
        sets.push('bookmarked_at = CURRENT_TIMESTAMP');
      }
    }

    if (sets.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    params.push(id);

    db.prepare(`UPDATE articles SET ${sets.join(', ')} WHERE id = ?`).run(...params);

    const updated = db.prepare('SELECT * FROM articles WHERE id = ?').get(id);
    if (!updated) {
      return res.status(404).json({ error: 'Article not found' });
    }

    res.json({
      ...updated,
      tags: updated.tags ? JSON.parse(updated.tags) : []
    });
  } catch (err) {
    console.error('PATCH /articles/:id error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /:id/rate — user rates an article (1–5)
router.post('/:id/rate', (req, res) => {
  try {
    const { id } = req.params;
    const { score } = req.body;

    if (score === undefined || score < 1 || score > 5) {
      return res.status(400).json({ error: 'score must be an integer between 1 and 5' });
    }

    const article = db.prepare('SELECT * FROM articles WHERE id = ?').get(id);
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    const result = db.prepare(`
      INSERT INTO calibration (article_id, ai_score, user_score, delta, category, summary)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      parseInt(id, 10),
      article.importance,
      score,
      score - article.importance,
      article.category || '',
      article.summary || ''
    );

    res.json({ success: true, calibration_id: result.lastInsertRowid });
  } catch (err) {
    console.error('POST /articles/:id/rate error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
