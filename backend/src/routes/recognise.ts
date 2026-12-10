import type { FastifyInstance } from 'fastify';
import { MAX_PHOTO_BYTES } from '../config.ts';
import { RateLimitError } from '../services/recogniserErrors.ts';
import type { Recogniser } from '../types/recognition.ts';
import { cleanItems } from '../utils/cleanItems.ts';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const PHOTO_FIELD = 'photo';

export function recogniseRoute(app: FastifyInstance, recogniser: Recogniser) {
  app.post('/recognise', async (request, reply) => {
    if (!request.isMultipart()) {
      return reply.code(415).send({ error: 'Send the photo as multipart form data.' });
    }

    const file = await request.file();
    if (!file || file.fieldname !== PHOTO_FIELD) {
      return reply.code(400).send({ error: `Send one photo in the field "${PHOTO_FIELD}".` });
    }
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return reply.code(415).send({ error: 'The photo must be a JPEG, PNG or WebP image.' });
    }

    let data: Buffer;
    try {
      data = await file.toBuffer();
    } catch (error) {
      if ((error as { code?: string }).code === 'FST_REQ_FILE_TOO_LARGE') {
        return reply.code(413).send({ error: `The photo is larger than ${MAX_PHOTO_BYTES / 1024 / 1024} MB.` });
      }
      throw error;
    }

    try {
      const raw = await recogniser.recognise({ data, mimeType: file.mimetype });
      return { items: cleanItems(raw) };
    } catch (error) {
      if (error instanceof RateLimitError) {
        return reply.code(429).send({ error: 'The recognition quota is used up. Try again later.' });
      }
      request.log.error(error);
      return reply.code(502).send({ error: 'The photo could not be recognised. Try again.' });
    }
  });
}
