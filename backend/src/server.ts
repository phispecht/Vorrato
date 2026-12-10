import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { fakeRecogniser } from './services/fakeRecogniser.ts';

const config = loadConfig();
// The Gemini recogniser replaces this in step 4c.
const app = buildApp({ recogniser: fakeRecogniser, logger: true });

await app.listen({ host: config.host, port: config.port });
