import { Router, Request, Response } from 'express';
import { SearchService } from '../services/SearchService';
import config from '../config';

const router = Router();

router.post('/bm25', async (req: Request, res: Response) => {
  const { query, topK, filters } = req.body as {
    query?: string;
    topK?: number;
    filters?: Record<string, unknown>;
  };

  if (typeof query !== 'string' || !query.trim()) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_query',
      message: 'Request body must include a non-empty query string.',
      meta: { requestId: req.requestId }
    });
  }

  const effectiveTopK =
    typeof topK === 'number' && Number.isInteger(topK) && topK > 0
      ? Math.min(topK, 100)
      : config.bm25DefaultTopK;

  try {
    const results = await SearchService.bm25Search(query.trim(), effectiveTopK, filters);

    return res.json({
      ok: true,
      query: query.trim(),
      topK: effectiveTopK,
      results,
      meta: { requestId: req.requestId }
    });
  } catch (error: any) {
    return res.status(500).json({
      ok: false,
      error: 'bm25_search_failure',
      message: error?.message || 'BM25 search failed.',
      meta: { requestId: req.requestId }
    });
  }
});

router.post('/vector', async (req: Request, res: Response) => {
  const { query, topK, filters } = req.body as {
    query?: string;
    topK?: number;
    filters?: Record<string, unknown>;
  };

  if (typeof query !== 'string' || !query.trim()) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_query',
      message: 'Request body must include a non-empty query string.',
      meta: { requestId: req.requestId }
    });
  }

  const effectiveTopK =
    typeof topK === 'number' && Number.isInteger(topK) && topK > 0
      ? Math.min(topK, 100)
      : config.vectorDefaultTopK;

  try {
    const results = await SearchService.vectorSearch(query.trim(), effectiveTopK, filters);

    return res.json({
      ok: true,
      query: query.trim(),
      topK: effectiveTopK,
      results,
      meta: { requestId: req.requestId }
    });
  } catch (error: any) {
    return res.status(500).json({
      ok: false,
      error: 'vector_search_failure',
      message: error?.message || 'Vector search failed.',
      meta: { requestId: req.requestId }
    });
  }
});

router.post('/hybrid', async (req: Request, res: Response) => {
  const { query, topK, filters } = req.body as {
    query?: string;
    topK?: number;
    filters?: Record<string, unknown>;
  };

  if (typeof query !== 'string' || !query.trim()) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_query',
      message: 'Request body must include a non-empty query string.',
      meta: { requestId: req.requestId }
    });
  }

  const effectiveTopK =
    typeof topK === 'number' && Number.isInteger(topK) && topK > 0
      ? Math.min(topK, 100)
      : config.hybridDefaultTopK;

  try {
    const results = await SearchService.hybridSearch(query.trim(), effectiveTopK, filters);

    return res.json({
      ok: true,
      query: query.trim(),
      topK: effectiveTopK,
      results,
      meta: { requestId: req.requestId }
    });
  } catch (error: any) {
    return res.status(500).json({
      ok: false,
      error: 'hybrid_search_failure',
      message: error?.message || 'Hybrid search failed.',
      meta: { requestId: req.requestId }
    });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const { query, topK, filters, summarize, summaryStyle, summarizeTopK } = req.body as {
    query?: string;
    topK?: number;
    filters?: Record<string, unknown>;
    summarize?: boolean;
    summaryStyle?: string;
    summarizeTopK?: number;
  };

  if (typeof query !== 'string' || !query.trim()) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_query',
      message: 'Request body must include a non-empty query string.',
      meta: { requestId: req.requestId }
    });
  }

  if (typeof filters !== 'undefined' && (filters === null || typeof filters !== 'object' || Array.isArray(filters))) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_filters',
      message: 'filters must be an object when provided.',
      meta: { requestId: req.requestId }
    });
  }

  if (typeof summarize !== 'undefined' && typeof summarize !== 'boolean') {
    return res.status(400).json({
      ok: false,
      error: 'invalid_summarize',
      message: 'summarize must be a boolean when provided.',
      meta: { requestId: req.requestId }
    });
  }

  if (typeof summaryStyle !== 'undefined' && typeof summaryStyle !== 'string') {
    return res.status(400).json({
      ok: false,
      error: 'invalid_summaryStyle',
      message: 'summaryStyle must be a string when provided.',
      meta: { requestId: req.requestId }
    });
  }

  if (typeof summarizeTopK !== 'undefined' && (!Number.isInteger(summarizeTopK) || summarizeTopK <= 0)) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_summarizeTopK',
      message: 'summarizeTopK must be a positive integer when provided.',
      meta: { requestId: req.requestId }
    });
  }

  const effectiveTopK =
    typeof topK === 'number' && Number.isInteger(topK) && topK > 0
      ? Math.min(topK, 100)
      : config.rerankDefaultTopK;

  try {
    const result = await SearchService.endToEndSearch(
      query.trim(),
      effectiveTopK,
      filters,
      Boolean(summarize),
      summaryStyle ?? 'concise',
      summarizeTopK
    );

    return res.json({
      ok: true,
      query: query.trim(),
      topK: effectiveTopK,
      summarize: Boolean(summarize),
      summaryStyle: summaryStyle ?? 'concise',
      summarizeTopK: summarizeTopK ?? effectiveTopK,
      ...result,
      meta: { requestId: req.requestId }
    });
  } catch (error: any) {
    return res.status(500).json({
      ok: false,
      error: 'search_failure',
      message: error?.message || 'End-to-end search failed.',
      meta: { requestId: req.requestId }
    });
  }
});

router.post('/rerank', async (req: Request, res: Response) => {
  const { query, candidates, topK, explain } = req.body as {
    query?: string;
    candidates?: Array<{ resumeId?: string; id?: string; snippet?: string; sourceScore?: number }>;
    topK?: number;
    explain?: boolean;
  };

  if (typeof query !== 'string' || !query.trim()) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_query',
      message: 'Request body must include a non-empty query string.',
      meta: { requestId: req.requestId }
    });
  }

  if (!Array.isArray(candidates) || candidates.length === 0) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_candidates',
      message: 'Request body must include a non-empty candidates array.',
      meta: { requestId: req.requestId }
    });
  }

  const mappedCandidates = candidates
    .map((candidate, index) => {
      const id = typeof candidate.resumeId === 'string' ? candidate.resumeId : typeof candidate.id === 'string' ? candidate.id : `candidate-${index}`;
      const snippet = typeof candidate.snippet === 'string' ? candidate.snippet.trim() : '';
      const sourceScore = typeof candidate.sourceScore === 'number' ? candidate.sourceScore : undefined;
      return { id, snippet, sourceScore };
    })
    .filter((candidate) => candidate.id && candidate.snippet.length > 0);

  if (mappedCandidates.length === 0) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_candidates',
      message: 'Candidates must include at least one item with a non-empty id and snippet.',
      meta: { requestId: req.requestId }
    });
  }

  if (typeof topK !== 'undefined') {
    if (!Number.isInteger(topK) || topK <= 0) {
      return res.status(400).json({
        ok: false,
        error: 'invalid_topK',
        message: 'topK must be a positive integer when provided.',
        meta: { requestId: req.requestId }
      });
    }
  }

  if (typeof explain !== 'undefined' && typeof explain !== 'boolean') {
    return res.status(400).json({
      ok: false,
      error: 'invalid_explain',
      message: 'explain must be a boolean when provided.',
      meta: { requestId: req.requestId }
    });
  }

  if (mappedCandidates.length === 0) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_candidates',
      message: 'Candidates must include at least one item with a non-empty id and snippet.',
      meta: { requestId: req.requestId }
    });
  }

  const effectiveTopK =
    typeof topK === 'number' && Number.isInteger(topK) && topK > 0
      ? Math.min(topK, 100)
      : config.rerankDefaultTopK;

  try {
    const { rankedIds, explanations, fallback, fallbackReason } = await SearchService.rerankSearch(
      query.trim(),
      mappedCandidates,
      Boolean(explain),
      effectiveTopK
    );

    const results = rankedIds.map((id, index) => {
      const candidate = mappedCandidates.find((item) => item.id === id);
      return {
        resumeId: id,
        snippet: candidate?.snippet ?? '',
        sourceScore: candidate?.sourceScore,
        rank: index + 1,
        explanation: explanations?.[id]
      };
    });

    return res.json({
      ok: true,
      query: query.trim(),
      topK: effectiveTopK,
      results,
      rankedIds,
      explanations,
      fallback,
      fallbackReason,
      meta: { requestId: req.requestId }
    });
  } catch (error: any) {
    return res.status(500).json({
      ok: false,
      error: 'rerank_search_failure',
      message: error?.message || 'LLM rerank search failed.',
      meta: { requestId: req.requestId }
    });
  }
});

router.post('/summarize', async (req: Request, res: Response) => {
  const { query, topK, summaryStyle } = req.body as {
    query?: string;
    topK?: number;
    summaryStyle?: string;
  };

  const rawCandidates =
    req.body.candidates ?? req.body.documents ?? req.body.items ?? req.body.results;

  if (!Array.isArray(rawCandidates) || rawCandidates.length === 0) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_candidates',
      message: 'Request body must include a non-empty candidates array (or documents/items/results array).',
      meta: { requestId: req.requestId }
    });
  }

  if (typeof topK !== 'undefined' && (!Number.isInteger(topK) || topK <= 0)) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_topK',
      message: 'topK must be a positive integer when provided.',
      meta: { requestId: req.requestId }
    });
  }

  if (typeof summaryStyle !== 'undefined' && typeof summaryStyle !== 'string') {
    return res.status(400).json({
      ok: false,
      error: 'invalid_summaryStyle',
      message: 'summaryStyle must be a string when provided.',
      meta: { requestId: req.requestId }
    });
  }

  const mappedCandidates = rawCandidates
    .map((candidate: any, index: number) => {
      const id = typeof candidate.resumeId === 'string' ? candidate.resumeId : typeof candidate.id === 'string' ? candidate.id : `candidate-${index}`;
      const snippet = (
        typeof candidate.snippet === 'string'
          ? candidate.snippet
          : typeof candidate.text === 'string'
          ? candidate.text
          : typeof candidate.content === 'string'
          ? candidate.content
          : typeof candidate.description === 'string'
          ? candidate.description
          : ''
      ).trim();
      const sourceScore = typeof candidate.sourceScore === 'number' ? candidate.sourceScore : undefined;
      return { id, snippet, sourceScore };
    })
    .filter((candidate) => candidate.id && candidate.snippet.length > 0);

  if (mappedCandidates.length === 0) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_candidates',
      message: 'Candidates must include at least one item with a non-empty id and snippet.',
      meta: { requestId: req.requestId }
    });
  }

  const effectiveTopK =
    typeof topK === 'number' && Number.isInteger(topK) && topK > 0
      ? Math.min(topK, 100)
      : config.rerankDefaultTopK;

  try {
    const { summaries, overallSummary, fallback, fallbackReason } = await SearchService.summarizeSearch(
      query?.trim() ?? '',
      mappedCandidates,
      summaryStyle ?? 'concise',
      effectiveTopK
    );

    const results = mappedCandidates.slice(0, effectiveTopK).map((candidate, index) => ({
      resumeId: candidate.id,
      snippet: candidate.snippet,
      sourceScore: candidate.sourceScore,
      summary: summaries?.[candidate.id],
      rank: index + 1
    }));

    return res.json({
      ok: true,
      query: query?.trim() ?? '',
      topK: effectiveTopK,
      results,
      summaries,
      overallSummary,
      fallback,
      fallbackReason,
      meta: { requestId: req.requestId }
    });
  } catch (error: any) {
    return res.status(500).json({
      ok: false,
      error: 'summarize_search_failure',
      message: error?.message || 'Search summarization failed.',
      meta: { requestId: req.requestId }
    });
  }
});

export default router;

