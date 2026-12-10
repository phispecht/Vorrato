import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';

const config = loadConfig();
const app = buildApp();

await app.listen({ host: config.host, port: config.port });
console.log(`Backend listening on http://${config.host}:${config.port}`);
