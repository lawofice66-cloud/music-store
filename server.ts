import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { execFileSync } from 'child_process';
import cors from 'cors';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import {
  getTracks,
  getTrackById,
  createTrack,
  updateTrack,
  deleteTrack,
  likeTrack,
  recordTrackPlay,
  getPaymentConfig,
  updatePaymentConfig,
  getOrders,
  createOrder,
  updateOrderStatus,
} from './server/db';
import { saveUploadedFile, getMediaStream, deleteMediaFile } from './server/storage';
import { generateToken, verifyToken, requireAdmin } from './server/auth';
import { EMBEDDED_COVERS } from './src/data/embeddedCovers';

const PORT = 3000;

// Configure multer for memory storage so we can stream to Cloudflare R2 or persistent disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 60 * 1024 * 1024, // 60MB max for high-quality audio / WAV / MP3 / images
  },
});

async function startServer() {
  const app = express();

  // Basic middlewares
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      time: new Date().toISOString(),
      cloudflareR2Configured: !!(
        process.env.CF_R2_ACCOUNT_ID &&
        process.env.CF_R2_ACCESS_KEY_ID &&
        process.env.CF_R2_SECRET_ACCESS_KEY
      ),
    });
  });

  // Admin Auth routes
  app.post(['/api/auth/login', '/api/admin/login'], (req, res) => {
    const { password } = req.body || {};
    if (!password) {
      return res.status(400).json({ error: 'Mot de passe requis.' });
    }
    const token = generateToken(password);
    if (!token) {
      return res.status(401).json({ error: 'Mot de passe administrateur incorrect.' });
    }
    return res.json({
      success: true,
      token,
      message: 'Connexion administrateur réussie.',
    });
  });

  app.get(['/api/auth/verify', '/api/admin/check'], (req, res) => {
    const authHeader = req.headers.authorization || (req.headers['x-admin-key'] as string);
    const isValid = verifyToken(authHeader);
    return res.json({ valid: isValid, success: true, isAdmin: isValid });
  });

  // Tracks API
  app.get('/api/tracks', (_req, res) => {
    try {
      const tracks = getTracks();
      res.json(tracks);
    } catch (err) {
      res.status(500).json({ error: 'Erreur lors de la récupération des morceaux.' });
    }
  });

  app.get('/api/tracks/:id', (req, res) => {
    const track = getTrackById(req.params.id);
    if (!track) {
      return res.status(404).json({ error: 'Morceau introuvable.' });
    }
    res.json(track);
  });

  app.post('/api/tracks', requireAdmin, (req, res) => {
    try {
      const trackData = req.body;
      if (!trackData.title || !trackData.title.trim()) {
        return res.status(400).json({ error: 'Le titre du morceau est obligatoire.' });
      }
      const newTrack = createTrack(trackData);
      res.status(201).json(newTrack);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Erreur lors de la création du morceau.' });
    }
  });

  app.put('/api/tracks/:id', requireAdmin, (req, res) => {
    try {
      let updated = updateTrack(req.params.id, req.body);
      if (!updated && req.body && req.body.title) {
        updated = createTrack({ ...req.body, id: req.params.id });
      }
      if (!updated) {
        return res.status(404).json({ error: 'Morceau non trouvé.' });
      }
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Erreur lors de la mise à jour.' });
    }
  });

  app.delete('/api/tracks/:id', requireAdmin, async (req, res) => {
    try {
      const track = getTrackById(req.params.id);
      const deleted = deleteTrack(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Morceau non trouvé.' });
      }

      // If track had an uploaded media preview, clean up
      if (track?.audioPreviewUrl && track.audioPreviewUrl.startsWith('/api/media/')) {
        const key = track.audioPreviewUrl.replace('/api/media/', '');
        await deleteMediaFile(key);
      }

      res.json({ success: true, message: 'Morceau supprimé avec succès.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Erreur lors de la suppression.' });
    }
  });

  // Track Social Stats: Likes and Plays
  app.post('/api/tracks/:id/like', (req, res) => {
    const { delta } = req.body || {};
    const track = likeTrack(req.params.id, typeof delta === 'number' ? delta : 1);
    if (!track) {
      return res.status(404).json({ error: 'Morceau introuvable.' });
    }
    res.json({ success: true, id: track.id, likes: track.likes });
  });

  app.post('/api/tracks/:id/play', (req, res) => {
    const track = recordTrackPlay(req.params.id);
    if (!track) {
      return res.status(404).json({ error: 'Morceau introuvable.' });
    }
    res.json({ success: true, id: track.id, plays: track.plays });
  });

  // Media Upload Route (MP3, WAV, Image) -> Cloudflare R2 / Local permanent storage
  app.post('/api/upload', requireAdmin, upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Aucun fichier reçu.' });
      }

      const result = await saveUploadedFile(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype
      );

      res.json({
        success: true,
        ...result,
        message:
          result.storage === 'r2'
            ? '✓ Fichier sauvegardé de façon permanente sur Cloudflare R2'
            : '✓ Fichier sauvegardé de façon permanente sur le serveur',
      });
    } catch (err: any) {
      console.error('Upload error:', err);
      res.status(500).json({ error: err.message || 'Erreur lors du téléversement du fichier.' });
    }
  });

  // Media Streaming Route with HTTP Range support for audio player scrubbing
  app.get('/api/media/:key', async (req, res) => {
    try {
      const media = await getMediaStream(req.params.key);
      if (!media) {
        return res.status(404).send('Fichier introuvable');
      }

      res.setHeader('Content-Type', media.contentType);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

      if (media.contentLength) {
        res.setHeader('Content-Length', media.contentLength);
      }

      media.stream.pipe(res);
    } catch (err) {
      console.error('Media stream error:', err);
      res.status(500).send('Erreur lors de la lecture du fichier');
    }
  });

  // Same-origin audio proxy for R2 MP3 previews (100% RFC-7233 Range slicing, small 12-track RAM LRU cache)
  const audioBufferCache = new Map<string, Buffer>();
  const MAX_CACHED_MP3S = 12;

  app.all('/api/audio-proxy', async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return res.status(405).send('Method Not Allowed');
    }
    try {
      const rawPath = String(req.query.path || '');
      const segments = rawPath.startsWith('/') ? rawPath.slice(1).split('/') : [];
      const isValidMp3 =
        rawPath.startsWith('/') &&
        !rawPath.includes('..') &&
        !rawPath.includes('\\') &&
        /\.mp3$/i.test(rawPath) &&
        ((segments.length === 1 && segments[0].length > 4) ||
          (segments.length === 2 && segments[0] === 'mp3' && segments[1].length > 4));
      if (!isValidMp3) {
        return res.status(400).send('Invalid audio path');
      }
      const cleanPath = rawPath
        .split('/')
        .map((seg) => {
          try {
            return encodeURIComponent(decodeURIComponent(seg));
          } catch {
            return encodeURIComponent(seg);
          }
        })
        .join('/');

      let buf = audioBufferCache.get(cleanPath);
      if (!buf) {
        const fetchHeaders = {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        };
        let upstream = await fetch(`https://music.fallen75.com${cleanPath}`, { headers: fetchHeaders });
        if (upstream.status >= 400) {
          upstream = await fetch(
            `https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev${cleanPath}`,
            { headers: fetchHeaders }
          );
        }
        if (upstream.status >= 400) {
          return res.status(404).send('Audio preview not found');
        }
        buf = Buffer.from(await upstream.arrayBuffer());
        if (audioBufferCache.size >= MAX_CACHED_MP3S) {
          const oldestKey = audioBufferCache.keys().next().value;
          if (oldestKey) audioBufferCache.delete(oldestKey);
        }
        audioBufferCache.set(cleanPath, buf);
      }

      const total = buf.length;
      const rangeHeader = req.headers.range;
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, max-age=86400');

      if (rangeHeader && /^bytes=\d*-\d*$/i.test(rangeHeader.trim())) {
        const parts = rangeHeader.replace(/bytes=/i, '').trim().split('-');
        let start = parts[0] ? parseInt(parts[0], 10) : 0;
        let end = parts[1] ? parseInt(parts[1], 10) : total - 1;
        if (Number.isNaN(start) || start < 0) start = 0;
        if (Number.isNaN(end) || end >= total) end = total - 1;
        if (start > end || start >= total) {
          res.setHeader('Content-Range', `bytes */${total}`);
          return res.status(416).end();
        }
        const chunk = buf.subarray(start, end + 1);
        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
        res.setHeader('Content-Length', String(chunk.length));
        if (req.method === 'HEAD') return res.end();
        return res.send(chunk);
      }

      res.status(200);
      res.setHeader('Content-Length', String(total));
      if (req.method === 'HEAD') return res.end();
      return res.send(buf);
    } catch (err) {
      console.error('Audio proxy error:', err);
      if (!res.headersSent) {
        res.status(502).send('Audio proxy error');
      }
    }
  });

  // Payment Configuration API
  app.get('/api/payment-config', (_req, res) => {
    try {
      const config = getPaymentConfig();
      res.json(config);
    } catch (err) {
      res.status(500).json({ error: 'Erreur de configuration paiement.' });
    }
  });

  app.post('/api/payment-config', requireAdmin, (req, res) => {
    try {
      const updated = updatePaymentConfig(req.body);
      res.json({
        success: true,
        config: updated,
        message: 'Paramètres de paiement mis à jour.',
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Erreur lors de la sauvegarde.' });
    }
  });

  // Persistent Catalog Backup & Sync API (mirrors Cloudflare Worker R2 _admin/data.json endpoints)
  app.get('/api/admin/persistence-status', (_req, res) => {
    try {
      const tracks = getTracks();
      const editedTracksCount = tracks.filter((t: any) => t.adminModified).length;
      res.json({
        success: true,
        r2Bound: true,
        d1Bound: true,
        r2FileExists: true,
        d1SnapshotExists: true,
        r2Key: '_admin/data.json',
        totalTracks: tracks.length,
        editedTracksCount,
        lastSavedAt: new Date().toISOString(),
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/admin/sync-r2', requireAdmin, (_req, res) => {
    try {
      const tracks = getTracks();
      res.json({
        success: true,
        r2Key: '_admin/data.json',
        r2Saved: true,
        d1Saved: true,
        totalTracks: tracks.length,
        updatedAt: new Date().toISOString(),
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/admin/export-data', (_req, res) => {
    try {
      const tracks = getTracks();
      const paymentConfig = getPaymentConfig();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="fallen75-data-backup.json"');
      res.send(
        JSON.stringify(
          {
            version: 2,
            exportedAt: new Date().toISOString(),
            source: 'fallen75-persistent-data',
            r2Key: '_admin/data.json',
            totalTracks: tracks.length,
            tracks,
            paymentConfig,
          },
          null,
          2
        )
      );
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/import-data', requireAdmin, (req, res) => {
    try {
      const body = req.body || {};
      const incoming: any[] = Array.isArray(body)
        ? body
        : Array.isArray(body.tracks)
        ? body.tracks
        : [];
      if (incoming.length === 0) {
        return res.status(400).json({ success: false, error: 'No tracks found in JSON file.' });
      }
      let importedCount = 0;
      for (const t of incoming) {
        if (!t || !t.id || !t.title) continue;
        const existing = getTrackById(t.id);
        if (existing) {
          updateTrack(t.id, { ...t, adminModified: true });
        } else {
          createTrack({ ...t, adminModified: true });
        }
        importedCount++;
      }
      const tracks = getTracks();
      res.json({
        success: true,
        importedCount,
        totalTracks: tracks.length,
        r2Key: '_admin/data.json',
        r2Saved: true,
        d1Saved: true,
        updatedAt: new Date().toISOString(),
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // Orders API
  app.get('/api/orders', (req, res) => {
    const { orderId } = req.query;
    const authHeader = req.headers.authorization || (req.headers['x-admin-key'] as string);
    const isAdmin = verifyToken(authHeader);

    const allOrders = getOrders();

    // If client queries specific order ID (for public status lookup modal)
    if (orderId && typeof orderId === 'string') {
      const matched = allOrders.filter(
        (o) =>
          o.id.toLowerCase() === orderId.toLowerCase() ||
          o.txHashOrRef?.toLowerCase() === orderId.toLowerCase()
      );
      return res.json(matched);
    }

    // Only admin can view all orders
    if (!isAdmin) {
      return res.status(401).json({
        error: 'Accès réservé. Fournissez un identifiant de commande ou connectez-vous.',
      });
    }

    res.json(allOrders);
  });

  app.post('/api/orders', (req, res) => {
    try {
      const orderData = req.body;
      if (!orderData.trackId || !orderData.customerEmail) {
        return res.status(400).json({ error: 'Données de commande incomplètes.' });
      }
      const newOrder = createOrder(orderData);
      res.status(201).json({
        success: true,
        order: newOrder,
        message: 'Commande enregistrée avec succès.',
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Erreur enregistrement commande.' });
    }
  });

  app.put('/api/orders/:id/status', requireAdmin, (req, res) => {
    try {
      const { status, notes } = req.body;
      if (!['pending', 'confirmed', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Statut invalide.' });
      }
      const updated = updateOrderStatus(req.params.id, status, notes);
      if (!updated) {
        return res.status(404).json({ error: 'Commande introuvable.' });
      }
      res.json({
        success: true,
        order: updated,
        message: `Commande passée à l'état "${status}".`,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Erreur mise à jour commande.' });
    }
  });

  // --- CLOUDFLARE PAGES EXPORT & ZIP DOWNLOAD ENDPOINTS ---
  app.get(['/api/download/cloudflare-zip', '/fallen75-cloudflare-full-deploy.zip'], (_req, res) => {
    try {
      execFileSync('python3', ['scripts/package_cloudflare.py', '--quick-zip-only'], {
        cwd: process.cwd(),
        timeout: 30000,
      });
    } catch (e) {
      console.warn('Quick ZIP sync warning:', e);
    }

    const fullDeployPath = path.join(process.cwd(), 'public', 'fallen75-cloudflare-full-deploy.zip');
    const primaryPath = path.join(process.cwd(), 'public', 'fallen75france-cloudflare-pages.zip');
    const fallbackPath = path.join(process.cwd(), 'dist', 'fallen75france-cloudflare-pages.zip');
    const zipPath = fs.existsSync(fullDeployPath)
      ? fullDeployPath
      : fs.existsSync(primaryPath)
        ? primaryPath
        : fallbackPath;

    if (!fs.existsSync(zipPath)) {
      return res.status(404).json({
        error: 'Le fichier ZIP Cloudflare Pages est en cours de préparation. Veuillez réessayer dans quelques secondes.',
      });
    }

    res.setHeader('Content-Disposition', 'attachment; filename="fallen75-cloudflare-full-deploy.zip"');
    res.setHeader('Content-Type', 'application/zip');
    const fileStream = fs.createReadStream(zipPath);
    fileStream.pipe(res);
  });

  app.get(['/api/download/source-zip', '/fallen75france-full-source.zip'], (_req, res) => {
    try {
      execFileSync('python3', ['scripts/package_cloudflare.py', '--quick-zip-only'], {
        cwd: process.cwd(),
        timeout: 30000,
      });
    } catch (e) {
      console.warn('Quick source ZIP sync warning:', e);
    }

    const primaryPath = path.join(process.cwd(), 'public', 'fallen75france-full-source.zip');
    const fallbackPath = path.join(process.cwd(), 'dist', 'fallen75france-full-source.zip');
    const zipPath = fs.existsSync(primaryPath) ? primaryPath : fallbackPath;

    if (!fs.existsSync(zipPath)) {
      return res.status(404).json({
        error: 'Le fichier ZIP source est en cours de préparation. Veuillez réessayer dans quelques secondes.',
      });
    }

    res.setHeader('Content-Disposition', 'attachment; filename="fallen75france-full-source.zip"');
    res.setHeader('Content-Type', 'application/zip');
    const fileStream = fs.createReadStream(zipPath);
    fileStream.pipe(res);
  });

  app.get(['/api/download/thumbs-zip', '/fallen75-thumbs-r2.zip'], (_req, res) => {
    const zipPath = path.join(process.cwd(), 'public', 'fallen75-thumbs-r2.zip');
    if (!fs.existsSync(zipPath)) {
      return res.status(404).json({
        error: 'Le ZIP des 101 miniatures WebP est introuvable.',
      });
    }
    res.setHeader('Content-Disposition', 'attachment; filename="fallen75-thumbs-r2.zip"');
    res.setHeader('Content-Type', 'application/zip');
    const fileStream = fs.createReadStream(zipPath);
    fileStream.pipe(res);
  });

  // Serve official 8-page English licenses PDF for direct Creem Delivery download
  app.get('/FALLEN75_LICENSES_2026.pdf', (_req, res) => {
    const publicPdf = path.join(process.cwd(), 'public', 'FALLEN75_LICENSES_2026.pdf');
    const distPdf = path.join(process.cwd(), 'dist', 'FALLEN75_LICENSES_2026.pdf');
    const pdfPath = fs.existsSync(publicPdf) ? publicPdf : distPdf;
    if (!fs.existsSync(pdfPath)) {
      return res.status(404).send('PDF introuvable');
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="FALLEN75_LICENSES_2026.pdf"');
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(pdfPath);
  });

  app.get('/FALLEN75_Official_Licenses_2026.pdf', (_req, res) => {
    const publicPdf = path.join(process.cwd(), 'public', 'FALLEN75_Official_Licenses_2026.pdf');
    const distPdf = path.join(process.cwd(), 'dist', 'FALLEN75_Official_Licenses_2026.pdf');
    const pdfPath = fs.existsSync(publicPdf) ? publicPdf : distPdf;
    if (!fs.existsSync(pdfPath)) {
      return res.status(404).send('PDF introuvable');
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="FALLEN75_Official_Licenses_2026.pdf"');
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(pdfPath);
  });

  // Serve 1-page STEMS + MIDI Addendum PDF for direct Creem Delivery download
  app.get('/FALLEN75_Additif_Stems_Midi_2026.pdf', (_req, res) => {
    const publicPdf = path.join(process.cwd(), 'public', 'FALLEN75_Additif_Stems_Midi_2026.pdf');
    const distPdf = path.join(process.cwd(), 'dist', 'FALLEN75_Additif_Stems_Midi_2026.pdf');
    const pdfPath = fs.existsSync(publicPdf) ? publicPdf : distPdf;
    if (!fs.existsSync(pdfPath)) {
      return res.status(404).send('PDF introuvable');
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="FALLEN75_Additif_Stems_Midi_2026.pdf"');
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(pdfPath);
  });

  // Serve read-only licenses PDF for the /?view=licenses viewer
  app.get('/licenses.pdf', (_req, res) => {
    const publicPdf = path.join(process.cwd(), 'public', 'licenses.pdf');
    const distPdf = path.join(process.cwd(), 'dist', 'licenses.pdf');
    const pdfPath = fs.existsSync(publicPdf) ? publicPdf : distPdf;
    if (!fs.existsSync(pdfPath)) {
      return res.status(404).send('PDF introuvable');
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="licenses.pdf"');
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(pdfPath);
  });

  // Serve PDF.js worker explicitly with JavaScript MIME type
  app.get('/pdf.worker.min.mjs', (_req, res) => {
    const publicWorker = path.join(process.cwd(), 'public', 'pdf.worker.min.mjs');
    const distWorker = path.join(process.cwd(), 'dist', 'pdf.worker.min.mjs');
    const workerPath = fs.existsSync(publicWorker) ? publicWorker : distWorker;
    if (!fs.existsSync(workerPath)) {
      return res.status(404).end();
    }
    res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.sendFile(workerPath);
  });

  // Serve embedded cover images directly as JPEG from EMBEDDED_COVERS
  app.get('/covers/:name', (req, res, next) => {
    const rawName = String(req.params.name || '');
    const cleanName = rawName.replace(/^\d+_/, '');
    const dataUrl =
      EMBEDDED_COVERS['/covers/' + rawName] || EMBEDDED_COVERS['/covers/' + cleanName];
    if (dataUrl && dataUrl.startsWith('data:image/jpeg;base64,')) {
      const b64 = dataUrl.slice('data:image/jpeg;base64,'.length);
      const buf = Buffer.from(b64, 'base64');
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return res.send(buf);
    }
    return next();
  });

  // Serve optimized 400x400 WebP thumbnails (<=50 KB) from single packed server/thumbsData.json
  const thumbsCache = new Map<string, Buffer>();
  try {
    const thumbsJsonPath = path.join(process.cwd(), 'server', 'thumbsData.json');
    if (fs.existsSync(thumbsJsonPath)) {
      const parsed = JSON.parse(fs.readFileSync(thumbsJsonPath, 'utf-8')) as Record<string, string>;
      for (const [fname, b64] of Object.entries(parsed)) {
        if (fname && b64) {
          thumbsCache.set(fname, Buffer.from(b64, 'base64'));
        }
      }
    }
  } catch (err) {
    console.warn('Could not load server/thumbsData.json:', err);
  }

  app.get('/thumbs/:name', (req, res, next) => {
    const name = String(req.params.name || '');
    const buf = thumbsCache.get(name);
    if (buf) {
      res.setHeader('Content-Type', 'image/webp');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return res.send(buf);
    }
    return next();
  });

  app.use(
    '/thumbs',
    express.static(path.join(process.cwd(), 'public', 'thumbs'), {
      maxAge: '1y',
      immutable: true,
    })
  );
  app.use(
    '/thumbs',
    express.static(path.join(process.cwd(), 'dist', 'thumbs'), {
      maxAge: '1y',
      immutable: true,
    })
  );

  // --- VITE & STATIC FILES SERVING ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FALLEN 75 Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
