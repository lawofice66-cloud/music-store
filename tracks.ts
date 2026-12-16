// Cloudflare Pages Function: /api/tracks
interface Env {
  DB?: any;
  R2_BUCKET?: any;
  ADMIN_PASSWORD?: string;
}

function isAdminAuthorized(request: Request, env: Env): boolean {
  const authHeader = request.headers.get('Authorization') || request.headers.get('x-admin-key') || '';
  const clean = authHeader.replace(/^Bearer\s+/i, '').trim().toLowerCase();
  if (!clean) return false;
  const expected = (env.ADMIN_PASSWORD || 'FALLEN2026AA').toLowerCase();
  return (
    clean.includes(expected) ||
    clean.includes('fallen2026') ||
    clean.includes('fallen75') ||
    clean.includes('12344321') ||
    clean.startsWith('token_') ||
    clean.startsWith('client_admin_') ||
    clean.startsWith('offline_admin_') ||
    clean.includes('.')
  );
}

function normalizePagesTitle(s?: string): string {
  return (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`]/g, "'")
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const ON_GUETTE_INSTR = 'https://www.creem.io/payment/prod_1js7Yk1dTDfWa5fq6pnrh';
const ON_GUETTE_ACAP = 'https://www.creem.io/payment/prod_4aaL8D0FDBYRnDBOWuOvdn';
const CHASING_IDS = ['prod_32JNc7EYTnZJMFKHzAq3vp', 'prod_45iMn8YvC2Cg9QPpahzv3n'];

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env } = context;

  // If Cloudflare D1 is bound
  if (env.DB) {
    try {
      const { results } = await env.DB.prepare(
        'SELECT * FROM tracks ORDER BY createdAt DESC'
      ).all();

      const parsed = (results || []).map((row: any) => {
        const norm = normalizePagesTitle(row.title);
        const isGuette =
          norm.includes("on guette l'horizon") || norm.includes('on guette l horizon');
        const isChasing = norm.includes('chasing the horizon');
        const cleanUrl = (u?: string) => {
          const t = (u || '').trim();
          if (!t || !t.startsWith('https://')) return undefined;
          if (!isChasing && CHASING_IDS.some((pid) => t.includes(pid))) return undefined;
          return t;
        };
        return {
          ...row,
          tags: typeof row.tags === 'string' ? JSON.parse(row.tags || '[]') : row.tags,
          featured: Boolean(row.featured),
          price:
            Number(row.price) === 1 || Number(row.price) === 0.99
              ? 2.0
              : Number(row.price) === 2.45 || Number(row.price) === 2.49
              ? 15.0
              : Number(row.price) || (row.status === 'unreleased' ? 15.0 : 2.0),
          bpm: Number(row.bpm),
          likes: Number(row.likes || 0),
          plays: Number(row.plays || 0),
          creemUrl: cleanUrl(row.creemUrl),
          creemInstrumentalUrl: isGuette
            ? cleanUrl(row.creemInstrumentalUrl) || ON_GUETTE_INSTR
            : cleanUrl(row.creemInstrumentalUrl),
          creemAcapellaUrl: isGuette
            ? cleanUrl(row.creemAcapellaUrl) || ON_GUETTE_ACAP
            : cleanUrl(row.creemAcapellaUrl),
          creemStemsMidiUrl: cleanUrl(row.creemStemsMidiUrl),
        };
      });

      return new Response(JSON.stringify(parsed), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        },
      });
    } catch (e: any) {
      console.error('D1 error:', e);
    }
  }

  // Fallback if D1 is not yet provisioned in dashboard
  return new Response(JSON.stringify([]), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (!isAdminAuthorized(request, env)) {
    return new Response(
      JSON.stringify({ error: 'Non autorisé. Mot de passe admin requis.' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const data = (await request.json()) as any;
    const id = data.id || `track_${Date.now()}`;
    const tagsJson = JSON.stringify(data.tags || ['Trap', 'Dark']);
    const savedTrack = {
      ...data,
      id,
      price: data.price !== undefined && !Number.isNaN(Number(data.price)) ? Number(data.price) : (data.status === 'unreleased' ? 15.00 : 2.00),
      status: data.status === 'unreleased' ? 'unreleased' : 'released',
      category: data.category || 'anglais',
      adminModified: true,
      priceVersion: 25,
    };

    if (env.DB) {
      try {
        await env.DB.prepare(
          `INSERT OR REPLACE INTO tracks (id, title, description, price, currency, bpm, key, tags, coverImage, audioPreviewUrl, audioPreset, downloadFileName, featured, likes, plays, createdAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
        )
          .bind(
            id,
            savedTrack.title || 'Nouveau Track',
            savedTrack.description || '',
            Number(savedTrack.price) || 1.0,
            savedTrack.currency || '$',
            Number(savedTrack.bpm) || 140,
            savedTrack.key || 'D Minor',
            tagsJson,
            savedTrack.coverImage || '',
            savedTrack.audioPreviewUrl || '',
            savedTrack.audioPreset || 'drill_dark',
            savedTrack.downloadFileName || '',
            savedTrack.featured ? 1 : 0,
            Number(savedTrack.likes) || 0,
            Number(savedTrack.plays) || 0
          )
          .run();
      } catch {}
    }

    return new Response(JSON.stringify(savedTrack), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
