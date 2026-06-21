import config from '../config';

export interface RerankCandidate {
  id: string;
  snippet: string;
  sourceScore?: number;
}

export interface RerankOutput {
  rankedIds: string[];
  explanations?: Record<string, string>;
  fallback?: boolean;
  fallbackReason?: string;
}

export interface SummarizationOutput {
  summaries: Record<string, string>;
  overallSummary?: string;
  fallback?: boolean;
  fallbackReason?: string;
}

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
export class LLMService {
  public static async rerankCandidates(
    query: string,
    candidates: RerankCandidate[],
    explain = false
  ): Promise<RerankOutput> {
    if (!query?.trim()) {
      throw new Error('Query is required for reranking.');
    }

    if (!Array.isArray(candidates) || candidates.length === 0) {
      throw new Error('Candidates array is required for reranking.');
    }

    const validCandidateIds = new Set(candidates.map((candidate) => candidate.id));
    const prompt = this.buildPrompt(query.trim(), candidates, explain);

    try {
      const rawOutput = await this.callLlm(
        [
          { role: 'system', content: RE_RANK_SYSTEM_PROMPT },
          { role: 'user', content: prompt }
        ],
        config.groqRerankModel
      );
      return this.parseRerankOutput(rawOutput, validCandidateIds);
    } catch (firstError) {
      const retryPrompt = `${prompt}\n\nYou must ONLY return valid JSON matching the schema: ${JSON_SCHEMA}`;
      try {
        const retryOutput = await this.callLlm(
          [
            { role: 'system', content: RE_RANK_SYSTEM_PROMPT },
            { role: 'user', content: retryPrompt }
          ],
          config.groqRerankModel
        );
        return this.parseRerankOutput(retryOutput, validCandidateIds);
      } catch (retryError: any) {
        throw new Error(`LLM rerank failed after retry: ${retryError?.message || String(retryError)}`);
      }
    }
  }

  private static buildPrompt(query: string, candidates: RerankCandidate[], explain: boolean): string {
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

  private static buildSummarizationPrompt(query: string, candidates: RerankCandidate[], summaryStyle: string): string {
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

  public static async summarizeCandidates(
    query: string,
    candidates: RerankCandidate[],
    summaryStyle = 'concise'
  ): Promise<SummarizationOutput> {
    if (!Array.isArray(candidates) || candidates.length === 0) {
      throw new Error('Candidates array is required for summarization.');
    }

    const validCandidateIds = new Set(candidates.map((candidate) => candidate.id));
    const prompt = this.buildSummarizationPrompt(query.trim(), candidates, summaryStyle);

    try {
      const rawOutput = await this.callLlm(
        [
          { role: 'system', content: SUMMARY_SYSTEM_PROMPT },
          { role: 'user', content: prompt }
        ],
        config.groqSummarizeModel
      );
      return this.parseSummarizationOutput(rawOutput, validCandidateIds);
    } catch (firstError) {
      const retryPrompt = `${prompt}\n\nYou must ONLY return valid JSON matching the schema: ${SUMMARY_JSON_SCHEMA}`;
      try {
        const retryOutput = await this.callLlm(
          [
            { role: 'system', content: SUMMARY_SYSTEM_PROMPT },
            { role: 'user', content: retryPrompt }
          ],
          config.groqSummarizeModel
        );
        return this.parseSummarizationOutput(retryOutput, validCandidateIds);
      } catch (retryError: any) {
        throw new Error(`LLM summarization failed after retry: ${retryError?.message || String(retryError)}`);
      }
    }
  }

  private static async callLlm(messages: { role: string; content: string }[], model: string): Promise<string> {
    if (!config.groqApiKey) {
      throw new Error('GROQ API key is not configured. Set GROQ_API_KEY in environment.');
    }

    const endpointBase = config.groqLlmEndpoint.replace(/\/+$/, '');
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
          Authorization: `Bearer ${config.groqApiKey}`
        },
        body: JSON.stringify(requestBody)
      });
    } catch (error: any) {
      const code = error?.code ? ` (${error.code})` : '';
      const name = error?.name ? ` ${error.name}` : '';
      throw new Error(
        `GROQ LLM request failed${code}${name}: ${error?.message || String(error)} - endpoint=${endpoint}`
      );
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

  private static extractJsonString(text: string): string {
    let normalized = text.trim();
    normalized = normalized.replace(/```(?:json)?\n?/g, '').replace(/```$/g, '').trim();

    const firstJsonChar = normalized.search(/[\{\[]/);
    const lastJsonChar = Math.max(normalized.lastIndexOf('}'), normalized.lastIndexOf(']'));
    if (firstJsonChar !== -1 && lastJsonChar !== -1 && lastJsonChar >= firstJsonChar) {
      normalized = normalized.slice(firstJsonChar, lastJsonChar + 1).trim();
    }

    return normalized;
  }

  private static extractText(payload: any): string | null {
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

  private static buildRerankOutput(rawText: string, validCandidateIds: Set<string>): RerankOutput {
    return this.parseRerankOutput(rawText, validCandidateIds);
  }

  private static parseRerankOutput(text: string, validCandidateIds: Set<string>): RerankOutput {
    const normalized = this.extractJsonString(text);
    const json = JSON.parse(normalized);

    if (!json || !Array.isArray(json.rankedIds)) {
      throw new Error('LLM re-ranker response did not contain rankedIds array.');
    }

    const rankedIds: string[] = json.rankedIds.map((value: unknown) => String(value));
    if (rankedIds.length === 0) {
      throw new Error('LLM re-ranker response returned an empty rankedIds array.');
    }

    const unknownIds = rankedIds.filter((id: string) => !validCandidateIds.has(id));
    if (unknownIds.length > 0) {
      throw new Error(`LLM re-ranker returned unknown candidate ids: ${unknownIds.join(', ')}`);
    }

    const output: RerankOutput = {
      rankedIds
    };

    if (json.explanations && typeof json.explanations === 'object') {
      output.explanations = Object.fromEntries(
        Object.entries(json.explanations).map(([key, value]) => [key, String(value)])
      );
    }

    return output;
  }

  private static parseSummarizationOutput(text: string, validCandidateIds: Set<string>): SummarizationOutput {
    const normalized = this.extractJsonString(text);
    const json = JSON.parse(normalized);

    if (!json || typeof json.summaries !== 'object' || json.summaries === null) {
      throw new Error('LLM summarization response did not contain summaries object.');
    }

    const summaries: Record<string, string> = {};
    for (const [key, value] of Object.entries(json.summaries)) {
      if (!validCandidateIds.has(key)) {
        throw new Error(`LLM summarization returned unknown candidate id: ${key}`);
      }
      summaries[key] = String(value);
    }

    const output: SummarizationOutput = { summaries };

    if (json.overallSummary && typeof json.overallSummary === 'string') {
      output.overallSummary = json.overallSummary;
    }

    return output;
  }
}
