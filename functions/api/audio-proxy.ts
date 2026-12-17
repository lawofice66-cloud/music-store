// Cloudflare Pages Function: /api/audio-proxy
// Strict same-origin R2 MP3 proxy (supports root /*.mp3 and /mp3/*.mp3, NEVER falls back to another song)
function isAllowedMp3Path(rawPath: string): boolean {
  if (!rawPath || !rawPath.startsWith('/') || rawPath.includes('..') || rawPath.includes('\\')) {
    return false;
  }
  if (!/\.mp3$/i.test(rawPath)) {
    return false;
  }
  const segments = rawPath.slice(1).split('/');
  if (segments.length === 1) return segments[0].length > 4;
  if (segments.length === 2) return segments[0] === 'mp3' && segments[1].length > 4;
  return false;
}

export const onRequestGet: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  const rawPath = url.searchParams.get('path') || '';
  if (!isAllowedMp3Path(rawPath)) {
    return new Response('Invalid audio path', { status: 400 });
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

  const range = context.request.headers.get('Range');
  const headers: Record<string, string> = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  };
  if (range) {
    headers['Range'] = range;
  }

  let upstream = await fetch(
    `https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev${cleanPath}`,
    { headers }
  );
  if (upstream.status >= 400) {
    upstream = await fetch(`https://music.fallen75.com${cleanPath}`, { headers });
  }
  if (upstream.status >= 400) {
    return new Response('Audio preview not found', { status: 404 });
  }

  const respHeaders = new Headers(upstream.headers);
  respHeaders.set('Access-Control-Allow-Origin', '*');
  respHeaders.set('Content-Type', 'audio/mpeg');
  respHeaders.set('Accept-Ranges', 'bytes');

  return new Response(upstream.body, {
    status: upstream.status,
    headers: respHeaders,
  });
};
