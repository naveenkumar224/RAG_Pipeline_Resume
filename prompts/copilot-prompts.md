# Copilot Prompt Templates — Resume Search (RAG)

Usage: copy a single template, replace bracketed fields, and send to Copilot side chat.

1) Implement Endpoint

Title: Implement endpoint
Template:
"Implement endpoint at src/routes/[routeFile].ts
- Path: [HTTP_VERB] /v1/[path]
- Purpose: [one-line purpose]
- Request body: [JSON schema or example]
- Response: [JSON schema or example]
- Constraints: (size limits, timeout ms, auth? false)
- Tests: create Jest tests in tests/routes/[routeFile].test.ts that mock services and validate responses.

Return: Provide full file content and a focused unit test file."

2) Implement Service

Title: Implement service
Template:
"Implement service at src/services/[ServiceName].ts
- Purpose: [brief]
- Public API: list methods with signatures and brief behavior
- Dependencies: (repositories, config, http client)
- Error handling: (throw custom errors or return Result types)
- Tests: add tests in tests/services/[ServiceName].test.ts with mocks/stubs

Return: Provide the TypeScript implementation and the test file."

3) Implement Repository (Mongo)

Title: Implement repository
Template:
"Implement repository at src/repositories/ResumeRepository.ts
- Purpose: CRUD + BM25 + vector search helpers
- Methods: findById(id), bm25Search(query, filters, topK), vectorSearch(embedding, filters, topK), upsertResume(doc)
- DB client: receives Mongo `Db` or `Collection` via constructor
- Tests: mock `collection` methods to validate queries");

4) Write Unit Tests

Title: Write Jest tests
Template:
"Write tests for [path/to/file.ts]: describe expected behavior, mock external dependencies, assert outcomes and error paths. Include a failing test case for demonstration if requested."

5) Debugging Prompt

Title: Debug failing test or error
Template:
"Help debug: failing test: [test name]
- Attach failing stack trace and Jest output (paste raw)
- Show the related source file(s): [file paths]

Return: concise root cause analysis and an apply_patch-style patch that fixes the bug and updates tests."

6) LLM-related prompts (for implementing LLMService)

a) Re-ranker prompt (system):
"You are a deterministic re-ranker specialized for candidate resumes. Input: { query: string, candidates: [ {id, snippet, score?} ] }
Task: return a JSON array of candidate ids sorted by relevance. Base ranking solely on semantic fit to the `query`. Do not invent info. Provide a short explanation for top-3 choices when `explain:true`."

b) Summarizer prompt (system):
"You are a concise summarizer. Input: { query, candidateText, style:"short"|"detailed", maxTokens }
Output: JSON { summary: string, score: 0..1 }
Keep summaries factual and tie statements back to resume evidence."

c) Metadata extraction prompt:
"Extract `skills`, `jobTitles`, `experienceSummary` from free-form resume text. Return JSON: { skills: [..], jobTitles: [..], experienceSummary: ".." }
Preserve original capitalization for skills and titles."

7) Example: Ask for EmbeddingService

"Implement src/services/EmbeddingService.ts
- Method: embed(text: string, model?: string): Promise<number[]>
- Use: calls Mistral embedding endpoint (configurable model), validates input length, returns float[]; include unit test mocking HTTP client."

8) Quick rules for Copilot responses

- Keep patches minimal; provide apply_patch-style diffs when editing files.
- Always provide tests for new logic.
- When adding new dependencies, update `package.json` and provide install commands.
