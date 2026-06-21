# Create Endpoint Prompt Template

Use this prompt when implementing a new Express endpoint in the resumes-ai-rag project.

## Goal
Generate a new endpoint and all required wiring for a Node.js + Express service layer, using the existing layered architecture.

## Required output
- `src/routes/<endpoint>.ts`
- Any supporting service file in `src/services/`
- Config updates in `src/config/index.ts` if new environment variables are required
- App route registration in `src/app.ts`
- Robust request validation and structured JSON responses
- Reuse existing middleware conventions: requestId injection, JSON logging, request size limit

## Example prompt
Implement the `/v1/embeddings` endpoint with the following behavior:

- POST `/v1/embeddings`
- Request body: `{ "model": "optional string", "input": "text to embed" }`
- Response body: `{ "ok": true, "model": "mistral-embed", "embedding": number[] }`
- Uses a service class at `src/services/EmbeddingService.ts`
- EmbeddingService must call the Mistral embeddings API with `MISTRAL_API_KEY` and `MISTRAL_EMBEDDING_MODEL` from config
- Validate `input` is a non-empty string and reject invalid requests with `400`
- Return `500` for service failures with structured error metadata

## Implementation notes
- Use `src/config/index.ts` to read environment variables.
- Keep service methods isolated from Express request/response handling.
- Ensure the route is mounted in `src/app.ts` under `/v1/embeddings`.
- Add or update `.env.example` with any new variables.

## Use this prompt for future endpoints
- Replace `/v1/embeddings` and `EmbeddingService` with the target resource and service names.
- Keep the same architecture pattern for search, rerank, summarize, and pipeline endpoints.
