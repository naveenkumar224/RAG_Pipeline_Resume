import * as dotenv from 'dotenv';

dotenv.config();

export const resumeFolder = process.env.RESUME_FOLDER || './Resumes';
export const batchSize = process.env.BATCH_SIZE ? Number(process.env.BATCH_SIZE) : 5;
export const retryMaxAttempts = process.env.RETRY_MAX_ATTEMPTS ? Number(process.env.RETRY_MAX_ATTEMPTS) : 3;
export const retryBaseDelayMs = process.env.RETRY_BASE_DELAY_MS ? Number(process.env.RETRY_BASE_DELAY_MS) : 60000; // 1 minute
export const retryQueueFile = process.env.RETRY_QUEUE_FILE || './data/retry_queue.json';
