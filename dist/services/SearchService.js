"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchService = void 0;
const ResumeRepository_1 = require("../repositories/ResumeRepository");
const EmbeddingService_1 = require("./EmbeddingService");
const LLMService_1 = require("./LLMService");
const config_1 = __importDefault(require("../config"));
class SearchService {
    static async bm25Search(query, topK, filters) {
        return ResumeRepository_1.ResumeRepository.bm25Search(query, topK, filters);
    }
    static async vectorSearch(query, topK, filters) {
        const queryEmbedding = await EmbeddingService_1.EmbeddingService.embed(query);
        return ResumeRepository_1.ResumeRepository.vectorSearch(queryEmbedding, topK, filters);
    }
    static async rerankSearch(query, candidates, explain = false, topK) {
        const effectiveCandidates = typeof topK === 'number' && Number.isInteger(topK) && topK > 0
            ? candidates.slice(0, topK)
            : candidates;
        try {
            return await LLMService_1.LLMService.rerankCandidates(query, effectiveCandidates, explain);
        }
        catch (error) {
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
    static async summarizeSearch(query, candidates, summaryStyle = 'concise', topK) {
        const effectiveCandidates = typeof topK === 'number' && Number.isInteger(topK) && topK > 0
            ? candidates.slice(0, topK)
            : candidates;
        try {
            return await LLMService_1.LLMService.summarizeCandidates(query, effectiveCandidates, summaryStyle);
        }
        catch (error) {
            return {
                summaries: {},
                overallSummary: undefined,
                fallback: true,
                fallbackReason: `llm_failure: ${error?.message || 'unknown'}`
            };
        }
    }
    static buildCandidateSnippet(result) {
        const text = typeof result.text === 'string' ? result.text.trim() : '';
        if (text) {
            return text;
        }
        const fallbackParts = [];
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
        }
        else if (typeof result.skills === 'string' && result.skills.trim()) {
            fallbackParts.push(result.skills.trim());
        }
        return fallbackParts.join(' | ').trim();
    }
    static async endToEndSearch(query, topK, filters, summarize = false, summaryStyle = 'concise', summarizeTopK) {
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
        const { rankedIds, explanations, fallback, fallbackReason } = await this.rerankSearch(query, candidates, false, topK);
        const rankedResults = [];
        rankedIds.forEach((id, index) => {
            const candidate = candidates.find((item) => item.id === id);
            if (candidate) {
                rankedResults.push({
                    ...candidate,
                    rank: index + 1
                });
            }
        });
        let summaries = {};
        let overallSummary;
        let summaryFallback = false;
        let summaryFallbackReason;
        if (summarize) {
            const effectiveSummarizeTopK = typeof summarizeTopK === 'number' && Number.isInteger(summarizeTopK) && summarizeTopK > 0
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
    static async hybridSearch(query, topK, filters) {
        const queryEmbedding = await EmbeddingService_1.EmbeddingService.embed(query);
        const [bm25Results, vectorResults] = await Promise.all([
            ResumeRepository_1.ResumeRepository.bm25Search(query, topK, filters),
            ResumeRepository_1.ResumeRepository.vectorSearch(queryEmbedding, topK, filters)
        ]);
        const bm25Weight = config_1.default.hybridBm25Weight;
        const vectorWeight = config_1.default.hybridVectorWeight;
        const merged = new Map();
        const normalizeId = (id) => String(id ?? 'unknown');
        const addResult = (result, weightedScore, kind) => {
            if (!result || result._id === undefined) {
                return;
            }
            const id = normalizeId(result._id);
            const existing = merged.get(id);
            const base = existing
                ? { ...existing, ...result }
                : { ...result, score: 0 };
            if (kind === 'bm25') {
                base.bm25Score = weightedScore;
            }
            else {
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
exports.SearchService = SearchService;
