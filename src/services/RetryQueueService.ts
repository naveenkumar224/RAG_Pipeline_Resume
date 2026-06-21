import fs from 'fs/promises';
import path from 'path';
import { retryQueueFile, retryMaxAttempts, retryBaseDelayMs } from '../config/batchConfig';
import { ApiError } from '../errors/ApiError';

interface QueueItem {
  id: string;
  filePath: string;
  attempts: number;
  lastError?: string;
  nextAttemptAt: number;
}

export default class RetryQueueService {
  private filePath: string;
  private queue: QueueItem[] = [];

  constructor(filePath?: string) {
    this.filePath = filePath || retryQueueFile;
    this.ensureDir();
    this.load().catch(() => {
      // ignore load errors; queue will start empty
      this.queue = [];
    });
  }

  private async ensureDir() {
    try {
      const dir = path.dirname(this.filePath);
      await fs.mkdir(dir, { recursive: true });
    } catch (err) {
      // ignore
    }
  }

  private async load() {
    try {
      const content = await fs.readFile(this.filePath, 'utf8');
      this.queue = JSON.parse(content) as QueueItem[];
    } catch (err) {
      this.queue = [];
    }
  }

  private async save() {
    await fs.writeFile(this.filePath, JSON.stringify(this.queue, null, 2), 'utf8');
  }

  public async enqueue(filePath: string, errorMsg?: string, attempts = 1) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const nextAttemptAt = Date.now() + retryBaseDelayMs * Math.pow(2, attempts - 1);
    const item: QueueItem = { id, filePath, attempts, lastError: errorMsg, nextAttemptAt };
    this.queue.push(item);
    await this.save();
    return item;
  }

  public async dequeue(id: string) {
    this.queue = this.queue.filter((i) => i.id !== id);
    await this.save();
  }

  public async processQueue(resumeService: any): Promise<{ processed: number; failed: number; details: any[] }> {
    const now = Date.now();
    const toProcess = this.queue.filter((i) => i.nextAttemptAt <= now);
    let processed = 0;
    let failed = 0;
    const details: any[] = [];

    for (const item of toProcess) {
      try {
        const saved = await resumeService.ingestLocalResume(item.filePath, `retry-${item.id}`);
        processed += 1;
        details.push({ id: item.id, filePath: item.filePath, status: 'SUCCESS', resumeId: saved._id?.toString?.() });
        await this.dequeue(item.id);
      } catch (err: any) {
        item.attempts += 1;
        item.lastError = err?.message || String(err);
        if (item.attempts >= retryMaxAttempts) {
          failed += 1;
          details.push({ id: item.id, filePath: item.filePath, status: 'FAILED', attempts: item.attempts, error: item.lastError });
          await this.dequeue(item.id);
        } else {
          item.nextAttemptAt = Date.now() + retryBaseDelayMs * Math.pow(2, item.attempts - 1);
        }
      }
    }

    await this.save();
    return { processed, failed, details };
  }

  public async list() {
    return this.queue.slice();
  }
}
