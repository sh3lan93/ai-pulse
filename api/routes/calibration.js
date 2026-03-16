const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /stats — calibration statistics
router.get('/stats', (req, res) => {
  try {
    const total = db.prepare('SELECT COUNT(*) as count FROM calibration').get();

    const avgDelta = db.prepare(
      'SELECT ROUND(AVG(ABS(delta)), 2) as avg_abs_delta, ROUND(AVG(delta), 2) as avg_delta FROM calibration'
    ).get();

    const byCategory = db.prepare(
      'SELECT category, COUNT(*) as count, ROUND(AVG(delta), 2) as avg_delta FROM calibration GROUP BY category ORDER BY count DESC'
    ).all();

    const convergence = db.prepare(`
      SELECT strftime('%Y-W%W', rated_at) as week, ROUND(AVG(ABS(delta)), 2) as avg_abs_delta
      FROM calibration
      WHERE rated_at >= datetime('now', '-56 days')
      GROUP BY week ORDER BY week ASC
    `).all();

    res.json({
      total_ratings: total.count,
      avg_delta: avgDelta.avg_delta,
      avg_abs_delta: avgDelta.avg_abs_delta,
      by_category: byCategory,
      convergence
    });
  } catch (err) {
    console.error('GET /calibration/stats error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /profile — latest preference profile
router.get('/profile', (req, res) => {
  try {
    const profile = db.prepare(
      'SELECT * FROM preference_profile ORDER BY generated_at DESC LIMIT 1'
    ).get();

    res.json(profile || {});
  } catch (err) {
    console.error('GET /calibration/profile error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /profile — queue recalibration
router.post('/profile', (req, res) => {
  res.json({
    status: 'queued',
    message: 'Recalibration queued. Run the n8n workflow to regenerate.'
  });
});

module.exports = router;
