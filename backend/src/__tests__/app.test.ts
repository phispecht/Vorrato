import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildApp } from '../app.ts';
import { fakeRecogniser } from '../services/fakeRecogniser.ts';

describe('GET /health', () => {
  it('answers ok', async () => {
    const app = buildApp({ recogniser: fakeRecogniser });
    const response = await app.inject({ method: 'GET', url: '/health' });

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), { status: 'ok' });
  });

  it('answers 404 for unknown paths', async () => {
    const app = buildApp({ recogniser: fakeRecogniser });
    const response = await app.inject({ method: 'GET', url: '/nothing' });

    assert.equal(response.statusCode, 404);
  });
});
