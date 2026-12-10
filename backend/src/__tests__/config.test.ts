import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loadConfig } from '../config.ts';

const valid = { GEMINI_API_KEY: 'key', GEMINI_MODEL: 'model' };

describe('loadConfig', () => {
  it('reads the settings and uses safe defaults', () => {
    assert.deepEqual(loadConfig(valid), {
      host: '127.0.0.1',
      port: 3000,
      geminiApiKey: 'key',
      geminiModel: 'model',
    });
  });

  it('uses HOST and PORT when set', () => {
    const config = loadConfig({ ...valid, HOST: '0.0.0.0', PORT: '8080' });
    assert.equal(config.host, '0.0.0.0');
    assert.equal(config.port, 8080);
  });

  it('names every missing variable', () => {
    assert.throws(() => loadConfig({}), /GEMINI_API_KEY, GEMINI_MODEL/);
  });

  it('treats a blank value as missing', () => {
    assert.throws(() => loadConfig({ ...valid, GEMINI_API_KEY: '   ' }), /GEMINI_API_KEY/);
  });

  for (const port of ['abc', '0', '70000', '3.5']) {
    it(`rejects PORT "${port}"`, () => {
      assert.throws(() => loadConfig({ ...valid, PORT: port }), /PORT must be/);
    });
  }
});
