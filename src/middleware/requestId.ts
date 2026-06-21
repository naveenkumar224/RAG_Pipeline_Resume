import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

export default function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  const id = req.headers['x-request-id'] as string | undefined;
  const requestId = id || uuidv4();
  // attach to request
  (req as any).requestId = requestId;
  res.setHeader('x-request-id', requestId);
  next();
}
