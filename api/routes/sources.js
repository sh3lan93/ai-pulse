const express = require('express');
const router = express.Router();
const db = require('../db');

// GET / — all sources with article stats
router.get('/', (req, res) => {
  try {
    const sources = db.prepare(`
      SELECT s.*,
        COUNT(a.id) as article_count,
        ROUND(100.0 * SUM(CASE WHEN a.importance IS NOT NULL THEN 1 ELSE 0 END) / NULLIF(COUNT(a.id), 0), 1) as pass_rate
      FROM sources s
      LEFT JOIN articles a ON a.source_name = s.name
      GROUP BY s.id
      ORDER BY s.name
    `).all();

    res.json(sources);
  } catch (err) {
    console.error('GET /sources error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST / — create a new source
router.post('/', (req, res) => {
  try {
    const { name, type, url, noise_threshold } = req.body;

    if (!name || !type || !url) {
      return res.status(400).json({ error: 'name, type, and url are required' });
    }

    const result = db.prepare(`
      INSERT INTO sources (name, type, url, noise_threshold)
      VALUES (?, ?, ?, ?)
    `).run(name, type, url, noise_threshold ?? 60);

    const created = db.prepare('SELECT * FROM sources WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    console.error('POST /sources error:', err);
    res.status(500).json({ error: err.message });
  }
});

// PATCH /:id — update noise_threshold and/or is_active
router.patch('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { noise_threshold, is_active } = req.body;

    const sets = [];
    const params = [];

    if (noise_threshold !== undefined) {
      sets.push('noise_threshold = ?');
      params.push(parseInt(noise_threshold, 10));
    }

    if (is_active !== undefined) {
      sets.push('is_active = ?');
      params.push(is_active ? 1 : 0);
    }

    if (sets.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    params.push(id);

    db.prepare(`UPDATE sources SET ${sets.join(', ')} WHERE id = ?`).run(...params);

    const updated = db.prepare('SELECT * FROM sources WHERE id = ?').get(id);
    if (!updated) {
      return res.status(404).json({ error: 'Source not found' });
    }

    res.json(updated);
  } catch (err) {
    console.error('PATCH /sources/:id error:', err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /:id — delete a source
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const existing = db.prepare('SELECT id FROM sources WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Source not found' });
    }

    db.prepare('DELETE FROM sources WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /sources/:id error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
