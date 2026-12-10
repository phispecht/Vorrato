import { ApiError } from '@google/genai';
import type { GoogleGenAI } from '@google/genai';
import { RECOGNITION_TEMPERATURE } from '../config.ts';
import type { Recogniser } from '../types/recognition.ts';
import { INSTRUCTIONS, RESPONSE_SCHEMA } from './geminiPrompt.ts';
import { RateLimitError } from './recogniserErrors.ts';

// The part of the Google client that is used, so tests can replace it.
export type GeminiClient = { models: Pick<GoogleGenAI['models'], 'generateContent'> };

export function createGeminiRecogniser(client: GeminiClient, model: string): Recogniser {
  return {
    async recognise(photo) {
      let text: string | undefined;
      try {
        const response = await client.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [{ inlineData: { mimeType: photo.mimeType, data: photo.data.toString('base64') } }],
            },
          ],
          config: {
            systemInstruction: INSTRUCTIONS,
            responseMimeType: 'application/json',
            responseJsonSchema: RESPONSE_SCHEMA,
            temperature: RECOGNITION_TEMPERATURE,
          },
        });
        text = response.text;
      } catch (error) {
        if (error instanceof ApiError && error.status === 429) {
          throw new RateLimitError('The model quota is used up.', { cause: error });
        }
        throw error;
      }

      if (!text) throw new Error('The model returned no text.');
      return JSON.parse(text)?.items;
    },
  };
}
