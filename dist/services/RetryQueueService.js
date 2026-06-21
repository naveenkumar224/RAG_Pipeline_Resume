"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const batchConfig_1 = require("../config/batchConfig");
class RetryQueueService {
    constructor(filePath) {
        this.queue = [];
        this.filePath = filePath || batchConfig_1.retryQueueFile;
        this.ensureDir();
        this.load().catch(() => {
            // ignore load errors; queue will start empty
            this.queue = [];
        });
    }
    async ensureDir() {
        try {
            const dir = path_1.default.dirname(this.filePath);
            await promises_1.default.mkdir(dir, { recursive: true });
        }
        catch (err) {
            // ignore
        }
    }
    async load() {
        try {
            const content = await promises_1.default.readFile(this.filePath, 'utf8');
            this.queue = JSON.parse(content);
        }
        catch (err) {
            this.queue = [];
        }
    }
    async save() {
        await promises_1.default.writeFile(this.filePath, JSON.stringify(this.queue, null, 2), 'utf8');
    }
    async enqueue(filePath, errorMsg, attempts = 1) {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const nextAttemptAt = Date.now() + batchConfig_1.retryBaseDelayMs * Math.pow(2, attempts - 1);
        const item = { id, filePath, attempts, lastError: errorMsg, nextAttemptAt };
        this.queue.push(item);
        await this.save();
        return item;
    }
    async dequeue(id) {
        this.queue = this.queue.filter((i) => i.id !== id);
        await this.save();
    }
    async processQueue(resumeService) {
        const now = Date.now();
        const toProcess = this.queue.filter((i) => i.nextAttemptAt <= now);
        let processed = 0;
        let failed = 0;
        const details = [];
        for (const item of toProcess) {
            try {
                const saved = await resumeService.ingestLocalResume(item.filePath, `retry-${item.id}`);
                processed += 1;
                details.push({ id: item.id, filePath: item.filePath, status: 'SUCCESS', resumeId: saved._id?.toString?.() });
                await this.dequeue(item.id);
            }
            catch (err) {
                item.attempts += 1;
                item.lastError = err?.message || String(err);
                if (item.attempts >= batchConfig_1.retryMaxAttempts) {
                    failed += 1;
                    details.push({ id: item.id, filePath: item.filePath, status: 'FAILED', attempts: item.attempts, error: item.lastError });
                    await this.dequeue(item.id);
                }
                else {
                    item.nextAttemptAt = Date.now() + batchConfig_1.retryBaseDelayMs * Math.pow(2, item.attempts - 1);
                }
            }
        }
        await this.save();
        return { processed, failed, details };
    }
    async list() {
        return this.queue.slice();
    }
}
exports.default = RetryQueueService;
