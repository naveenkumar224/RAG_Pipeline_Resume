import { Router, Request, Response } from 'express';
import { pingDb } from '../repositories/mongo';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'resumes-ai-rag',
    version: '0.1.0',
    uptime: process.uptime(),
    env: process.env.NODE_ENV || 'development',
    meta: { requestId: req.requestId }
  });
});

router.get('/db', async (req: Request, res: Response) => {
  try {
    const result = await pingDb();
    res.json({ ok: true, ping: result, meta: { requestId: req.requestId } });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || String(err), meta: { requestId: req.requestId } });
  }
});

export default router;
