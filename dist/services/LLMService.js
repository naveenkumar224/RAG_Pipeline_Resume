"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LLMService = void 0;
const config_1 = __importDefault(require("../config"));
const RE_RANK_SYSTEM_PROMPT = `You are a deterministic re-ranker specialized for matching job queries to candidate resumes. Input JSON: {
  "query": string,
  "candidates": [{ "id": string, "snippet": string, "sourceScore": number? }],
  "explain": boolean?
}
Task: Return a JSON object with a \"rankedIds\" array (ordered most→least relevant) and optional \"explanations\" when \"explain=true\".
Rules: base ranking only on semantic fit between query and snippet. Do not invent facts or modify candidate text. Keep explanations factual and cite the snippet when possible.
Important: return raw JSON only. Do not wrap the JSON in markdown, backticks, code fences, or additional text.
Output schema (strict):
{
  "rankedIds": ["id1","id2",...],
  "explanations"?: {"id1":"reason text","id2":"reason text"}
}`;
const SUMMARY_SYSTEM_PROMPT = `You are a summarization specialist for candidate resume snippets. Input JSON: {
  "query": string,
  "summaryStyle": string,
  "candidates": [{ "id": string, "snippet": string, "sourceScore": number? }]
}
Task: Return a JSON object with a \"summaries\" object mapping candidate ids to concise summaries, and optionally an \"overallSummary\" if the query is provided.
Rules: Base summaries only on the snippet text. Do not invent new facts or add information not present in the snippets. Keep summaries clear, precise, and aligned with the requested summaryStyle.
Important: return raw JSON only. Do not wrap the JSON in markdown, backticks, code fences, or additional text.
Output schema (strict):
{
  "summaries": {"id1": "summary text", "id2": "summary text", ...},
  "overallSummary"?: "summary text"
}`;
const JSON_SCHEMA = `{
  "rankedIds": ["id1","id2",...],
  "explanations"?: {"id1":"reason text","id2":"reason text"}
}`;
const SUMMARY_JSON_SCHEMA = `{
  "summaries": {"id1": "summary text", "id2": "summary text", ...},
  "overallSummary"?: "summary text"
}`;
// Reranking uses GROQ as the LLM backend. Mistral is used only for embeddings in this project.
class LLMService {
    static async rerankCandidates(query, candidates, explain = false) {
        if (!query?.trim()) {
            throw new Error('Query is required for reranking.');
        }
        if (!Array.isArray(candidates) || candidates.length === 0) {
            throw new Error('Candidates array is required for reranking.');
        }
        const validCandidateIds = new Set(candidates.map((candidate) => candidate.id));
        const prompt = this.buildPrompt(query.trim(), candidates, explain);
        try {
            const rawOutput = await this.callLlm([
                { role: 'system', content: RE_RANK_SYSTEM_PROMPT },
                { role: 'user', content: prompt }
            ], config_1.default.groqRerankModel);
            return this.parseRerankOutput(rawOutput, validCandidateIds);
        }
        catch (firstError) {
            const retryPrompt = `${prompt}\n\nYou must ONLY return valid JSON matching the schema: ${JSON_SCHEMA}`;
            try {
                const retryOutput = await this.callLlm([
                    { role: 'system', content: RE_RANK_SYSTEM_PROMPT },
                    { role: 'user', content: retryPrompt }
                ], config_1.default.groqRerankModel);
                return this.parseRerankOutput(retryOutput, validCandidateIds);
            }
            catch (retryError) {
                throw new Error(`LLM rerank failed after retry: ${retryError?.message || String(retryError)}`);
            }
        }
    }
    static buildPrompt(query, candidates, explain) {
        const requestPayload = {
            query,
            candidates: candidates.map((candidate) => ({
                id: candidate.id,
                snippet: candidate.snippet,
                sourceScore: candidate.sourceScore
            })),
            explain
        };
        return `Input:\n${JSON.stringify(requestPayload, null, 2)}\n\nONLY_RETURN_JSON matching the schema above. Do not wrap the JSON in markdown, backticks, or code fences.`;
    }
    static buildSummarizationPrompt(query, candidates, summaryStyle) {
        const requestPayload = {
            query,
            summaryStyle,
            candidates: candidates.map((candidate) => ({
                id: candidate.id,
                snippet: candidate.snippet,
                sourceScore: candidate.sourceScore
            }))
        };
        return `Input:\n${JSON.stringify(requestPayload, null, 2)}\n\nONLY_RETURN_JSON matching the schema above. Do not wrap the JSON in markdown, backticks, or code fences.`;
    }
    static async summarizeCandidates(query, candidates, summaryStyle = 'concise') {
        if (!Array.isArray(candidates) || candidates.length === 0) {
            throw new Error('Candidates array is required for summarization.');
        }
        const validCandidateIds = new Set(candidates.map((candidate) => candidate.id));
        const prompt = this.buildSummarizationPrompt(query.trim(), candidates, summaryStyle);
        try {
            const rawOutput = await this.callLlm([
                { role: 'system', content: SUMMARY_SYSTEM_PROMPT },
                { role: 'user', content: prompt }
            ], config_1.default.groqSummarizeModel);
            return this.parseSummarizationOutput(rawOutput, validCandidateIds);
        }
        catch (firstError) {
            const retryPrompt = `${prompt}\n\nYou must ONLY return valid JSON matching the schema: ${SUMMARY_JSON_SCHEMA}`;
            try {
                const retryOutput = await this.callLlm([
                    { role: 'system', content: SUMMARY_SYSTEM_PROMPT },
                    { role: 'user', content: retryPrompt }
                ], config_1.default.groqSummarizeModel);
                return this.parseSummarizationOutput(retryOutput, validCandidateIds);
            }
            catch (retryError) {
                throw new Error(`LLM summarization failed after retry: ${retryError?.message || String(retryError)}`);
            }
        }
    }
    static async callLlm(messages, model) {
        if (!config_1.default.groqApiKey) {
            throw new Error('GROQ API key is not configured. Set GROQ_API_KEY in environment.');
        }
        const endpointBase = config_1.default.groqLlmEndpoint.replace(/\/+$/, '');
        const endpoint = endpointBase.endsWith('/chat/completions')
            ? endpointBase
            : `${endpointBase}/chat/completions`;
        const requestBody = {
            model,
            messages,
            temperature: 0.0,
            max_completion_tokens: 512
        };
        let response;
        try {
            response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${config_1.default.groqApiKey}`
                },
                body: JSON.stringify(requestBody)
            });
        }
        catch (error) {
            const code = error?.code ? ` (${error.code})` : '';
            const name = error?.name ? ` ${error.name}` : '';
            throw new Error(`GROQ LLM request failed${code}${name}: ${error?.message || String(error)} - endpoint=${endpoint}`);
        }
        if (!response.ok) {
            const body = await response.text();
            throw new Error(`LLM request failed: ${response.status} ${response.statusText} - ${body}`);
        }
        const payload = await response.json();
        const text = this.extractText(payload);
        if (!text || typeof text !== 'string') {
            throw new Error('LLM did not return a valid text response.');
        }
        return text.trim();
    }
    static extractJsonString(text) {
        let normalized = text.trim();
        normalized = normalized.replace(/```(?:json)?\n?/g, '').replace(/```$/g, '').trim();
        const firstJsonChar = normalized.search(/[\{\[]/);
        const lastJsonChar = Math.max(normalized.lastIndexOf('}'), normalized.lastIndexOf(']'));
        if (firstJsonChar !== -1 && lastJsonChar !== -1 && lastJsonChar >= firstJsonChar) {
            normalized = normalized.slice(firstJsonChar, lastJsonChar + 1).trim();
        }
        return normalized;
    }
    static extractText(payload) {
        if (!payload) {
            return null;
        }
        if (typeof payload.output === 'string') {
            return payload.output;
        }
        if (Array.isArray(payload.output) && payload.output.length > 0) {
            const first = payload.output[0];
            if (typeof first === 'string') {
                return first;
            }
            if (typeof first?.content === 'string') {
                return first.content;
            }
            if (typeof first?.text === 'string') {
                return first.text;
            }
        }
        if (Array.isArray(payload.choices) && payload.choices.length > 0) {
            const first = payload.choices[0];
            if (typeof first?.message?.content === 'string') {
                return first.message.content;
            }
            if (typeof first?.text === 'string') {
                return first.text;
            }
        }
        if (typeof payload.text === 'string') {
            return payload.text;
        }
        return null;
    }
    static buildRerankOutput(rawText, validCandidateIds) {
        return this.parseRerankOutput(rawText, validCandidateIds);
    }
    static parseRerankOutput(text, validCandidateIds) {
        const normalized = this.extractJsonString(text);
        const json = JSON.parse(normalized);
        if (!json || !Array.isArray(json.rankedIds)) {
            throw new Error('LLM re-ranker response did not contain rankedIds array.');
        }
        const rankedIds = json.rankedIds.map((value) => String(value));
        if (rankedIds.length === 0) {
            throw new Error('LLM re-ranker response returned an empty rankedIds array.');
        }
        const unknownIds = rankedIds.filter((id) => !validCandidateIds.has(id));
        if (unknownIds.length > 0) {
            throw new Error(`LLM re-ranker returned unknown candidate ids: ${unknownIds.join(', ')}`);
        }
        const output = {
            rankedIds
        };
        if (json.explanations && typeof json.explanations === 'object') {
            output.explanations = Object.fromEntries(Object.entries(json.explanations).map(([key, value]) => [key, String(value)]));
        }
        return output;
    }
    static parseSummarizationOutput(text, validCandidateIds) {
        const normalized = this.extractJsonString(text);
        const json = JSON.parse(normalized);
        if (!json || typeof json.summaries !== 'object' || json.summaries === null) {
            throw new Error('LLM summarization response did not contain summaries object.');
        }
        const summaries = {};
        for (const [key, value] of Object.entries(json.summaries)) {
            if (!validCandidateIds.has(key)) {
                throw new Error(`LLM summarization returned unknown candidate id: ${key}`);
            }
            summaries[key] = String(value);
        }
        const output = { summaries };
        if (json.overallSummary && typeof json.overallSummary === 'string') {
            output.overallSummary = json.overallSummary;
        }
        return output;
    }
}
exports.LLMService = LLMService;
