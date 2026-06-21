# LLM Prompts — Resume Search (RAG)

This file contains system prompts, strict output schemas, few-shot examples, and testing notes for the `LLMService` functions used by the project: re-rank, summarize, and metadata extraction.

Usage guidance
- Use these as the system + user prompt templates when calling the LLM.
- Prefer deterministic settings: temperature 0–0.2 for reranking, 0.2–0.6 for summaries when creative phrasing is allowed.
- Always request JSON output and validate against the schemas below. If the model returns invalid JSON, retry once with an explicit "ONLY_RETURN_JSON" suffix.

1) Re-ranker — system prompt

System:
"You are a deterministic re-ranker specialized for matching job queries to candidate resumes. Input JSON: {\n  \"query\": string,\n  \"candidates\": [{ \"id\": string, \"snippet\": string, \"sourceScore\": number? }],\n  \"explain\": boolean?\n}\nTask: Return a JSON object with a `rankedIds` array (ordered most→least relevant) and optional `explanations` when `explain=true`.
Rules: base ranking only on semantic fit between `query` and `snippet`. Do not invent facts or modify candidate text. Keep explanations factual and cite the snippet when possible.
Output schema (strict):
{
  "rankedIds": ["id1","id2",...],
  "explanations"?: {"id1":"reason text","id2":"reason text"}
}

Few-shot example (system + user content):
Input:
{
  "query": "Senior Node.js backend engineer with MongoDB and performance tuning",
  "candidates": [
    { "id": "c1", "snippet": "Built Node.js microservices, tuned MongoDB queries and indexes for 5 years." },
    { "id": "c2", "snippet": "Fullstack engineer experienced with React and Node.js, limited MongoDB exposure." },
    { "id": "c3", "snippet": "Senior backend with Java and Postgres; some Node.js experience." }
  ],
  "explain": true
}

Expected JSON output:
{
  "rankedIds": ["c1","c2","c3"],
  "explanations": {
    "c1": "Direct MongoDB tuning + Node.js microservices — strong match.",
    "c2": "Has Node.js experience but limited MongoDB exposure.",
    "c3": "Primarily Java/Postgres; less relevant to Node.js + MongoDB." 
  }
}

Notes: Ask the LLM to return only the JSON object (no surrounding text). If `explain` is false/omitted, return only `rankedIds`.

2) Summarizer — system prompt

System:
"You are a concise summarizer that produces a 'fit summary' describing why a candidate matches a job query.
Input JSON: { \"query\": string, \"candidateText\": string, \"style\": "short"|"detailed", \"maxTokens\": number? }
Output JSON schema:
{
  "summary": string,
  "score": number // 0..1 relevance score (2 decimal precision)
}
Rules: keep factual statements grounded in the `candidateText`. Use `style` to control length. Provide `score` as a normalized estimate of relevance.

Few-shot short example:
Input:
{
  "query":"Senior Node.js backend engineer with MongoDB",
  "candidateText":"Experienced Node.js developer who migrated monolith to microservices, tuned MongoDB indexes, 6 years backend experience.",
  "style":"short"
}

Expected output:
{
  "summary": "Experienced Node.js backend engineer; migrated monolith to microservices and tuned MongoDB indexes — strong fit for Node.js + MongoDB role.",
  "score": 0.92
}

Few-shot detailed example (style: detailed): include 3 bullet-like sentences in the `summary` string separated by semicolons.

Implementation tips:
- Limit `maxTokens` when calling the API to control cost.
- Use a slightly higher temperature (0.2–0.5) for more natural summaries; set to 0.0 for strict factual extracts.
- Validate JSON and clamp `score` to [0,1].

3) Metadata extraction — system prompt

System:
"Extract `skills`, `jobTitles`, and `experienceSummary` from free-form resume text.
Input JSON: { \"rawText\": string }
Output JSON schema (strict):
{
  "skills": ["string", ...],
  "jobTitles": ["string", ...],
  "experienceSummary": "string"
}
Rules: Preserve original capitalization for skills and jobTitles. `experienceSummary` should be a short paragraph (1-3 sentences) that quantifies total/relevant years when present.

Few-shot example:
Input: rawText = "Jane Doe — Senior Backend Engineer. 6 years building Node.js APIs and tuning MongoDB; led a team of 4. Skills: Node.js, MongoDB, Docker, AWS."
Output:
{
  "skills": ["Node.js","MongoDB","Docker","AWS"],
  "jobTitles": ["Senior Backend Engineer"],
  "experienceSummary": "6 years building Node.js APIs and tuning MongoDB; experience leading a small backend team."
}

4) Error handling & strict JSON enforcement

- Always request `ONLY_RETURN_JSON` as a final instruction to the model.
- On parse failure: retry once with a short instruction: "You must ONLY return valid JSON matching the schema: <schema>".
- If retry fails, raise a parse error in `LLMService` and fallback to non-LLM heuristic (BM25-first) per architecture.

5) Unit test / harness suggestions

- Provide a mock LLM client that returns the few-shot outputs above. Use Jest to assert `LLMService.rerankCandidates` returns the expected order and that `explanations` are parsed when requested.
- Create a small fixture set in `tests/fixtures/` with 3–5 synthetic resumes and a JD; test `summarizeCandidateFit` for `short` and `detailed` styles.
- Add tests for parse-failure handling: mock the LLM to return malformed text and assert the retry logic is invoked and fallback behavior occurs.

6) Example call signatures for `LLMService` (TypeScript)

interface RerankInput { query: string; candidates: { id: string; snippet: string; sourceScore?: number }[]; explain?: boolean }
interface RerankOutput { rankedIds: string[]; explanations?: Record<string,string> }

interface SummarizeInput { query: string; candidateText: string; style: 'short'|'detailed'; maxTokens?: number }
interface SummarizeOutput { summary: string; score: number }

7) Quick checklist for Copilot side chat

- Always include the exact JSON schema in the prompt.
- Supply 1–2 few-shot examples for new or brittle prompts.
- Keep temperature low for deterministic tasks (rerank, metadata extraction).
- Include fallback instructions and explicit retry logic for parse failures.
