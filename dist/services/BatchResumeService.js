"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const promises_1 = __importDefault(require("fs/promises"));
const batchConfig_1 = require("../config/batchConfig");
const fileHelper_1 = require("../utils/fileHelper");
const BatchManagerService_1 = __importDefault(require("./BatchManagerService"));
const ResumeingestionService_1 = __importDefault(require("./ResumeingestionService"));
const RetryQueueService_1 = __importDefault(require("./RetryQueueService"));
const ApiError_1 = require("../errors/ApiError");
class BatchResumeService {
    constructor() {
        this.batchManager = new BatchManagerService_1.default();
        this.resumeService = new ResumeingestionService_1.default();
        this.retryQueue = new RetryQueueService_1.default();
    }
    getBatchConfig() {
        return {
            resumeFolder: batchConfig_1.resumeFolder,
            batchSize: batchConfig_1.batchSize
        };
    }
    async discoverResumeFiles() {
        try {
            await promises_1.default.access(batchConfig_1.resumeFolder);
        }
        catch (err) {
            throw new ApiError_1.ApiError(400, 'resume_folder_missing', `Resume folder not found: ${batchConfig_1.resumeFolder}`);
        }
        const files = await (0, fileHelper_1.listResumeFiles)(batchConfig_1.resumeFolder);
        if (!files.length) {
            throw new ApiError_1.ApiError(400, 'resume_folder_empty', `No PDF or DOCX resumes found in ${batchConfig_1.resumeFolder}`);
        }
        return files;
    }
    async createBatches() {
        const files = await this.discoverResumeFiles();
        return this.batchManager.createBatches(files, batchConfig_1.batchSize);
    }
    async processBatch(batchFiles, batchId) {
        const results = [];
        let processed = 0;
        let failed = 0;
        for (let index = 0; index < batchFiles.length; index++) {
            const filePath = batchFiles[index];
            const fileName = path_1.default.basename(filePath);
            try {
                const savedResume = await this.resumeService.ingestLocalResume(filePath, `${batchId}-${index + 1}`);
                processed += 1;
                results.push({
                    fileName,
                    filePath,
                    status: 'SUCCESS',
                    resumeId: savedResume._id?.toString?.()
                });
            }
            catch (err) {
                // enqueue for retry instead of marking permanent failure immediately
                try {
                    await this.retryQueue.enqueue(filePath, err?.message || String(err), 1);
                    results.push({
                        fileName,
                        filePath,
                        status: 'QUEUED',
                        error: err.message || 'processing_failed'
                    });
                }
                catch (queueErr) {
                    failed += 1;
                    results.push({
                        fileName,
                        filePath,
                        status: 'FAILED',
                        error: err.message || 'processing_failed'
                    });
                }
            }
        }
        return {
            batchId,
            batchSize: batchFiles.length,
            processed,
            failed,
            results
        };
    }
    async processAllBatches() {
        // first attempt to process items in the retry queue
        try {
            await this.retryQueue.processQueue(this.resumeService);
        }
        catch (err) {
            // log and continue — queue processing should not block new batches
            // eslint-disable-next-line no-console
            console.warn('Retry queue processing failed', String(err));
        }
        const batches = await this.createBatches();
        const summaries = [];
        for (let index = 0; index < batches.length; index++) {
            const batchId = `batch-${String(index + 1).padStart(2, '0')}`;
            const summary = await this.processBatch(batches[index], batchId);
            summaries.push(summary);
        }
        return summaries;
    }
}
exports.default = BatchResumeService;
