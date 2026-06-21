"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const BatchResumeService_1 = __importDefault(require("../services/BatchResumeService"));
const batchService = new BatchResumeService_1.default();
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
    startBatchIngestion: handleAsync(async (_req, res) => {
        const summaries = await batchService.processAllBatches();
        const { resumeFolder, batchSize } = batchService.getBatchConfig();
        const totalFiles = summaries.reduce((sum, batch) => sum + batch.batchSize, 0);
        const totalProcessed = summaries.reduce((sum, batch) => sum + batch.processed, 0);
        const totalFailed = summaries.reduce((sum, batch) => sum + batch.failed, 0);
        res.status(200).json({
            ok: true,
            message: 'Batch ingestion completed.',
            resumeFolder,
            batchSize,
            batchCount: summaries.length,
            totalFiles,
            totalProcessed,
            totalFailed,
            summaries
        });
    })
};
