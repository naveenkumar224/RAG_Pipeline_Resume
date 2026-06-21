import express = require('express');
import multer from 'multer';
import config from './config';
import requestIdMiddleware from './middleware/requestId';
import { httpLogger } from './middleware/logger';
import healthRouter from './routes/health';
import embeddingsRouter from './routes/embeddings';
import searchRouter from './routes/search';
import candidateRouter from './routes/candidate';
import ingestionRouter from './routes/ingestionRoutes';
import batchRouter from './routes/batchRoutes';
import { ApiError } from './errors/ApiError';

const app = express();

app.use(express.json({ limit: config.requestSizeLimit }));
app.use(requestIdMiddleware);
app.use(httpLogger);

// Simple CORS middleware for local development
app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use('/v1/embeddings', embeddingsRouter);
app.use('/v1/health', healthRouter);
app.use('/v1/search', searchRouter);
app.use('/v1/candidate', candidateRouter);
app.use('/v1', ingestionRouter);
app.use('/v1', batchRouter);

// basic 404
app.use((req: express.Request, res: express.Response) =>
  res.status(404).json({ error: 'not_found', meta: { path: req.path, requestId: req.requestId } })
);

// error handler
app.use((err: any, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  let status = 500;
  let errorCode = 'internal_server_error';
  let message = err.message || 'Internal server error';
  let details: unknown = undefined;

  if (err instanceof ApiError) {
    status = err.status;
    errorCode = err.code;
    message = err.message;
    details = err.details;
  } else if (err instanceof multer.MulterError) {
    status = 400;
    errorCode = 'file_upload_error';
    message = err.message;
    details = { code: err.code };
  }

  const payload: any = {
    error: errorCode,
    message,
    status,
    requestId: req.requestId
  };

  if (details) {
    payload.details = details;
  }

  res.status(status).json(payload);
});

export default app;
