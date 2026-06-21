"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const EmbeddingService_1 = require("../services/EmbeddingService");
const router = (0, express_1.Router)();
router.post('/', async (req, res) => {
    const { model, input } = req.body;
    if (typeof input !== 'string' || !input.trim()) {
        return res.status(400).json({
            ok: false,
            error: 'invalid_input',
            message: 'Request body must include a non-empty input string.',
            meta: { requestId: req.requestId }
        });
    }
    try {
        const embedding = await EmbeddingService_1.EmbeddingService.embed(input, model);
        return res.json({
            ok: true,
            model: model || undefined,
            embedding,
            meta: { requestId: req.requestId }
        });
    }
    catch (error) {
        const message = error?.message || 'embedding_failure';
        const statusCode = message.startsWith('Mistral embedding request failed') ? 502 : 500;
        return res.status(statusCode).json({
            ok: false,
            error: statusCode === 502 ? 'mistral_service_error' : 'embedding_failure',
            message,
            meta: { requestId: req.requestId }
        });
    }
});
exports.default = router;
