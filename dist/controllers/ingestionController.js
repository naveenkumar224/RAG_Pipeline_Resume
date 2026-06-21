"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ResumeingestionService_1 = __importDefault(require("../services/ResumeingestionService"));
const ApiError_1 = require("../errors/ApiError");
const service = new ResumeingestionService_1.default();
const handleAsync = (fn) => {
    return async (req, res, next) => {
        try {
            await fn(req, res);
        }
        catch (err) {
            next(err);
        }
    };
};
exports.default = {
    injectResume: handleAsync(async (req, res) => {
        const file = req.file;
        if (!file) {
            res.status(400).json({ error: 'no_file_provided' });
            return;
        }
        const result = await service.injectResume(file);
        res.status(200).json({ ok: true, file: result });
    }),
    extractText: handleAsync(async (req, res) => {
        const file = req.file;
        const filePath = (req.body && req.body.filePath) || (file && file.path);
        if (!filePath) {
            res.status(400).json({ error: 'no_file_path' });
            return;
        }
        const text = await service.extractText(String(filePath));
        res.status(200).json({ ok: true, rawText: text });
    }),
    cleanText: handleAsync(async (req, res) => {
        const rawText = req.body?.rawText;
        if (!rawText || typeof rawText !== 'string') {
            res.status(400).json({ error: 'rawText is required and must be a string' });
            return;
        }
        const cleaned = await service.cleanText(rawText);
        res.status(200).json({ ok: true, cleanedText: cleaned });
    }),
    parseResume: handleAsync(async (req, res) => {
        const rawText = req.body?.rawText;
        if (!rawText || typeof rawText !== 'string') {
            res.status(400).json({ error: 'rawText is required and must be a string' });
            return;
        }
        const parsed = await service.parseResume(rawText);
        res.status(200).json({ ok: true, parsed });
    }),
    detectSkills: handleAsync(async (req, res) => {
        const rawText = req.body?.rawText;
        if (!rawText || typeof rawText !== 'string') {
            res.status(400).json({ error: 'rawText is required and must be a string' });
            return;
        }
        const skills = await service.detectSkills(rawText);
        res.status(200).json({ ok: true, skills });
    }),
    llmParse: handleAsync(async (req, res) => {
        const rawText = req.body?.rawText;
        if (!rawText || typeof rawText !== 'string') {
            res.status(400).json({ error: 'rawText is required and must be a string' });
            return;
        }
        const parsed = await service.llmParse(rawText);
        res.status(200).json({ ok: true, parsed });
    }),
    generateEmbedding: handleAsync(async (req, res) => {
        const { rawText, name, role, company, skills, model } = req.body || {};
        if (!rawText || typeof rawText !== 'string') {
            res.status(400).json({ error: 'rawText is required and must be a string' });
            return;
        }
        const flattenedSkills = Array.isArray(skills) ? skills.join(', ') : typeof skills === 'string' ? skills : '';
        const embeddingText = `Name: ${name || ''}\nRole: ${role || ''}\nCompany: ${company || ''}\nSkills: ${flattenedSkills}\n${rawText}`;
        const embedding = await service.generateEmbedding(embeddingText, model);
        res.status(200).json({
            ok: true,
            model: model || undefined,
            embedding,
            embeddingDimension: embedding.length
        });
    }),
    ingestResume: handleAsync(async (req, res) => {
        const file = req.file;
        if (!file) {
            throw new ApiError_1.ApiError(400, 'no_file_provided', 'No file was provided for ingestion.');
        }
        const resume = await service.ingestResume(file, req.requestId);
        res.status(200).json({ ok: true, resume });
    }),
    storeResume: handleAsync(async (req, res) => {
        const document = req.body;
        if (!document || typeof document !== 'object') {
            throw new ApiError_1.ApiError(400, 'invalid_document', 'Document is required and must be an object.');
        }
        if (!document.rawText || typeof document.rawText !== 'string') {
            throw new ApiError_1.ApiError(400, 'rawText_required', 'rawText is required and must be a string.');
        }
        const resume = await service.storeResume(document);
        res.status(200).json({ ok: true, resume });
    })
};
