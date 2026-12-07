import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, Plugin} from 'vite';

function fallen75BuildSyncPlugin(): Plugin {
  const extractEmbeddedCovers = (): Record<string, string> => {
    try {
      const workerPath = path.resolve(__dirname, 'worker.ts');
      if (!fs.existsSync(workerPath)) return {};
      const workerCode = fs.readFileSync(workerPath, 'utf-8');
      const match = workerCode.match(/const EMBEDDED_COVERS:\s*Record<string,\s*string>\s*=\s*(\{[\s\S]*?\});/);
      if (!match) return {};
      return JSON.parse(match[1]);
    } catch {
      return {};
    }
  };

  return {
    name: 'fallen75-build-sync',
    buildStart() {
      const covers = extractEmbeddedCovers();
      const coverKeys = Object.keys(covers);
      if (coverKeys.length === 0) return;

      // 1. Ensure src/data/embeddedCovers.ts exists and has all 20 covers
      const embeddedPath = path.resolve(__dirname, 'src/data/embeddedCovers.ts');
      fs.mkdirSync(path.dirname(embeddedPath), {recursive: true});
      const content = `// Auto-generated embedded cover images (${coverKeys.length} covers)\nexport const EMBEDDED_COVERS: Record<string, string> = ${JSON.stringify(covers, null, 2)};\n`;
      if (!fs.existsSync(embeddedPath) || fs.readFileSync(embeddedPath, 'utf-8') !== content) {
        fs.writeFileSync(embeddedPath, content, 'utf-8');
      }

      // 2. Self-heal src/utils/storage.ts cache version if older
      const storagePath = path.resolve(__dirname, 'src/utils/storage.ts');
      if (fs.existsSync(storagePath)) {
        const storageCode = fs.readFileSync(storagePath, 'utf-8');
        const updatedStorage = storageCode.replace(/fallen75_tracks_v\d+/, 'fallen75_tracks_v21');
        if (updatedStorage !== storageCode) {
          fs.writeFileSync(storagePath, updatedStorage, 'utf-8');
        }
      }

      // 3. Self-heal src/config/creem.ts if GitHub had an older version without resolveEmbeddedCover
      const creemPath = path.resolve(__dirname, 'src/config/creem.ts');
      if (fs.existsSync(creemPath)) {
        let creemCode = fs.readFileSync(creemPath, 'utf-8');
        let changed = false;
        if (!creemCode.includes('EMBEDDED_COVERS')) {
          creemCode = `import { EMBEDDED_COVERS } from '../data/embeddedCovers';\n` + creemCode;
          creemCode = creemCode.replace(
            /return url;/g,
            'return EMBEDDED_COVERS[url] || url;'
          );
          changed = true;
        }
        if (!creemCode.includes("t.includes('sous les ponts')")) {
          creemCode = creemCode.replace(
            /if \(t\.includes\("alors comme t'es partie"\)\)/,
            `if (t.includes('sous les ponts')) {\n      return { url: 'https://www.creem.io/payment/prod_3s1qg9WF6BsrfLot3WXcUe', label: 'WAV License' };\n    }\n    if (t.includes("alors comme t'es partie"))`
          );
          changed = true;
        }
        if (changed) {
          fs.writeFileSync(creemPath, creemCode, 'utf-8');
        }
      }
    },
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
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [fallen75BuildSyncPlugin(), react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
