import { BM25SearchResult, ResumeRepository } from '../repositories/ResumeRepository';
import { EmbeddingService } from './EmbeddingService';
import { LLMService, RerankCandidate, RerankOutput, SummarizationOutput } from './LLMService';
import config from '../config';

export interface EndToEndSearchResultItem extends RerankCandidate {
  rank: number;
}

export interface EndToEndSearchResult {
  results: EndToEndSearchResultItem[];
  rankedIds: string[];
  explanations?: Record<string, string>;
  summaries?: Record<string, string>;
  overallSummary?: string;
  fallback?: boolean;
  fallbackReason?: string;
}

export class SearchService {
  public static async bm25Search(query: string, topK: number, filters?: Record<string, unknown>): Promise<BM25SearchResult[]> {
    return ResumeRepository.bm25Search(query, topK, filters);
  }

  public static async vectorSearch(query: string, topK: number, filters?: Record<string, unknown>): Promise<BM25SearchResult[]> {
    const queryEmbedding = await EmbeddingService.embed(query);
    return ResumeRepository.vectorSearch(queryEmbedding, topK, filters);
  }

  public static async rerankSearch(
    query: string,
    candidates: RerankCandidate[],
    explain = false,
    topK?: number
  ): Promise<RerankOutput> {
    const effectiveCandidates =
      typeof topK === 'number' && Number.isInteger(topK) && topK > 0
        ? candidates.slice(0, topK)
        : candidates;

    try {
      return await LLMService.rerankCandidates(query, effectiveCandidates, explain);
    } catch (error: any) {
      const fallbackIds = [...effectiveCandidates]
        .sort((a, b) => {
          const aScore = typeof a.sourceScore === 'number' ? a.sourceScore : 0;
          const bScore = typeof b.sourceScore === 'number' ? b.sourceScore : 0;
          return bScore - aScore;
        })
        .map((candidate) => candidate.id);

      return {
        rankedIds: fallbackIds,
        explanations: undefined,
        fallback: true,
        fallbackReason: `llm_failure: ${error?.message || 'unknown'}`
      };
    }
  }

  public static async summarizeSearch(
    query: string,
    candidates: RerankCandidate[],
    summaryStyle = 'concise',
    topK?: number
  ): Promise<SummarizationOutput> {
    const effectiveCandidates =
      typeof topK === 'number' && Number.isInteger(topK) && topK > 0
        ? candidates.slice(0, topK)
        : candidates;

    try {
      return await LLMService.summarizeCandidates(query, effectiveCandidates, summaryStyle);
    } catch (error: any) {
      return {
        summaries: {},
        overallSummary: undefined,
        fallback: true,
        fallbackReason: `llm_failure: ${error?.message || 'unknown'}`
      };
    }
  }

  private static buildCandidateSnippet(result: BM25SearchResult): string {
    const text = typeof result.text === 'string' ? result.text.trim() : '';
    if (text) {
      return text;
    }

    const fallbackParts: string[] = [];
    if (typeof result.experienceSummary === 'string' && result.experienceSummary.trim()) {
      fallbackParts.push(result.experienceSummary.trim());
    }

    const fields = [result.role, result.company, result.location];
    for (const field of fields) {
      if (typeof field === 'string' && field.trim()) {
        fallbackParts.push(field.trim());
      }
    }

    if (Array.isArray(result.skills) && result.skills.length > 0) {
      fallbackParts.push(result.skills.filter((item) => typeof item === 'string').join(', '));
    } else if (typeof result.skills === 'string' && result.skills.trim()) {
      fallbackParts.push(result.skills.trim());
    }

    return fallbackParts.join(' | ').trim();
  }

  public static async endToEndSearch(
    query: string,
    topK: number,
    filters?: Record<string, unknown>,
    summarize = false,
    summaryStyle = 'concise',
    summarizeTopK?: number
  ): Promise<EndToEndSearchResult> {
    const mergedResults = await this.hybridSearch(query, topK, filters);

    const candidates = mergedResults
      .map((result) => ({
        id: String(result._id ?? ''),
        snippet: this.buildCandidateSnippet(result),
        sourceScore: typeof result.score === 'number' ? result.score : 0
      }))
      .filter((candidate) => candidate.id && candidate.snippet.length > 0);

    if (candidates.length === 0) {
      return {
        results: [],
        rankedIds: [],
        fallback: true,
        fallbackReason: 'no_candidates_with_valid_snippets'
      };
    }

    const { rankedIds, explanations, fallback, fallbackReason } = await this.rerankSearch(
      query,
      candidates,
      false,
      topK
    );

    const rankedResults: EndToEndSearchResultItem[] = [];
    rankedIds.forEach((id, index) => {
      const candidate = candidates.find((item) => item.id === id);
      if (candidate) {
        rankedResults.push({
          ...candidate,
          rank: index + 1
        });
      }
    });

    let summaries: Record<string, string> = {};
    let overallSummary: string | undefined;
    let summaryFallback = false;
    let summaryFallbackReason: string | undefined;

    if (summarize) {
      const effectiveSummarizeTopK =
        typeof summarizeTopK === 'number' && Number.isInteger(summarizeTopK) && summarizeTopK > 0
          ? Math.min(summarizeTopK, topK)
          : topK;

      const summarization = await this.summarizeSearch(query, candidates, summaryStyle, effectiveSummarizeTopK);
      summaries = summarization.summaries;
      overallSummary = summarization.overallSummary;
      summaryFallback = Boolean(summarization.fallback);
      summaryFallbackReason = summarization.fallbackReason;
    }

    const combinedFallback = fallback || summaryFallback;
    const combinedFallbackReason = [fallbackReason, summaryFallbackReason].filter(Boolean).join(' | ');

    const results = rankedResults.map((item) => ({
      ...item,
      summary: summarize ? summaries[item.id] : undefined
    }));

    return {
      results,
      rankedIds,
      explanations,
      summaries: Object.keys(summaries).length > 0 ? summaries : undefined,
      overallSummary,
      fallback: combinedFallback || undefined,
      fallbackReason: combinedFallbackReason || undefined
    };
  }

  public static async hybridSearch(query: string, topK: number, filters?: Record<string, unknown>): Promise<BM25SearchResult[]> {
    const queryEmbedding = await EmbeddingService.embed(query);
    const [bm25Results, vectorResults] = await Promise.all([
      ResumeRepository.bm25Search(query, topK, filters),
      ResumeRepository.vectorSearch(queryEmbedding, topK, filters)
    ]);

    const bm25Weight = config.hybridBm25Weight;
    const vectorWeight = config.hybridVectorWeight;

    const merged = new Map<string, BM25SearchResult & { score: number; bm25Score?: number; vectorScore?: number }>();

    const normalizeId = (id: unknown) => String(id ?? 'unknown');

    const addResult = (result: BM25SearchResult, weightedScore: number, kind: 'bm25' | 'vector') => {
      if (!result || result._id === undefined) {
        return;
      }
      const id = normalizeId(result._id);
      const existing = merged.get(id);
      const base: BM25SearchResult & { score: number; bm25Score?: number; vectorScore?: number } = existing
        ? { ...existing, ...result }
        : { ...result, score: 0 };

      if (kind === 'bm25') {
        base.bm25Score = weightedScore;
      } else {
        base.vectorScore = weightedScore;
      }

      base.score = (existing?.score ?? 0) + weightedScore;
      merged.set(id, base);
    };

    bm25Results.forEach((result) => addResult(result, (result.score ?? 0) * bm25Weight, 'bm25'));
    vectorResults.forEach((result) => addResult(result, (result.score ?? 0) * vectorWeight, 'vector'));

    return Array.from(merged.values())
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .slice(0, topK);
  }
}
