.PHONY: help install dev up down logs ollama clean

# Default target runs when you just type "make"
help:
	@echo "AI Pulse - Available commands:"
	@echo "--------------------------------------------------------"
	@echo "  make install  - Install dependencies for root, api, and frontend"
	@echo "  make dev      - Start both API and frontend servers locally"
	@echo "  make up       - Start n8n and Task Runner via Docker Compose"
	@echo "  make down     - Stop n8n containers"
	@echo "  make logs     - View Docker Compose logs"
	@echo "  make ollama   - Start Ollama locally with Apple Metal GPU acceleration"
	@echo "  make clean    - Remove all node_modules directories"

install:
	npm install
	cd api && npm install
	cd frontend && npm install

dev:
	npm run dev

up:
	docker compose up -d

down:
	docker compose down

logs:
	docker compose logs -f

ollama:
	OLLAMA_METAL=1 ollama serve

clean:
	rm -rf node_modules
	rm -rf api/node_modules
	rm -rf frontend/node_modules
