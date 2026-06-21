import { Router, Request, Response } from 'express';
import { EmbeddingService } from '../services/EmbeddingService';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  const { model, input } = req.body as { model?: string; input?: string };

  if (typeof input !== 'string' || !input.trim()) {
    return res.status(400).json({
      ok: false,
      error: 'invalid_input',
      message: 'Request body must include a non-empty input string.',
      meta: { requestId: req.requestId }
    });
  }

  try {
    const embedding = await EmbeddingService.embed(input, model);
    return res.json({
      ok: true,
      model: model || undefined,
      embedding,
      meta: { requestId: req.requestId }
    });
  } catch (error: any) {
    const message = error?.message || 'embedding_failure';
    const statusCode = message.startsWith('Mistral embedding request failed') ? 502 : 500;

    return res.status(statusCode).json({
      ok: false,
      error: statusCode === 502 ? 'mistral_service_error' : 'embedding_failure',
      message,
      meta: { requestId: req.requestId }
    });
  }
});

export default router;
