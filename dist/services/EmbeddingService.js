"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbeddingService = void 0;
const config_1 = __importDefault(require("../config"));
class EmbeddingService {
    static async embed(input, model) {
        let text = input?.trim();
        const effectiveModel = model?.trim() || config_1.default.mistralEmbeddingModel;
        if (!text) {
            throw new Error('Embedding input is required.');
        }
        const maxLength = 10000;
        if (text.length > maxLength) {
            text = text.slice(0, maxLength);
        }
        if (!config_1.default.mistralApiKey) {
            throw new Error('Mistral API key is not configured. Set MISTRAL_API_KEY in environment.');
        }
        const maxRetries = 3;
        let delayMs = 1000;
        let lastError = null;
        for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
            const response = await fetch(config_1.default.mistralEmbeddingEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${config_1.default.mistralApiKey}`
                },
                body: JSON.stringify({
                    model: effectiveModel,
                    input: text
                })
            });
            if (response.ok) {
                const payload = await response.json();
                const embedding = payload?.data?.[0]?.embedding;
                if (!Array.isArray(embedding) || embedding.some((item) => typeof item !== 'number')) {
                    throw new Error('Mistral embedding response did not contain a valid numeric embedding vector.');
                }
                return embedding;
            }
            const body = await response.text();
            const trimmedBody = body.length > 1000 ? `${body.slice(0, 1000)}...` : body;
            lastError = new Error(`Mistral embedding request failed: ${response.status} ${response.statusText} - ${trimmedBody}`);
            if (response.status === 429 || (response.status >= 500 && response.status < 600)) {
                if (attempt < maxRetries) {
                    await new Promise((resolve) => setTimeout(resolve, delayMs));
                    delayMs *= 2;
                    continue;
                }
            }
            throw lastError;
        }
        throw lastError ?? new Error('Mistral embedding request failed without a response.');
    }
}
exports.EmbeddingService = EmbeddingService;
