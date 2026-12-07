// Cloudflare Pages Function: /api/audio-proxy
export const onRequestGet: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  const pathPart = url.searchParams.get('path') || '';
  if (!pathPart || !pathPart.startsWith('/mp3/')) {
    return new Response('Invalid audio path', { status: 400 });
  }

  const r2Url = `https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev${pathPart}`;
  const range = context.request.headers.get('Range');
  const headers: Record<string, string> = {};
  if (range) {
    headers['Range'] = range;
  }

  const upstream = await fetch(r2Url, { headers });
  const respHeaders = new Headers(upstream.headers);
  respHeaders.set('Access-Control-Allow-Origin', '*');
  respHeaders.set('Content-Type', 'audio/mpeg');

  return new Response(upstream.body, {
    status: upstream.status,
    headers: respHeaders,
  });
};
