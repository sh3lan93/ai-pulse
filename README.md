# AI Pulse

AI Pulse is a personal, locally-hosted AI trends intelligence tool designed primarily for Software Engineers. It acts as an automated news feed pipeline, aggregating content from various sources (RSS feeds, Reddit, GitHub), scoring relevance with a local LLM, and summarizing findings in an intuitive, information-dense dashboard.

## System Architecture

```mermaid
flowchart LR
    Sources["📡 Sources<br/>(RSS, Reddit, GitHub)"] --> Ingest["⚙️ n8n Pipeline"]
    Ollama["🤖 Local LLMs (Ollama)<br/>(Mistral & Llama 3)"] <--> Ingest
    Ingest --> DB[("🗄️ SQLite Database")]
    DB <--> API["🔌 Express.js API"]
    API <--> UI["🖥️ Vue 3 Dashboard"]
```

For a more detailed breakdown of the pipelines, filtering steps, and database schema, see [architecture-diagram.md](architecture-diagram.md).

## Prerequisites

Before getting started, make sure your system meets the following requirements:
- **OS:** Mac with Apple Silicon (M1/M2/M3)
- **Ollama:** Installed and running locally for running the local LLMs (Mistral 7B and Llama 3 8B)
- **Docker:** Installed and running for managing the `n8n` pipeline and services
- **Node.js:** Version 20 or higher installed

## Setup Instructions

Follow these steps to get AI Pulse up and running on your local machine:

1. **Clone the repository** (if you haven't already) and navigate to the project root:
   ```bash
   cd "AI Puls"
   ```

2. **Set up environment variables:**
   Copy the example environment file and configure it:
   ```bash
   cp .env.example .env
   ```
   *Note: Open `.env` and update `N8N_RUNNERS_AUTH_TOKEN` if you want to use a custom secure token.*

3. **Install dependencies:**
   Use the included Makefile to install dependencies for the root, api, and frontend simultaneously:
   ```bash
   make install
   ```

4. **Start the backend services:**
   You can easily start Docker Compose instances using:
   ```bash
   make up
   ```
   *(Note: You can also start Ollama with metal acceleration using `make ollama`)*

5. **Import n8n workflows:**
   Open n8n at `http://localhost:5678` and import the workflows located in the `n8n-workflows/` directory.

## Running the Dashboard

To launch the dashboard for your daily briefing along with the API, run:
```bash
make dev
```
The application will be available at `http://localhost:5173`. 
Open this URL in your browser to view your personalized AI News Feed!

### Additional Commands
- `make down`: Stop the n8n containers
- `make logs`: View Docker Compose logs live
- `make clean`: Remove all `node_modules` directories from the project

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
