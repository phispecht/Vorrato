import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ApiError } from '@google/genai';
import { CATEGORIES, RECOGNITION_TEMPERATURE, UNITS } from '../../config.ts';
import { INSTRUCTIONS, RESPONSE_SCHEMA } from '../geminiPrompt.ts';
import { createGeminiRecogniser, type GeminiClient } from '../geminiRecogniser.ts';
import { RateLimitError } from '../recogniserErrors.ts';

const photo = { data: Buffer.from('photo bytes'), mimeType: 'image/png' };
const milk = { name: 'Vollmilch', quantity: 1, unit: 'l', category: 'Dairy' };

// A fake Google client that records the request and answers with `reply`.
function fakeClient(reply: () => Promise<{ text?: string }>) {
  const requests: unknown[] = [];
  const client = {
    models: {
      async generateContent(params: unknown) {
        requests.push(params);
        return reply();
      },
    },
  } as unknown as GeminiClient;
  return { client, requests };
}

const answering = (text?: string) => async () => ({ text });

describe('createGeminiRecogniser', () => {
  it('returns the items from the model answer', async () => {
    const { client } = fakeClient(answering(JSON.stringify({ items: [milk] })));
    const items = await createGeminiRecogniser(client, 'some-model').recognise(photo);

    assert.deepEqual(items, [milk]);
  });

  it('sends the photo, the instructions and the answer format to the chosen model', async () => {
    const { client, requests } = fakeClient(answering('{"items":[]}'));
    await createGeminiRecogniser(client, 'some-model').recognise(photo);

    assert.deepEqual(requests[0], {
      model: 'some-model',
      contents: [
        { role: 'user', parts: [{ inlineData: { mimeType: 'image/png', data: photo.data.toString('base64') } }] },
      ],
      config: {
        systemInstruction: INSTRUCTIONS,
        responseMimeType: 'application/json',
        responseJsonSchema: RESPONSE_SCHEMA,
        temperature: RECOGNITION_TEMPERATURE,
      },
    });
  });

  it('limits units and categories in the schema to the known lists', () => {
    const properties = RESPONSE_SCHEMA.properties.items.items.properties;
    assert.deepEqual(properties.unit.enum, [...UNITS]);
    assert.deepEqual(properties.category.enum, [...CATEGORIES]);
  });

  it('tells the model about every unit and category', () => {
    for (const word of [...UNITS, ...CATEGORIES]) assert.ok(INSTRUCTIONS.includes(word), word);
  });

  it('returns an empty list when the model found nothing', async () => {
    const { client } = fakeClient(answering('{"items":[]}'));

    assert.deepEqual(await createGeminiRecogniser(client, 'm').recognise(photo), []);
  });

  it('turns a 429 answer into a rate limit error', async () => {
    const { client } = fakeClient(async () => {
      throw new ApiError({ message: 'quota', status: 429 });
    });

    await assert.rejects(createGeminiRecogniser(client, 'm').recognise(photo), RateLimitError);
  });

  it('passes other API errors on unchanged', async () => {
    const failure = new ApiError({ message: 'bad key', status: 403 });
    const { client } = fakeClient(async () => {
      throw failure;
    });

    await assert.rejects(createGeminiRecogniser(client, 'm').recognise(photo), (error) => error === failure);
  });

  it('fails when the model returns no text', async () => {
    for (const text of [undefined, '']) {
      const { client } = fakeClient(answering(text));
      await assert.rejects(createGeminiRecogniser(client, 'm').recognise(photo), /no text/);
    }
  });

  it('fails when the model answer is not valid JSON', async () => {
    const { client } = fakeClient(answering('Sorry, I cannot help.'));

    await assert.rejects(createGeminiRecogniser(client, 'm').recognise(photo), SyntaxError);
  });

  it('returns nothing usable when the JSON has no items list, which cleanItems then rejects', async () => {
    for (const text of ['null', '{}', '"milk"']) {
      const { client } = fakeClient(answering(text));
      assert.equal(await createGeminiRecogniser(client, 'm').recognise(photo), undefined, text);
    }
  });
});
