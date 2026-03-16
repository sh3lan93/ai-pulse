-- ============================================
-- AI Pulse — GitHub Trending Sources
-- Migration: 004-seed-github-trending.sql
-- Date: 2026-03-13
-- Description: Add GitHub Trending RSS feeds (via GitHubTrendingRSS project)
-- ============================================

-- GitHub Trending (daily RSS feeds by language — updated daily via GitHub Actions)
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('GitHub Trending — All', 'rss', 'https://mshibanami.github.io/GitHubTrendingRSS/daily/all.xml', 70);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('GitHub Trending — Python', 'rss', 'https://mshibanami.github.io/GitHubTrendingRSS/daily/python.xml', 65);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('GitHub Trending — TypeScript', 'rss', 'https://mshibanami.github.io/GitHubTrendingRSS/daily/typescript.xml', 65);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('GitHub Trending — Kotlin', 'rss', 'https://mshibanami.github.io/GitHubTrendingRSS/daily/kotlin.xml', 60);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('GitHub Trending — Go', 'rss', 'https://mshibanami.github.io/GitHubTrendingRSS/daily/go.xml', 65);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('GitHub Trending — Rust', 'rss', 'https://mshibanami.github.io/GitHubTrendingRSS/daily/rust.xml', 65);