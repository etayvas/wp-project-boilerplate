import fs from 'fs';
import { defineConfig } from 'vite';
import { resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

function loadProjectConfig() {
  const configPath = resolve(__dirname, 'project.config.json');

  try {
    if (fs.existsSync(configPath)) {
      const raw = fs.readFileSync(configPath, 'utf-8');
      return JSON.parse(raw);
    }
  } catch {
    // ignore read/parse errors and fall back to defaults
  }

  return {};
}

const projectConfig = loadProjectConfig();
const filePrefix = projectConfig.filePrefix ?? 'theme';

export default defineConfig({
  root: __dirname,
  build: {
    outDir: 'assets',
    emptyOutDir: false,
    sourcemap: true,
    rollupOptions: {
      input: {
        app: resolve(__dirname, 'src/js/app.js'),
        style: resolve(__dirname, 'src/scss/main.scss'),
      },
      output: {
        entryFileNames: `js/${filePrefix}-app.js`,
        assetFileNames: (assetInfo) => {
          if (assetInfo.names?.some((name) => name.endsWith('.css'))) {
            return `css/${filePrefix}-style.css`;
          }
          return '[name][extname]';
        },
        chunkFileNames: `js/${filePrefix}-[name].js`,
      },
    },
    cssCodeSplit: false,
  },
});
