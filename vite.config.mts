import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { resolve } from 'path';

export default defineConfig(({ command }) => {
  const appMode = process.env.APP_MODE;
  if (command === 'build' && appMode !== 'internal' && appMode !== 'external') {
    throw new Error('Set --app-mode internal|external when building.');
  }

  return {
    plugins: [react(), viteSingleFile()],
    define: {
      __APP_MODE__: JSON.stringify(appMode ?? 'external'),
    },
    base: './',
    build: {
      outDir: 'dist',
      rollupOptions: {
        input: resolve(__dirname, 'index.html'),
      },
      assetsInlineLimit: 32768,
    },
  };
});
