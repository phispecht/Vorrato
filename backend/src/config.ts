// Values the backend needs. Secrets and deployment settings come from environment variables
// (a `.env` file during development); fixed settings are constants.

export const UNITS = ['pcs', 'g', 'kg', 'ml', 'l'] as const;

export const CATEGORIES = [
  'Dairy',
  'Eggs',
  'Fruit',
  'Vegetables',
  'Meat & fish',
  'Frozen',
  'Drinks',
  'Pantry',
  'Other',
] as const;

export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

// Low, so the same photo gives similar results each time.
export const RECOGNITION_TEMPERATURE = 0.2;

export type Config = {
  host: string;
  port: number;
  geminiApiKey: string;
  geminiModel: string;
};

const REQUIRED = ['GEMINI_API_KEY', 'GEMINI_MODEL'] as const;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const missing = REQUIRED.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(', ')}. See .env.example.`);
  }

  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT must be a whole number from 1 to 65535, got "${env.PORT}".`);
  }

  return {
    host: env.HOST?.trim() || '127.0.0.1',
    port,
    geminiApiKey: env.GEMINI_API_KEY!.trim(),
    geminiModel: env.GEMINI_MODEL!.trim(),
  };
}
