"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv = __importStar(require("dotenv"));
dotenv.config();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const MONGO_URI = process.env.MONGO_URI || '';
const MONGO_DB_NAME = process.env.MONGO_DB_NAME || 'resumes_db';
const REQUEST_SIZE_LIMIT = process.env.REQUEST_SIZE_LIMIT || '200kb';
const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY || '';
const MISTRAL_EMBEDDING_MODEL = process.env.MISTRAL_EMBEDDING_MODEL || 'mistral-embed';
const MISTRAL_EMBEDDING_ENDPOINT = process.env.MISTRAL_EMBEDDING_ENDPOINT || 'https://api.mistral.ai/v1/embeddings';
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GROQ_LLM_MODEL = process.env.GROQ_LLM_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct';
const GROQ_RERANK_MODEL = process.env.GROQ_RERANK_MODEL || GROQ_LLM_MODEL;
const GROQ_SUMMARIZE_MODEL = process.env.GROQ_SUMMARIZE_MODEL || GROQ_LLM_MODEL;
const GROQ_LLM_ENDPOINT = process.env.GROQ_LLM_ENDPOINT || 'https://api.groq.com/openai/v1';
const MISTRAL_LLM_MODEL = process.env.MISTRAL_LLM_MODEL || 'mistral-7';
const MISTRAL_LLM_ENDPOINT = process.env.MISTRAL_LLM_ENDPOINT || 'https://api.mistral.ai/v1/generate';
const USE_LLM_PARSER = process.env.USE_LLM_PARSER === 'true';
const RERANK_DEFAULT_TOP_K = process.env.RERANK_TOP_K ? Number(process.env.RERANK_TOP_K) : 10;
const EMBEDDING_DIM = process.env.EMBEDDING_DIM ? Number(process.env.EMBEDDING_DIM) : 1024;
const MONGO_COLLECTION = process.env.MONGO_COLLECTION || 'resumes';
const VECTOR_EMBEDDING_FIELD = process.env.VECTOR_EMBEDDING_FIELD || 'embedding';
const BM25_DEFAULT_TOP_K = process.env.BM25_TOP_K ? Number(process.env.BM25_TOP_K) : 20;
const VECTOR_DEFAULT_TOP_K = process.env.VECTOR_TOP_K ? Number(process.env.VECTOR_TOP_K) : 20;
const BM25_INDEX_NAME = process.env.MONGO_BM25_INDEX_NAME || 'default';
const VECTOR_INDEX_NAME = process.env.MONGO_VECTOR_INDEX_NAME || 'vector_index';
const HYBRID_DEFAULT_TOP_K = process.env.HYBRID_TOP_K ? Number(process.env.HYBRID_TOP_K) : 20;
const HYBRID_BM25_WEIGHT = process.env.HYBRID_BM25_WEIGHT ? Number(process.env.HYBRID_BM25_WEIGHT) : 0.5;
const HYBRID_VECTOR_WEIGHT = process.env.HYBRID_VECTOR_WEIGHT ? Number(process.env.HYBRID_VECTOR_WEIGHT) : 0.5;
const MONGO_TLS = process.env.MONGO_TLS === 'true';
const MONGO_TLS_ALLOW_INVALID_CERTS = process.env.MONGO_TLS_ALLOW_INVALID_CERTS === 'true';
const BM25_SEARCH_FIELDS = process.env.BM25_SEARCH_FIELDS
    ? process.env.BM25_SEARCH_FIELDS.split(',').map((value) => value.trim()).filter(Boolean)
    : ['text', 'skills', 'role', 'company', 'location', 'experienceSummary'];
const EXPERIENCE_FIELDS = [];
const RELEVANT_EXPERIENCE_FIELDS = [];
exports.default = {
    port: PORT,
    mongoUri: MONGO_URI,
    mongoDbName: MONGO_DB_NAME,
    requestSizeLimit: REQUEST_SIZE_LIMIT,
    mistralApiKey: MISTRAL_API_KEY,
    mistralEmbeddingModel: MISTRAL_EMBEDDING_MODEL,
    mistralEmbeddingEndpoint: MISTRAL_EMBEDDING_ENDPOINT,
    embeddingDim: EMBEDDING_DIM,
    mongoCollection: MONGO_COLLECTION,
    vectorEmbeddingField: VECTOR_EMBEDDING_FIELD,
    bm25DefaultTopK: BM25_DEFAULT_TOP_K,
    vectorDefaultTopK: VECTOR_DEFAULT_TOP_K,
    bm25IndexName: BM25_INDEX_NAME,
    vectorIndexName: VECTOR_INDEX_NAME,
    mongoTls: MONGO_TLS,
    mongoTlsAllowInvalidCertificates: MONGO_TLS_ALLOW_INVALID_CERTS,
    bm25SearchFields: BM25_SEARCH_FIELDS,
    experienceFields: EXPERIENCE_FIELDS,
    relevantExperienceFields: RELEVANT_EXPERIENCE_FIELDS,
    hybridDefaultTopK: HYBRID_DEFAULT_TOP_K,
    hybridBm25Weight: HYBRID_BM25_WEIGHT,
    hybridVectorWeight: HYBRID_VECTOR_WEIGHT,
    rerankDefaultTopK: RERANK_DEFAULT_TOP_K,
    groqApiKey: GROQ_API_KEY,
    groqLlmModel: GROQ_LLM_MODEL,
    groqRerankModel: GROQ_RERANK_MODEL,
    groqSummarizeModel: GROQ_SUMMARIZE_MODEL,
    groqLlmEndpoint: GROQ_LLM_ENDPOINT,
    mistralLlmModel: MISTRAL_LLM_MODEL,
    mistralLlmEndpoint: MISTRAL_LLM_ENDPOINT,
    useLlmParser: USE_LLM_PARSER
};
