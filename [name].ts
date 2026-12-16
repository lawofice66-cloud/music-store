import { EMBEDDED_COVERS } from '../../src/data/embeddedCovers';

export const onRequestGet = async (context: any) => {
  const rawName = String(context.params?.name || '');
  const cleanName = rawName.replace(/^\d+_/, '');
  const dataUrl =
    EMBEDDED_COVERS['/covers/' + rawName] || EMBEDDED_COVERS['/covers/' + cleanName];

  if (dataUrl && dataUrl.startsWith('data:image/jpeg;base64,')) {
    const b64 = dataUrl.slice('data:image/jpeg;base64,'.length);
    const binStr = atob(b64);
    const bytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) {
      bytes[i] = binStr.charCodeAt(i);
    }
    return new Response(bytes, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  }

  return new Response('Cover not found', { status: 404 });
};
