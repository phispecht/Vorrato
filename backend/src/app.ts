import multipart from '@fastify/multipart';
import Fastify from 'fastify';
import { MAX_PHOTO_BYTES } from './config.ts';
import { recogniseRoute } from './routes/recognise.ts';
import type { Recogniser } from './types/recognition.ts';

type Options = {
  recogniser: Recogniser;
  logger?: boolean;
};

export function buildApp({ recogniser, logger = false }: Options) {
  const app = Fastify({ logger });
  app.register(multipart, { limits: { fileSize: MAX_PHOTO_BYTES, files: 1 } });

  app.get('/health', async () => ({ status: 'ok' }));
  app.register(async (instance) => recogniseRoute(instance, recogniser));

  return app;
}
