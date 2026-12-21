import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const phoneAppFiles = /\/expo\/.*\.tsx?$/;

// Keep server-function tests free from the production RPC transform.
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // The phone app's tsconfig extends a file from its own node_modules, which the
  // checks runner does not install; compile its rule files without reading it.
  oxc: { exclude: [phoneAppFiles] },
  plugins: [
    {
      name: 'phone-app-rules',
      enforce: 'pre',
      transform(code, id) {
        if (!phoneAppFiles.test(id.split('?')[0]!)) return null;
        const out = ts.transpileModule(code, {
          fileName: id,
          compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, sourceMap: true },
        });
        return { code: out.outputText, map: out.sourceMapText ?? null };
      },
    },
  ],
  test: { environment: 'node' },
});
