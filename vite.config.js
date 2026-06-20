import { defineConfig } from 'vite';
import { resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root: __dirname,
  build: {
    outDir: 'assets',
    emptyOutDir: false,
    sourcemap: true,
    rollupOptions: {
      input: {
        'sade-app': resolve(__dirname, 'src/js/sade-app.js'),
        'sade-style': resolve(__dirname, 'src/scss/sade-style.scss'),
      },
      output: {
        entryFileNames: 'js/sade-app.js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.names?.some((name) => name.endsWith('.css'))) {
            return 'css/sade-style.css';
          }
          return '[name][extname]';
        },
        chunkFileNames: 'js/[name].js',
      },
    },
    cssCodeSplit: false,
  },
});
