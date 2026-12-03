import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

// Keep server-function tests free from the production RPC transform.
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { environment: 'node' },
});