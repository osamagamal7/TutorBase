import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import pino from 'pino';

const logger = pino();

function readRequestId(
  header: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(header)) {
    return header[0];
  }
  return header;
}

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const incomingID = readRequestId(req.headers['x-request-id']);
  const requestId =
    incomingID && incomingID.length > 0 ? incomingID : randomUUID();

  req.id = requestId;
  res.setHeader('x-request-id', requestId);
  const startedAt = Date.now();

  res.on('finish', () => {
    logger.info({
      id: requestId,
      method: req.method,
      path: req.path,
      url: req.url,
      status: res.statusCode,
      duration: Date.now() - startedAt,
    });
  });
  next();
};

declare global {
  namespace Express {
    interface Request {
      id: string;
    }
  }
}
