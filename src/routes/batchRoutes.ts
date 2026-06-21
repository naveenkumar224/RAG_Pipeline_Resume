import express from 'express';
import batchController from '../controllers/BatchIngestionController';

const router = express.Router();

router.post('/resume/start-batch-ingestion', batchController.startBatchIngestion);

export default router;
