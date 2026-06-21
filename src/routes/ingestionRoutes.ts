import express from 'express';
import ingestionController from '../controllers/ingestionController';
import { upload } from '../config/multerConfig';

const router = express.Router();

router.post('/resume/inject', upload.single('file'), ingestionController.injectResume);
router.post('/resume/upload', upload.single('file'), ingestionController.injectResume);
router.post('/resume/extract', upload.single('file'), ingestionController.extractText);
router.post('/resume/ingest', upload.single('file'), ingestionController.ingestResume);
router.post('/resume/clean', ingestionController.cleanText);
router.post('/resume/skills', ingestionController.detectSkills);
router.post('/resume/llm-parse', ingestionController.llmParse);
router.post('/resume/embed', ingestionController.generateEmbedding);
router.post('/resume/store', ingestionController.storeResume);

export default router;
