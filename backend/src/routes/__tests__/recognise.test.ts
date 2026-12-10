import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildApp } from '../../app.ts';
import { MAX_PHOTO_BYTES } from '../../config.ts';
import { RateLimitError } from '../../services/recogniserErrors.ts';
import type { Photo, Recogniser } from '../../types/recognition.ts';

const milk = { name: 'Vollmilch', quantity: 1, unit: 'l', category: 'Dairy' };

// Builds a multipart/form-data request body with one file.
function upload(file: { field?: string; type?: string; data?: Buffer } = {}) {
  const boundary = 'testboundary';
  const { field = 'photo', type = 'image/jpeg', data = Buffer.from('photo bytes') } = file;
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${field}"; filename="a.jpg"\r\nContent-Type: ${type}\r\n\r\n`),
    data,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);
  return { headers: { 'content-type': `multipart/form-data; boundary=${boundary}` }, payload: body };
}

// A recogniser that records the photos it receives and answers with `result`.
function recogniserReturning(result: unknown | (() => never)) {
  const photos: Photo[] = [];
  const recogniser: Recogniser = {
    async recognise(photo) {
      photos.push(photo);
      if (typeof result === 'function') return (result as () => never)();
      return result;
    },
  };
  return { recogniser, photos };
}

type RequestOptions = { headers?: Record<string, string>; payload?: string | Buffer | object };

async function post(recogniser: Recogniser, request: RequestOptions) {
  return buildApp({ recogniser }).inject({ method: 'POST', url: '/recognise', ...request });
}

describe('POST /recognise', () => {
  it('returns the recognised items and passes the photo on', async () => {
    const { recogniser, photos } = recogniserReturning([milk]);
    const response = await post(recogniser, upload({ data: Buffer.from('abc'), type: 'image/png' }));

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), { items: [milk] });
    assert.equal(photos.length, 1);
    assert.equal(photos[0].data.toString(), 'abc');
    assert.equal(photos[0].mimeType, 'image/png');
  });

  it('cleans what the model returned', async () => {
    const { recogniser } = recogniserReturning([{ ...milk, unit: 'cups' }, { name: '', quantity: 1 }]);
    const response = await post(recogniser, upload());

    assert.deepEqual(response.json(), { items: [{ ...milk, unit: 'pcs' }] });
  });

  it('returns an empty list when nothing was recognised', async () => {
    const response = await post(recogniserReturning([]).recogniser, upload());

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), { items: [] });
  });

  it('accepts JPEG, PNG and WebP', async () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
      const response = await post(recogniserReturning([]).recogniser, upload({ type }));
      assert.equal(response.statusCode, 200, type);
    }
  });

  it('rejects a request that is not multipart with 415', async () => {
    const { recogniser, photos } = recogniserReturning([]);
    const response = await post(recogniser, { payload: { photo: 'x' } });

    assert.equal(response.statusCode, 415);
    assert.equal(photos.length, 0);
  });

  it('rejects a request without a file with 400', async () => {
    const boundary = 'testboundary';
    const payload = `--${boundary}\r\nContent-Disposition: form-data; name="note"\r\n\r\nhello\r\n--${boundary}--\r\n`;
    const response = await post(recogniserReturning([]).recogniser, {
      headers: { 'content-type': `multipart/form-data; boundary=${boundary}` },
      payload,
    });

    assert.equal(response.statusCode, 400);
  });

  it('rejects a file in the wrong field with 400', async () => {
    const { recogniser, photos } = recogniserReturning([]);
    const response = await post(recogniser, upload({ field: 'file' }));

    assert.equal(response.statusCode, 400);
    assert.equal(photos.length, 0);
  });

  it('rejects other file types with 415', async () => {
    for (const type of ['application/pdf', 'image/gif', 'text/plain']) {
      const { recogniser, photos } = recogniserReturning([]);
      const response = await post(recogniser, upload({ type }));

      assert.equal(response.statusCode, 415, type);
      assert.equal(photos.length, 0);
    }
  });

  it('rejects a photo above the size limit with 413', async () => {
    const { recogniser, photos } = recogniserReturning([]);
    const response = await post(recogniser, upload({ data: Buffer.alloc(MAX_PHOTO_BYTES + 1) }));

    assert.equal(response.statusCode, 413);
    assert.equal(photos.length, 0);
  });

  it('accepts a photo exactly at the size limit', async () => {
    const response = await post(recogniserReturning([]).recogniser, upload({ data: Buffer.alloc(MAX_PHOTO_BYTES) }));

    assert.equal(response.statusCode, 200);
  });

  it('answers 429 when the model quota is used up', async () => {
    const { recogniser } = recogniserReturning(() => {
      throw new RateLimitError('quota');
    });
    const response = await post(recogniser, upload());

    assert.equal(response.statusCode, 429);
    assert.match(response.json().error, /quota/);
  });

  it('answers 502 without details when the model fails', async () => {
    const { recogniser } = recogniserReturning(() => {
      throw new Error('secret internal detail');
    });
    const response = await post(recogniser, upload());

    assert.equal(response.statusCode, 502);
    assert.doesNotMatch(response.body, /secret internal detail/);
  });

  it('answers 502 when the model returns something that is not a list', async () => {
    const response = await post(recogniserReturning({ items: [milk] }).recogniser, upload());

    assert.equal(response.statusCode, 502);
  });
});
