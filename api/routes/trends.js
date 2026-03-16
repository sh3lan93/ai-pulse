const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /weeks — list distinct week_start values
router.get('/weeks', (req, res) => {
  try {
    const rows = db.prepare(
      'SELECT DISTINCT week_start FROM weekly_trends ORDER BY week_start DESC'
    ).all();
    res.json({ weeks: rows.map(r => r.week_start) });
  } catch (err) {
    console.error('GET /trends/weeks error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET / — trends for a given week (or latest if not specified)
router.get('/', (req, res) => {
  try {
    const { week } = req.query;

    let targetWeek;

    if (week) {
      targetWeek = week;
    } else {
      // Get the most recent week_start
      const latest = db.prepare(
        'SELECT week_start FROM weekly_trends ORDER BY week_start DESC LIMIT 1'
      ).get();

      if (!latest) {
        return res.json([]);
      }

      targetWeek = latest.week_start;
    }

    const trends = db.prepare(
      'SELECT * FROM weekly_trends WHERE week_start = ? ORDER BY id ASC'
    ).all(targetWeek);

    const parsed = trends.map(trend => ({
      ...trend,
      evidence: trend.evidence ? JSON.parse(trend.evidence) : []
    }));

    res.json(parsed);
  } catch (err) {
    console.error('GET /trends error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
