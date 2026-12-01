// Prints every spoken line (from src/content/lines.ts) as JSON for scripts/gen-audio.py.
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const entry = fileURLToPath(new URL('../src/content/lines.ts', import.meta.url));
const { module } = await runnerImport(entry, { configFile: false, logLevel: 'error' });
process.stdout.write(JSON.stringify(module.allSpokenLines(), null, 2));
