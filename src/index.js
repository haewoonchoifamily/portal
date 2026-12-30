import { APPS, GROUPS } from './apps.js';
import { portalPage } from './pages.js';
import { SHOTS } from './shots.js';

const SAFE = {
  'Referrer-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
};

export default {
  async fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { ...SAFE, Allow: 'GET, HEAD' } });
    const { pathname } = new URL(request.url);

    if (pathname === '/') {
      const nonce = crypto.randomUUID();
      return new Response(portalPage(nonce, APPS, GROUPS, SHOTS), {
        headers: {
          ...SAFE,
          'Cache-Control': 'no-cache',
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Security-Policy': `default-src 'none'; img-src 'self' data:; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`,
        },
      });
    }

    const id = pathname.match(/^\/shots\/([a-z0-9-]+)\.jpg$/)?.[1];
    if (id && Object.hasOwn(SHOTS, id)) return new Response(SHOTS[id], { headers: { ...SAFE, 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=3600' } });
    return new Response('없는 주소입니다.', { status: 404, headers: { ...SAFE, 'Content-Type': 'text/plain; charset=utf-8' } });
  },
};
