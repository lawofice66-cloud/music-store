// Cloudflare Pages Function: /api/audio-proxy
export const onRequestGet: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  const rawPath = url.searchParams.get('path') || '';
  if (!rawPath || !rawPath.startsWith('/mp3/')) {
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
    upstream = await fetch(
      'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tu%20es%20ma%20chanson.mp3',
      { headers }
    );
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
