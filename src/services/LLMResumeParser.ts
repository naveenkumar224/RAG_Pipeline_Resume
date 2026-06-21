import config from '../config';

export default class LLMResumeParser {
  public async parseResume(rawText: string): Promise<Record<string, any>> {
    if (!config.mistralApiKey) {
      throw new Error('MISTRAL_API_KEY is required for LLM parsing. Set USE_LLM_PARSER=false to use the algorithm parser.');
    }

    const prompt = `Extract the resume fields below and return valid JSON only with keys: name, email, phone, location, skills, company, role, education, totalExperience.\n\nResume text:\n${rawText}`;

    const response = await fetch(config.mistralLlmEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.mistralApiKey}`
      },
      body: JSON.stringify({
        model: config.mistralLlmModel,
        input: prompt,
        temperature: 0.0,
        max_output_tokens: 512
      })
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Mistral LLM request failed: ${response.status} ${response.statusText} - ${body}`);
    }

    const payload = await response.json();
    const text = this.extractText(payload);
    return this.parseJsonResponse(text);
  }

  private extractText(payload: any): string {
    if (!payload) return '';

    if (typeof payload === 'string') {
      return payload;
    }

    const candidate = this.findText(payload);
    if (candidate) return candidate;

    return JSON.stringify(payload);
  }

  private findText(obj: any): string | undefined {
    if (!obj || typeof obj !== 'object') return undefined;

    if (typeof obj.text === 'string' && obj.text.trim()) {
      return obj.text;
    }

    if (Array.isArray(obj)) {
      for (const item of obj) {
        const result = this.findText(item);
        if (result) return result;
      }
      return undefined;
    }

    for (const key of Object.keys(obj)) {
      const value = obj[key];
      const found = this.findText(value);
      if (found) return found;
    }

    return undefined;
  }

  private parseJsonResponse(text: string): Record<string, any> {
    const trimmed = text.trim();
    const jsonText = this.extractJson(trimmed);
    if (!jsonText) {
      throw new Error('LLM response did not contain valid JSON output.');
    }

    try {
      return JSON.parse(jsonText);
    } catch (error) {
      throw new Error(`Failed to parse JSON from LLM output: ${error}`);
    }
  }

  private extractJson(text: string): string | undefined {
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
      return undefined;
    }
    return text.slice(firstBrace, lastBrace + 1);
  }
}
