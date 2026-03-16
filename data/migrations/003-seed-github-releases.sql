-- ============================================
-- AI Pulse — GitHub Release Tracking Sources
-- Migration: 003-seed-github-releases.sql
-- Date: 2026-03-12
-- Description: Add GitHub release Atom feeds as RSS sources
-- ============================================

-- GitHub Release Tracking (Atom feeds — works with existing RSS ingestion)
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Ollama Releases', 'rss', 'https://github.com/ollama/ollama/releases.atom', 50);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('LangChain Releases', 'rss', 'https://github.com/langchain-ai/langchain/releases.atom', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('LlamaIndex Releases', 'rss', 'https://github.com/run-llama/llama_index/releases.atom', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Open WebUI Releases', 'rss', 'https://github.com/open-webui/open-webui/releases.atom', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('n8n Releases', 'rss', 'https://github.com/n8n-io/n8n/releases.atom', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Transformers Releases', 'rss', 'https://github.com/huggingface/transformers/releases.atom', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('vLLM Releases', 'rss', 'https://github.com/vllm-project/vllm/releases.atom', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Claude Code Releases', 'rss', 'https://github.com/anthropics/claude-code/releases.atom', 50);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Cursor Releases', 'rss', 'https://github.com/getcursor/cursor/releases.atom', 50);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('CrewAI Releases', 'rss', 'https://github.com/crewAIInc/crewAI/releases.atom', 55);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('Gemini CLI Releases', 'rss', 'https://github.com/google-gemini/gemini-cli/releases.atom', 50);
INSERT INTO sources (name, type, url, noise_threshold) VALUES ('OpenCode Releases', 'rss', 'https://github.com/anomalyco/opencode/releases.atom', 50);