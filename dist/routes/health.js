"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongo_1 = require("../repositories/mongo");
const router = (0, express_1.Router)();
router.get('/', (req, res) => {
    res.json({
        name: 'resumes-ai-rag',
        version: '0.1.0',
        uptime: process.uptime(),
        env: process.env.NODE_ENV || 'development',
        meta: { requestId: req.requestId }
    });
});
router.get('/db', async (req, res) => {
    try {
        const result = await (0, mongo_1.pingDb)();
        res.json({ ok: true, ping: result, meta: { requestId: req.requestId } });
    }
    catch (err) {
        res.status(500).json({ ok: false, error: err?.message || String(err), meta: { requestId: req.requestId } });
    }
});
exports.default = router;
