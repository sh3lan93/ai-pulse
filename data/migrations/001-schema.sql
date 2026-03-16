CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url_hash TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    source_type TEXT NOT NULL,          -- rss, reddit, github, twitter, blog
    source_name TEXT,                    -- e.g. "Simon Willison", "r/LocalLLaMA"
    raw_content TEXT,
    relevance_score INTEGER DEFAULT 0,  -- 0-100 from Pass 1
    category TEXT,                       -- dev-tools, agents-automation, model-releases, sdlc-ai, general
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

CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_importance ON articles(importance);
CREATE INDEX IF NOT EXISTS idx_articles_ingested ON articles(ingested_at);
CREATE INDEX IF NOT EXISTS idx_articles_bookmarked ON articles(is_bookmarked);

CREATE TABLE IF NOT EXISTS calibration (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER NOT NULL REFERENCES articles(id),
    ai_score INTEGER NOT NULL,           -- AI's importance rating (1-5)
    user_score INTEGER NOT NULL,          -- User's rating (1-5)
    delta INTEGER NOT NULL,               -- user_score - ai_score
    category TEXT NOT NULL,
    summary TEXT NOT NULL,                -- article summary for few-shot context
    rated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_calibration_delta ON calibration(ABS(delta) DESC);
CREATE INDEX IF NOT EXISTS idx_calibration_category ON calibration(category);

CREATE TABLE IF NOT EXISTS preference_profile (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    summary TEXT NOT NULL,                -- LLM-generated preference description
    based_on_count INTEGER NOT NULL,      -- how many ratings this was built from
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS weekly_trends (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    week_start DATE NOT NULL,
    trend_name TEXT NOT NULL,
    description TEXT NOT NULL,
    evidence TEXT NOT NULL,              -- JSON array of article IDs
    prediction TEXT,
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_trends_week ON weekly_trends(week_start);

CREATE TABLE IF NOT EXISTS sources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,                  -- rss, reddit, github, twitter, blog
    url TEXT NOT NULL,
    noise_threshold INTEGER DEFAULT 60,  -- custom relevance cutoff
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
