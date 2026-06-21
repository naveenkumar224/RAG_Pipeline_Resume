import path from 'path';
import fs from 'fs/promises';
import { resumeFolder, batchSize } from '../config/batchConfig';
import { listResumeFiles } from '../utils/fileHelper';
import BatchManagerService from './BatchManagerService';
import ResumeingestionService from './ResumeingestionService';
import RetryQueueService from './RetryQueueService';
import { ApiError } from '../errors/ApiError';

interface BatchResult {
  fileName: string;
  filePath: string;
  status: 'SUCCESS' | 'FAILED' | 'QUEUED';
  resumeId?: string;
  error?: string;
}

interface BatchSummary {
  batchId: string;
  batchSize: number;
  processed: number;
  failed: number;
  results: BatchResult[];
}

export default class BatchResumeService {
  private batchManager = new BatchManagerService();
  private resumeService = new ResumeingestionService();
  private retryQueue = new RetryQueueService();

  public getBatchConfig() {
    return {
      resumeFolder,
      batchSize
    };
  }

  public async discoverResumeFiles(): Promise<string[]> {
    try {
      await fs.access(resumeFolder);
    } catch (err) {
      throw new ApiError(400, 'resume_folder_missing', `Resume folder not found: ${resumeFolder}`);
    }

    const files = await listResumeFiles(resumeFolder);
    if (!files.length) {
      throw new ApiError(400, 'resume_folder_empty', `No PDF or DOCX resumes found in ${resumeFolder}`);
    }

    return files;
  }

  public async createBatches(): Promise<string[][]> {
    const files = await this.discoverResumeFiles();
    return this.batchManager.createBatches(files, batchSize);
  }

  public async processBatch(batchFiles: string[], batchId: string): Promise<BatchSummary> {
    const results: BatchResult[] = [];
    let processed = 0;
    let failed = 0;

    for (let index = 0; index < batchFiles.length; index++) {
      const filePath = batchFiles[index];
      const fileName = path.basename(filePath);
      try {
        const savedResume = await this.resumeService.ingestLocalResume(filePath, `${batchId}-${index + 1}`);
        processed += 1;
        results.push({
          fileName,
          filePath,
          status: 'SUCCESS',
          resumeId: savedResume._id?.toString?.()
        });
      } catch (err: any) {
        // enqueue for retry instead of marking permanent failure immediately
        try {
          await this.retryQueue.enqueue(filePath, err?.message || String(err), 1);
          results.push({
            fileName,
            filePath,
            status: 'QUEUED',
            error: err.message || 'processing_failed'
          });
        } catch (queueErr: any) {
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

  public async processAllBatches(): Promise<BatchSummary[]> {
    // first attempt to process items in the retry queue
    try {
      await this.retryQueue.processQueue(this.resumeService);
    } catch (err) {
      // log and continue — queue processing should not block new batches
      // eslint-disable-next-line no-console
      console.warn('Retry queue processing failed', String(err));
    }
    const batches = await this.createBatches();
    const summaries: BatchSummary[] = [];

    for (let index = 0; index < batches.length; index++) {
      const batchId = `batch-${String(index + 1).padStart(2, '0')}`;
      const summary = await this.processBatch(batches[index], batchId);
      summaries.push(summary);
    }

    return summaries;
  }
}
