"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const config_1 = __importDefault(require("../config"));
const ResumeParserService_1 = __importDefault(require("./ResumeParserService"));
const AlgorithmResumeParser_1 = __importDefault(require("./AlgorithmResumeParser"));
const LLMResumeParser_1 = __importDefault(require("./LLMResumeParser"));
const EmbeddingService_1 = require("./EmbeddingService");
const ResumeingestionRepository_1 = __importDefault(require("../repositories/ResumeingestionRepository"));
const ApiError_1 = require("../errors/ApiError");
const logger_1 = __importDefault(require("../middleware/logger"));
class ResumeingestionService {
    constructor() {
        this.parser = new ResumeParserService_1.default();
        this.algorithmParser = new AlgorithmResumeParser_1.default();
        this.llmParser = new LLMResumeParser_1.default();
        this.repository = new ResumeingestionRepository_1.default();
    }
    async injectResume(file) {
        // Return basic metadata about the stored file for now.
        const storedName = file.filename || '';
        const destination = file.destination || '';
        const filePath = file.path || (destination && storedName ? `${destination}/${storedName}` : undefined);
        return {
            originalName: file.originalname,
            storedName,
            path: filePath,
            size: file.size,
            mimeType: file.mimetype
        };
    }
    async extractText(filePath, mimeType) {
        return this.parser.extractText(filePath, mimeType);
    }
    async cleanText(rawText) {
        return this.parser.cleanText(rawText);
    }
    async parseResume(rawText) {
        return this.algorithmParser.parseResume(rawText);
    }
    async llmParse(rawText) {
        if (config_1.default.useLlmParser) {
            return this.llmParser.parseResume(rawText);
        }
        return this.algorithmParser.parseResume(rawText);
    }
    async detectSkills(rawText) {
        return this.algorithmParser.detectSkills(rawText);
    }
    async generateEmbedding(input, model) {
        const embeddingModel = model?.trim() || config_1.default.mistralEmbeddingModel;
        return EmbeddingService_1.EmbeddingService.embed(input, embeddingModel);
    }
    async buildResumeDocument(file, requestId) {
        const storedName = file.filename || '';
        const destination = file.destination || '';
        const filePath = file.path || (destination && storedName ? `${destination}/${storedName}` : undefined);
        if (!filePath) {
            throw new ApiError_1.ApiError(400, 'invalid_file', 'Uploaded file path could not be determined.');
        }
        const logContext = {
            requestId: requestId || 'unknown',
            fileName: storedName,
            filePath
        };
        const extractStart = Date.now();
        const rawText = await this.extractText(filePath);
        const extractMs = Date.now() - extractStart;
        if (!rawText || !rawText.trim()) {
            throw new ApiError_1.ApiError(400, 'empty_resume_text', 'Resume extraction produced no text.');
        }
        const cleanedText = await this.cleanText(rawText);
        if (!cleanedText || !cleanedText.trim()) {
            throw new ApiError_1.ApiError(400, 'empty_resume_text', 'Cleaned resume text is empty.');
        }
        const parseStart = Date.now();
        const parsed = await this.llmParse(cleanedText);
        const parseMs = Date.now() - parseStart;
        if (!parsed || typeof parsed !== 'object') {
            throw new ApiError_1.ApiError(500, 'parsing_failure', 'Resume parsing failed to produce structured data.');
        }
        const skills = Array.isArray(parsed.skills) && parsed.skills.length > 0
            ? parsed.skills.map((skill) => String(skill).trim()).filter(Boolean)
            : await this.detectSkills(cleanedText);
        const embeddingInput = `Name: ${parsed.name || ''}\nRole: ${parsed.role || ''}\nCompany: ${parsed.company || ''}\nSkills: ${skills.join(', ')}\n${cleanedText}`;
        const embeddingStart = Date.now();
        let embedding;
        try {
            embedding = await this.generateEmbedding(embeddingInput);
        }
        catch (err) {
            throw new ApiError_1.ApiError(502, 'embedding_failure', err.message || 'Embedding generation failed.', { originalError: err });
        }
        const embeddingMs = Date.now() - embeddingStart;
        const document = {
            fileName: storedName,
            filePath,
            rawText: cleanedText,
            ...parsed,
            skills,
            embedding,
            embeddingModel: config_1.default.mistralEmbeddingModel,
            embeddingDimension: embedding.length
        };
        logger_1.default.info({
            ...logContext,
            extractMs,
            parseMs,
            embeddingMs,
            totalSteps: 5
        }, 'Resume document prepared');
        return document;
    }
    async ingestResume(file, requestId) {
        const document = await this.buildResumeDocument(file, requestId);
        return this.storeResume(document);
    }
    async ingestLocalResume(filePath, requestId, batchId, batchSequence) {
        const file = {
            filename: path_1.default.basename(filePath),
            destination: path_1.default.dirname(filePath),
            path: filePath,
            mimetype: this.getMimeTypeFromPath(filePath)
        };
        const document = await this.buildResumeDocument(file, requestId);
        const batchDocument = {
            ...document,
            batchId,
            batchSequence,
            status: 'SUCCESS'
        };
        return this.storeResume(batchDocument);
    }
    getMimeTypeFromPath(filePath) {
        const extension = path_1.default.extname(filePath).toLowerCase();
        switch (extension) {
            case '.pdf':
                return 'application/pdf';
            case '.docx':
                return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
            default:
                return 'application/octet-stream';
        }
    }
    async storeResume(document) {
        const skills = Array.isArray(document.skills)
            ? document.skills
            : typeof document.skills === 'string'
                ? document.skills
                    .split(',')
                    .map((item) => item.trim())
                    .filter(Boolean)
                : [];
        const normalizedDocument = {
            ...document,
            skills,
            embeddingDimension: Array.isArray(document.embedding) ? document.embedding.length : document.embeddingDimension,
            processedAt: document.processedAt ?? new Date(),
            createdAt: new Date()
        };
        try {
            return await this.repository.saveResume(normalizedDocument);
        }
        catch (err) {
            throw new ApiError_1.ApiError(500, 'mongo_save_failure', 'Failed to save resume document.', { originalError: err.message || err });
        }
    }
}
exports.default = ResumeingestionService;
