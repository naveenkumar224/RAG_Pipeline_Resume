"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class BatchManagerService {
    createBatches(items, batchSize) {
        const batches = [];
        for (let i = 0; i < items.length; i += batchSize) {
            batches.push(items.slice(i, i + batchSize));
        }
        return batches;
    }
}
exports.default = BatchManagerService;
