import fs from 'fs/promises';
import path from 'path';
import { cleanText as cleanTextUtil } from '../utils/textCleaner';
const pdfModule: any = require('pdf-parse');
const PDFParse: any = pdfModule.PDFParse || pdfModule.default?.PDFParse || pdfModule.default || pdfModule;
const mammoth: any = require('mammoth');

const docxMime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export default class ResumeParserService {
  public async extractText(filePath: string, mimeType?: string): Promise<string> {
    const extension = path.extname(filePath).toLowerCase();

    if (extension === '.pdf' || mimeType === 'application/pdf') {
      return this.extractTextFromPdf(filePath);
    }

    if (extension === '.docx' || mimeType === docxMime) {
      return this.extractTextFromDocx(filePath);
    }

    throw new Error('Unsupported file type for text extraction.');
  }

  private async extractTextFromPdf(filePath: string): Promise<string> {
    const data = await fs.readFile(filePath);
    const parser = new PDFParse({ data: data as Buffer });
    const parsed = await parser.getText();
    return (parsed && (parsed as any).text) || '';
  }

  private async extractTextFromDocx(filePath: string): Promise<string> {
    const result = await mammoth.extractRawText({ path: filePath });
    return result?.value?.toString() || '';
  }

  public async cleanText(rawText: string): Promise<string> {
    return cleanTextUtil(rawText);
  }
}
