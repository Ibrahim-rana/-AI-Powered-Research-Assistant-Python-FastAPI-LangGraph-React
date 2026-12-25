# AI-Powered Research Assistant

Ask a research question and get a structured literature review from ArXiv papers. Six LangGraph steps plan the search, fetch papers, index them, find trends, pause for your approval, and write the review. Each step appears live in the React interface.

**Built with:** Python, FastAPI, LangGraph, Azure OpenAI (GPT-4o), ChromaDB, FastMCP, React, TypeScript, Tailwind CSS

## How it works

```mermaid
flowchart LR
    A[Planner] --> B[Fetcher] --> C[RAG] --> D[Trend] --> E[Your approval] --> F[Synthesizer]
    F -->|Review under 800 words, one retry| B
```

| Step | What it does |
|---|---|
| **Planner** | GPT-4o splits the question into 2-4 ArXiv searches and returns them as JSON |
| **Fetcher** | Searches ArXiv, removes duplicates, filters by year and category, and retries when rate-limited |
| **RAG** | Splits abstracts into chunks, embeds them with `text-embedding-3-large`, stores them in ChromaDB, and retrieves the 20 closest passages |
| **Trend** | Counts papers by year and finds the most cited ones through Semantic Scholar |
| **Your approval** | The graph pauses so you can pin or exclude papers |
| **Synthesizer** | GPT-4o writes the review in six fixed sections, with pinned papers first |

## Design choices

- **A person stays in control.** The graph uses a LangGraph interrupt and a checkpointer, so it stops before writing and continues from the same state after you choose.
- **Progress is visible.** The backend streams each step to the interface with Server-Sent Events.
- **A simple quality check.** If a review is under 800 words, the graph fetches papers and tries once more.
- **Reusable tools.** `backend/mcp/server.py` exposes six tools through a FastMCP server: search ArXiv, read a PDF, add to ChromaDB, search ChromaDB, get citations and export the report.

## Run it locally

You need Python 3.11+ and Node.js.

```bash
git clone https://github.com/Ibrahim-rana/-AI-Powered-Research-Assistant-Python-FastAPI-LangGraph-React.git research-assistant
cd research-assistant
cp .env.example .env
pip install -r backend/requirements.txt
uvicorn backend.main:app --port 8000
```

Add your Azure OpenAI details to `.env`. Without a key, the app still runs but uses placeholder text instead of GPT-4o.

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

To run the MCP server, install FastMCP first:

```bash
pip install fastmcp
python -m backend.mcp.server
```

## API

| Endpoint | Purpose |
|---|---|
| `POST /research/stream` | Start a review and stream its progress |
| `POST /research/resume` | Continue after papers are pinned or excluded |
| `GET /health` | Check that the server is running |

## Limits

- It indexes paper abstracts, not full papers.
- Saved state is kept in memory, so restarting the server ends any review in progress.
- The review has not been scored against a test set yet.
