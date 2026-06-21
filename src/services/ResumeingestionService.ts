import path from 'path';
import config from '../config';
import ResumeParserService from './ResumeParserService';
import AlgorithmResumeParser from './AlgorithmResumeParser';
import LLMResumeParser from './LLMResumeParser';
import { EmbeddingService } from './EmbeddingService';
import ResumeingestionRepository, { ResumeIngestionDocument } from '../repositories/ResumeingestionRepository';
import { ApiError } from '../errors/ApiError';
import logger from '../middleware/logger';

export default class ResumeingestionService {
  private parser = new ResumeParserService();
  private algorithmParser = new AlgorithmResumeParser();
  private llmParser = new LLMResumeParser();
  private repository = new ResumeingestionRepository();

  public async injectResume(file: any): Promise<any> {
    // Return basic metadata about the stored file for now.
    const storedName = file.filename || '';
    const destination = file.destination || '';
    const filePath = file.path || (destination && storedName ? `${destination}/${storedName}` : undefined);

    return {
      originalName: file.originalname,
      storedName,
      path: filePath,
      size: file.size,
      mimeType: file.mimetype
    };
  }

  public async extractText(filePath: string, mimeType?: string): Promise<string> {
    return this.parser.extractText(filePath, mimeType);
  }

  public async cleanText(rawText: string): Promise<string> {
    return this.parser.cleanText(rawText);
  }

  public async parseResume(rawText: string): Promise<Record<string, any>> {
    return this.algorithmParser.parseResume(rawText);
  }

  public async llmParse(rawText: string): Promise<Record<string, any>> {
    if (config.useLlmParser) {
      return this.llmParser.parseResume(rawText);
    }

    return this.algorithmParser.parseResume(rawText);
  }

  public async detectSkills(rawText: string): Promise<string[]> {
    return this.algorithmParser.detectSkills(rawText);
  }

  public async generateEmbedding(input: string, model?: string): Promise<number[]> {
    const embeddingModel = model?.trim() || config.mistralEmbeddingModel;
    return EmbeddingService.embed(input, embeddingModel);
  }

  private async buildResumeDocument(file: any, requestId?: string): Promise<Partial<ResumeIngestionDocument>> {
    const storedName = file.filename || '';
    const destination = file.destination || '';
    const filePath = file.path || (destination && storedName ? `${destination}/${storedName}` : undefined);

    if (!filePath) {
      throw new ApiError(400, 'invalid_file', 'Uploaded file path could not be determined.');
    }

    const logContext = {
      requestId: requestId || 'unknown',
      fileName: storedName,
      filePath
    };

    const extractStart = Date.now();
    const rawText = await this.extractText(filePath);
    const extractMs = Date.now() - extractStart;

    if (!rawText || !rawText.trim()) {
      throw new ApiError(400, 'empty_resume_text', 'Resume extraction produced no text.');
    }

    const cleanedText = await this.cleanText(rawText);
    if (!cleanedText || !cleanedText.trim()) {
      throw new ApiError(400, 'empty_resume_text', 'Cleaned resume text is empty.');
    }

    const parseStart = Date.now();
    const parsed = await this.llmParse(cleanedText);
    const parseMs = Date.now() - parseStart;

    if (!parsed || typeof parsed !== 'object') {
      throw new ApiError(500, 'parsing_failure', 'Resume parsing failed to produce structured data.');
    }

    const skills = Array.isArray(parsed.skills) && parsed.skills.length > 0
      ? parsed.skills.map((skill: unknown) => String(skill).trim()).filter(Boolean)
      : await this.detectSkills(cleanedText);

    const embeddingInput = `Name: ${parsed.name || ''}\nRole: ${parsed.role || ''}\nCompany: ${parsed.company || ''}\nSkills: ${skills.join(', ')}\n${cleanedText}`;
    const embeddingStart = Date.now();
    let embedding: number[];

    try {
      embedding = await this.generateEmbedding(embeddingInput);
    } catch (err: any) {
      throw new ApiError(502, 'embedding_failure', err.message || 'Embedding generation failed.', { originalError: err });
    }
    const embeddingMs = Date.now() - embeddingStart;

    const document: Partial<ResumeIngestionDocument> = {
      fileName: storedName,
      filePath,
      rawText: cleanedText,
      ...parsed,
      skills,
      embedding,
      embeddingModel: config.mistralEmbeddingModel,
      embeddingDimension: embedding.length
    };

    logger.info({
      ...logContext,
      extractMs,
      parseMs,
      embeddingMs,
      totalSteps: 5
    }, 'Resume document prepared');

    return document;
  }

  public async ingestResume(file: any, requestId?: string): Promise<ResumeIngestionDocument> {
    const document = await this.buildResumeDocument(file, requestId);
    return this.storeResume(document);
  }

  public async ingestLocalResume(filePath: string, requestId?: string, batchId?: string, batchSequence?: number): Promise<ResumeIngestionDocument> {
    const file = {
      filename: path.basename(filePath),
      destination: path.dirname(filePath),
      path: filePath,
      mimetype: this.getMimeTypeFromPath(filePath)
    };

    const document = await this.buildResumeDocument(file, requestId);
    const batchDocument: Partial<ResumeIngestionDocument> = {
      ...document,
      batchId,
      batchSequence,
      status: 'SUCCESS'
    };

    return this.storeResume(batchDocument);
  }

  private getMimeTypeFromPath(filePath: string): string {
    const extension = path.extname(filePath).toLowerCase();
    switch (extension) {
      case '.pdf':
        return 'application/pdf';
      case '.docx':
        return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      default:
        return 'application/octet-stream';
    }
  }

  public async storeResume(document: Partial<ResumeIngestionDocument>): Promise<ResumeIngestionDocument> {
    const skills = Array.isArray(document.skills)
      ? document.skills
      : typeof document.skills === 'string'
      ? (document.skills as string)
          .split(',')
          .map((item: string) => item.trim())
          .filter(Boolean)
      : [];

    const normalizedDocument: ResumeIngestionDocument = {
      ...document,
      skills,
      embeddingDimension: Array.isArray(document.embedding) ? document.embedding.length : document.embeddingDimension,
      processedAt: document.processedAt ?? new Date(),
      createdAt: new Date()
    } as ResumeIngestionDocument;

    try {
      return await this.repository.saveResume(normalizedDocument);
    } catch (err: any) {
      throw new ApiError(500, 'mongo_save_failure', 'Failed to save resume document.', { originalError: err.message || err });
    }
  }
}
