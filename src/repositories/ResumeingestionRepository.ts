import { Collection, Document } from 'mongodb';
import config from '../config';
import { getDb } from './mongo';

export interface ResumeIngestionDocument extends Document {
  fileName?: string;
  filePath?: string;
  rawText?: string;
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  company?: string;
  role?: string;
  education?: string;
  totalExperience?: number;
  skills?: string[];
  embedding?: number[];
  embeddingModel?: string;
  embeddingDimension?: number;
  batchId?: string;
  batchSequence?: number;
  status?: 'SUCCESS' | 'FAILED';
  processedAt?: Date;
  createdAt?: Date;
}

function getCollection(): Collection<ResumeIngestionDocument> {
  return getDb().collection<ResumeIngestionDocument>(config.mongoCollection);
}

export default class ResumeingestionRepository {
  public async saveResume(document: ResumeIngestionDocument): Promise<ResumeIngestionDocument> {
    const doc = {
      ...document,
      createdAt: document.createdAt ?? new Date(),
      processedAt: document.processedAt ?? new Date()
    };

    const result = await getCollection().insertOne(doc);
    return {
      _id: result.insertedId,
      ...doc
    } as ResumeIngestionDocument;
  }
}
