import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { pinoHttp } from 'pino-http';
import pino from 'pino';
import logger from '#config/logger.js';

const SENSITIVE_QUERY_KEYS = new Set([
  'token',
  'access_token',
  'accesstoken',
  'refresh_token',
  'refreshtoken',
  'api_key',
  'apikey',
  'secret',
  'code',
]);

const sanitizeUrl = (rawUrl?: string): string | undefined => {
  if (!rawUrl) return rawUrl;
  const queryIndex = rawUrl.indexOf('?');
  if (queryIndex === -1) return rawUrl;

  const path = rawUrl.slice(0, queryIndex);
  const params = new URLSearchParams(rawUrl.slice(queryIndex + 1));

  for (const key of Array.from(params.keys())) {
    if (SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
      params.set(key, '[REDACTED]');
    }
  }

  return `${path}?${params.toString()}`;
};

const sanitizeQuery = (query: Record<string, unknown> | undefined) => {
  if (!query) return query;
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(query)) {
    clean[key] = SENSITIVE_QUERY_KEYS.has(key.toLowerCase()) ? '[REDACTED]' : value;
  }
  return clean;
};

export const httpLogger = pinoHttp({
  logger,
  genReqId: (req: IncomingMessage, res: ServerResponse) => {
    const incoming = req.headers['x-request-id'];
    const valid =
      typeof incoming === 'string' && incoming.trim().length > 0 && incoming.trim().length <= 128;
    const id = valid ? incoming.trim() : randomUUID();
    res.setHeader('x-request-id', id);
    return id;
  },
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) return 'error';
    if (res.statusCode >= 400) return 'warn';
    return 'info';
  },
  serializers: {
    req: (req) => {
      const serialized = pino.stdSerializers.req(req);
      return {
        ...serialized,
        url: sanitizeUrl(serialized.url),
        query: sanitizeQuery(serialized.query as Record<string, unknown> | undefined),
      };
    },
    res: pino.stdSerializers.res,
    err: pino.stdSerializers.err,
  },
});
