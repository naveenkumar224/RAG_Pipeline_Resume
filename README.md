# Resume Intelligence Platform

A full-stack AI-powered solution for resume ingestion, semantic search, and candidate matching. The platform is designed to help recruiters and hiring teams efficiently process large collections of resumes and retrieve the most relevant candidates for job requirements using retrieval-augmented generation (RAG), hybrid search, and AI-based ranking.

## Overview

This project combines backend APIs, document processing, and a web interface to support the end-to-end workflow of:

- uploading and storing resumes,
- extracting structured candidate information,
- indexing documents for search,
- performing keyword, semantic, and hybrid retrieval,
- and surfacing ranked matches with AI-assisted insights.

The current implementation is built around a Node.js + Express backend, MongoDB storage, and a frontend interface for interacting with search and ingestion workflows.

## Core Features

- Resume upload and ingestion pipeline
- Structured extraction of candidate metadata
- Search using BM25, vector similarity, and hybrid approaches
- AI-based re-ranking for improved candidate relevance
- Summarization and explanation support for matching results
- Health and database monitoring endpoints
- Configurable environment-based integration for AI services

## Tech Stack

- **Backend:** TypeScript, Node.js, Express
- **Database:** MongoDB
- **Search:** BM25, vector search, hybrid retrieval
- **AI Services:** configurable embedding and LLM integrations
- **Frontend:** Vite + React + TypeScript
- **Utilities:** Multer, PDF/Doc parsing support, request logging

## Project Structure

- `src/` — backend application code, routes, services, repositories, and middleware
- `frontend/` — web interface for search and ingestion workflows
- `scripts/` — utility scripts for inspection and analysis
- `data/` — queue and supporting data artifacts
- `uploads/` — uploaded resume files

## Getting Started

### Prerequisites

- Node.js (recommended version 18+)
- npm or yarn
- MongoDB connection details
- API credentials for the configured embedding/LLM services

### Installation

```bash
npm install
```

### Environment Setup

Create a `.env` file based on the sample configuration and update the required values:

```bash
cp .env.example .env
```

Make sure to configure variables such as:

- MongoDB connection settings
- AI provider credentials
- model configuration values
- application ports and feature flags

### Run the Application

Start the backend server:

```bash
npm run dev
```

For production builds:

```bash
npm run build
npm start
```

## API Overview

The backend exposes REST endpoints for health checks, embeddings, search, and ingestion:

- `GET /v1/health` — application health status
- `GET /v1/health/db` — database connectivity check
- `POST /v1/embeddings` — generate embeddings for text input
- `POST /v1/search` — end-to-end search pipeline
- `POST /v1/search/bm25` — keyword-based retrieval
- `POST /v1/search/vector` — semantic/vector retrieval
- `POST /v1/search/hybrid` — combined retrieval strategy
- `POST /v1/search/rerank` — AI-based reranking
- `POST /v1/search/summarize` — candidate fit summarization

## Use Case

This system is intended for scenarios where recruiters need to quickly identify strong candidates from a large resume database. Instead of manually scanning long documents, the platform enables fast, intelligent matching based on both explicit skills and contextual relevance.

## Notes

The repository is structured to support future scalability, including improved indexing, richer analytics, monitoring, and deployment readiness. The architecture is designed to balance search quality, resilience, and maintainability.

