import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, Plugin} from 'vite';

function fallen75BuildSyncPlugin(): Plugin {
  const extractEmbeddedCovers = (): Record<string, string> => {
    try {
      const embeddedPath = path.resolve(__dirname, 'src/data/embeddedCovers.ts');
      if (!fs.existsSync(embeddedPath)) return {};
      const code = fs.readFileSync(embeddedPath, 'utf-8');
      const match = code.match(/export const EMBEDDED_COVERS:\s*Record<string,\s*string>\s*=\s*(\{[\s\S]*?\});/);
      if (!match) return {};
      return JSON.parse(match[1]);
    } catch {
      return {};
    }
  };

  return {
    name: 'fallen75-build-sync',
    closeBundle() {
      // Write all 20 covers directly into dist/covers/*.jpg for Cloudflare Static Assets
      const covers = extractEmbeddedCovers();
      const outCoversDir = path.resolve(__dirname, 'dist/covers');
      fs.mkdirSync(outCoversDir, {recursive: true});
      for (const [key, dataUrl] of Object.entries(covers)) {
        const filename = key.replace(/^\/covers\//, '');
        const b64 = dataUrl.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
        if (filename && b64) {
          fs.writeFileSync(path.join(outCoversDir, filename), Buffer.from(b64, 'base64'));
        }
      }

      // Unpack all 400x400 WebP thumbnails from single server/thumbsData.json into dist/thumbs/*.webp
      try {
        const thumbsJsonPath = path.resolve(__dirname, 'server/thumbsData.json');
        if (fs.existsSync(thumbsJsonPath)) {
          const thumbs = JSON.parse(fs.readFileSync(thumbsJsonPath, 'utf-8')) as Record<string, string>;
          const outThumbsDir = path.resolve(__dirname, 'dist/thumbs');
          fs.mkdirSync(outThumbsDir, {recursive: true});
          for (const [fname, b64] of Object.entries(thumbs)) {
            if (fname && b64 && !fname.includes('/') && !fname.includes('..')) {
              fs.writeFileSync(path.join(outThumbsDir, fname), Buffer.from(b64, 'base64'));
            }
          }
        }
      } catch (err) {
        console.warn('Warning unpacking thumbsData.json:', err);
      }
    },
  };
}

const BUILD_VERSION = 'v52';

export default defineConfig(() => {
  return {
    plugins: [fallen75BuildSyncPlugin(), react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          entryFileNames: `assets/f75-${BUILD_VERSION}-[name]-[hash].js`,
          chunkFileNames: `assets/f75-${BUILD_VERSION}-[name]-[hash].js`,
          assetFileNames: `assets/f75-${BUILD_VERSION}-[name]-[hash][extname]`,
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
