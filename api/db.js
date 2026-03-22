const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, '../data/ai-pulse.db'));
db.pragma('journal_mode = WAL');
db.pragma('wal_autocheckpoint = 1');
module.exports = db;
