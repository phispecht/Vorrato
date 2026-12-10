import { GoogleGenAI } from '@google/genai';
import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createGeminiRecogniser } from './services/geminiRecogniser.ts';

const config = loadConfig();
const gemini = new GoogleGenAI({ apiKey: config.geminiApiKey });
const app = buildApp({ recogniser: createGeminiRecogniser(gemini, config.geminiModel), logger: true });

await app.listen({ host: config.host, port: config.port });
