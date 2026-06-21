"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const BatchIngestionController_1 = __importDefault(require("../controllers/BatchIngestionController"));
const router = express_1.default.Router();
router.post('/resume/start-batch-ingestion', BatchIngestionController_1.default.startBatchIngestion);
exports.default = router;
