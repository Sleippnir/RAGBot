# RAGBot

RAGBot is a ChromaDB-enhanced chatbot that answers questions using a local
knowledge base and optional web search. It is built around a Retrieval-Augmented
Generation (RAG) pipeline with hybrid retrieval (local vector search + web
results) and an LLM for response generation.

## Tech stack

- Backend: Python 3.12, Flask, ChromaDB, sentence-transformers, NumPy, pandas
- LLM: Google GenAI (Gemini), OpenAI SDK available
- Web search: Brave Search (optional, via API key)
- Document parsing: PyMuPDF
- Frontend: Static HTML/CSS/JavaScript served by Nginx
- Containerization: Docker + Docker Compose

## What it does

- Stores local documents in ChromaDB for semantic retrieval
- Answers user questions using local context first
- Optionally augments answers with web results when needed
- Exposes a Flask API with endpoints for chat, search, stats, and document ops
- Ships a lightweight frontend for interacting with the API

## Repo layout (high level)

- `backend/`: Flask API, RAG core, hybrid search, ChromaDB storage
- `frontend/`: Static web UI served by Nginx
- `data/`: Example document sources (PDFs/CSV)
- `docker-compose.yml`: Local stack for API + UI

## ChromaDB-enhanced chatbot

The core chatbot logic lives in `backend/src/` and uses a persistent ChromaDB
store. Queries retrieve local context first, then decide whether web search is
necessary, and finally generate answers with Gemini using the combined context.

