"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const textCleaner_1 = require("../utils/textCleaner");
const pdfModule = require('pdf-parse');
const PDFParse = pdfModule.PDFParse || pdfModule.default?.PDFParse || pdfModule.default || pdfModule;
const mammoth = require('mammoth');
const docxMime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
class ResumeParserService {
    async extractText(filePath, mimeType) {
        const extension = path_1.default.extname(filePath).toLowerCase();
        if (extension === '.pdf' || mimeType === 'application/pdf') {
            return this.extractTextFromPdf(filePath);
        }
        if (extension === '.docx' || mimeType === docxMime) {
            return this.extractTextFromDocx(filePath);
        }
        throw new Error('Unsupported file type for text extraction.');
    }
    async extractTextFromPdf(filePath) {
        const data = await promises_1.default.readFile(filePath);
        const parser = new PDFParse({ data: data });
        const parsed = await parser.getText();
        return (parsed && parsed.text) || '';
    }
    async extractTextFromDocx(filePath) {
        const result = await mammoth.extractRawText({ path: filePath });
        return result?.value?.toString() || '';
    }
    async cleanText(rawText) {
        return (0, textCleaner_1.cleanText)(rawText);
    }
}
exports.default = ResumeParserService;
