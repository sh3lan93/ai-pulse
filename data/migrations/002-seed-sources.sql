-- ============================================
-- AI Pulse — Seed Sources
-- Migration: 002-seed-sources.sql
-- Date: 2026-03-08
-- Description: Insert starter RSS and Reddit sources
-- ============================================

-- =====================
-- News & General RSS
-- =====================
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('The Verge AI', 'rss', 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml', 60);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('TechCrunch AI', 'rss', 'https://techcrunch.com/category/artificial-intelligence/feed/', 60);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Ars Technica AI', 'rss', 'https://feeds.arstechnica.com/arstechnica/technology-lab', 65);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('MIT Tech Review AI', 'rss', 'https://www.technologyreview.com/feed/', 60);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('THE DECODER', 'rss', 'https://the-decoder.com/feed/', 60);

-- =====================
-- Company Engineering Blogs
-- =====================
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('OpenAI Blog', 'rss', 'https://openai.com/blog/rss.xml', 50);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Anthropic Research', 'rss', 'https://www.anthropic.com/feed.xml', 50);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Google AI Blog', 'rss', 'https://blog.google/technology/ai/rss/', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('DeepMind Blog', 'rss', 'https://deepmind.google/blog/rss.xml', 50);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('GitHub Blog — AI & ML', 'rss', 'https://github.blog/ai-and-ml/feed', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('GitHub Copilot Blog', 'rss', 'https://github.blog/ai-and-ml/github-copilot/feed', 50);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Meta Engineering', 'rss', 'https://engineering.fb.com/feed', 60);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Meta Research', 'rss', 'https://research.facebook.com/feed', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('NVIDIA Blog', 'rss', 'https://blogs.nvidia.com/feed/', 60);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('AWS Machine Learning Blog', 'rss', 'https://aws.amazon.com/blogs/machine-learning/feed', 60);

-- =====================
-- Individual Developer Blogs
-- =====================
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Simon Willison', 'rss', 'https://simonwillison.net/atom/everything/', 50);

-- =====================
-- Research & Academic
-- =====================
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('BAIR Blog (Berkeley AI)', 'rss', 'https://bair.berkeley.edu/blog/feed.xml', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('The Gradient', 'rss', 'https://thegradient.pub/rss/', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('AI Snake Oil', 'rss', 'https://aisnakeoil.substack.com/feed', 50);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('arXiv cs.AI', 'rss', 'https://rss.arxiv.org/rss/cs.AI', 75);

-- =====================
-- Platform Blogs
-- =====================
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Hugging Face Blog', 'rss', 'https://huggingface.co/blog/feed.xml', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('n8n Blog', 'rss', 'https://blog.n8n.io/rss/', 60);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('LangChain Blog', 'rss', 'https://blog.langchain.dev/rss/', 55);

-- =====================
-- Community Platforms (noisy — higher threshold)
-- =====================
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Dev.to AI', 'rss', 'https://dev.to/feed/tag/ai', 75);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Dev.to LLM', 'rss', 'https://dev.to/feed/tag/llm', 75);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Towards Data Science', 'rss', 'https://towardsdatascience.com/feed', 75);

-- =====================
-- Reddit Sources
-- =====================
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('r/MachineLearning', 'reddit', 'https://www.reddit.com/r/MachineLearning/top.json?t=day&limit=25', 60);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('r/LocalLLaMA', 'reddit', 'https://www.reddit.com/r/LocalLLaMA/top.json?t=day&limit=25', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('r/androiddev', 'reddit', 'https://www.reddit.com/r/androiddev/top.json?t=day&limit=25', 70);