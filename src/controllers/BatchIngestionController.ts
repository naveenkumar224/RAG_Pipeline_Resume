import { Request, Response, NextFunction } from 'express';
import BatchResumeService from '../services/BatchResumeService';

const batchService = new BatchResumeService();

const handleAsync = (fn: (req: Request, res: Response) => Promise<void>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res);
    } catch (err) {
      next(err);
    }
  };
};

export default {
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
