const express = require('express');
const router = express.Router();
const db = require('../db');

// GET / — overall dashboard stats
router.get('/', (req, res) => {
  try {
    const overview = db.prepare(`
      SELECT
        (SELECT COUNT(*) FROM articles) as total_articles,
        (SELECT COUNT(*) FROM articles WHERE importance IS NOT NULL) as scored_articles,
        (SELECT COUNT(*) FROM articles WHERE importance >= 3) as promoted_articles,
        (SELECT COUNT(*) FROM articles WHERE is_bookmarked = 1) as bookmarked,
        (SELECT COUNT(*) FROM sources WHERE is_active = 1) as sources_active
    `).get();

    const topSources = db.prepare(`
      SELECT source_name, COUNT(*) as count
      FROM articles
      WHERE source_name IS NOT NULL
      GROUP BY source_name
      ORDER BY count DESC
      LIMIT 5
    `).all();

    res.json({ ...overview, top_sources: topSources });
  } catch (err) {
    console.error('GET /stats error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
