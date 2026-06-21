Project: Resume Search — RAG (Node.js + Express)

Purpose
- Short: Implement a production-minded, layered Resume Search API using BM25 + Vector + LLM re-ranking as described in Architecture.md.

High-level guidance for Copilot side chat
- Language: TypeScript (Node.js 18+), runtime: Express
- Project layout (follow exactly):
  - src/app.ts, src/server.ts
  - src/routes/ (Express routes per feature)
  - src/services/ (SearchService, EmbeddingService, LLMService, LoggingService)
  - src/repositories/ (ResumeRepository)
  - src/config/ (env, constants)
  - src/middleware/ (requestId, logging, size limits, error handler)
  - src/types/ (shared TS interfaces)
  - tests/ (Jest unit & integration tests)

Coding conventions
- Use async/await everywhere (no callbacks).
- Prefer small focused modules: one class or function per file.
- Export interfaces from src/types and prefer explicit typing for public APIs.
- Log structured JSON; include requestId and component timings.
- Fail gracefully and include helpful errors for debugging.

Endpoints to implement (refer to Architecture.md):
- GET /v1/health
- GET /v1/health/db
- POST /v1/embeddings
- POST /v1/search/bm25
- POST /v1/search/vector
- POST /v1/search/hybrid
- POST /v1/search/rerank
- POST /v1/search/summarize
- POST /v1/search (end-to-end)

When generating code
- Create or update files under the layout above; keep changes minimal and localized.
- Add/modify corresponding unit tests in `tests/` with Jest.
- Add exports to `src/index.ts` only when exposing package-level APIs.
- For DB access use a repository pattern in `src/repositories/ResumeRepository`.
- When returning JSON, include a `meta` object with `requestId` and timings when appropriate.

When asked to debug or fix failing tests
- Ask for the failing stack trace and test output if not provided.
- Reproduce minimal failing test and then produce a focused patch to fix root cause.

Prompting template (short):
- "Implement [type] at [path]: purpose, inputs, outputs, constraints, tests." Example:
  "Implement service at src/services/EmbeddingService.ts: wraps Mistral embedding API, method embed(text, model?) -> number[], use env config, include unit tests mocking HTTP client."

Where to find architecture reference
- See [Architecture.md](Architecture.md#L1)

Next steps (for you or Copilot chat):
- Use the prompt templates in `prompts/copilot-prompts.md` to ask for file-level implementations, tests, and debug patches.
