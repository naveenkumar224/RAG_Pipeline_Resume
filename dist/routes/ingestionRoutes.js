"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ingestionController_1 = __importDefault(require("../controllers/ingestionController"));
const multerConfig_1 = require("../config/multerConfig");
const router = express_1.default.Router();
router.post('/resume/inject', multerConfig_1.upload.single('file'), ingestionController_1.default.injectResume);
router.post('/resume/upload', multerConfig_1.upload.single('file'), ingestionController_1.default.injectResume);
router.post('/resume/extract', multerConfig_1.upload.single('file'), ingestionController_1.default.extractText);
router.post('/resume/ingest', multerConfig_1.upload.single('file'), ingestionController_1.default.ingestResume);
router.post('/resume/clean', ingestionController_1.default.cleanText);
router.post('/resume/skills', ingestionController_1.default.detectSkills);
router.post('/resume/llm-parse', ingestionController_1.default.llmParse);
router.post('/resume/embed', ingestionController_1.default.generateEmbedding);
router.post('/resume/store', ingestionController_1.default.storeResume);
exports.default = router;
