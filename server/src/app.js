import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ticketsRouter } from './routes/tickets.js';
import { config } from './config.js';

export function createApp({ production = config.production, limitRequests = true } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: config.clientOrigin }));
  app.use(express.json({ limit: '32kb' }));
  if (limitRequests)
    app.use(
      '/api',
      rateLimit({
        windowMs: 60_000,
        limit: 120,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        message: { error: { message: 'Too many requests. Try again in a minute.' } },
      }),
    );
  app.get('/api/health', (_req, res) => {
    const ready = mongoose.connection.readyState === 1;
    res.status(ready ? 200 : 503).json({
      status: ready ? 'ok' : 'unavailable',
      database: ready ? 'connected' : 'disconnected',
    });
  });
  app.use('/api/tickets', ticketsRouter);
  app.use('/api', (_req, res) =>
    res.status(404).json({ error: { message: 'API endpoint not found.' } }),
  );
  const dist = fileURLToPath(new URL('../../client/dist', import.meta.url));
  if (production && existsSync(dist)) {
    app.use(express.static(dist));
    app.get('/{*path}', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
  app.use((_req, res) => res.status(404).json({ error: { message: 'Route not found.' } }));
  app.use((error, _req, res, _next) => {
    let status = error.status || 500;
    if (error.name === 'VersionError') status = 409;
    if (error.name === 'ValidationError') status = 400;
    const message =
      error.name === 'VersionError'
        ? 'This ticket changed while you were editing. Reload it and try again.'
        : status === 500
          ? 'Something went wrong. Please try again.'
          : error.type === 'entity.parse.failed'
            ? 'Request body must contain valid JSON.'
            : error.message;
    if (status === 500) console.error(error);
    res
      .status(status)
      .json({ error: { message, ...(error.details && { details: error.details }) } });
  });
  return app;
}
