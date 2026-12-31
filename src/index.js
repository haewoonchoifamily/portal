import { clearCookie, MIN_PASSWORD, randomHex, sessionCookie, signedIn } from './access.js';
import { APPS } from './apps.js';
import { groupsOf, pickGroup } from './groups.js';
import { adminPage, closedPage, expiredPage, loginPage, portalPage, setupPage } from './pages.js';
import { SHOTS } from './shots.js';
import { cleanUrl, readSite } from './site.js';
export { Store } from './store.js';

const BAD_GROUP = '묶음을 고르거나, 새 묶음의 이름을 적어 주세요. ‘전체’라는 이름은 쓸 수 없습니다.';
const SAFE = {
  'Referrer-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
};

function html(make, { status = 200, cache = 'no-store', cookie } = {}) {
  const nonce = crypto.randomUUID();
  return new Response(make(nonce), {
    status,
    headers: {
      ...SAFE,
      'Cache-Control': cache,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': `default-src 'none'; img-src 'self' data:; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
      ...(cookie && { 'Set-Cookie': cookie }),
    },
  });
}
const plain = (text, status) => new Response(text, { status, headers: { ...SAFE, 'Content-Type': 'text/plain; charset=utf-8' } });
const go = (to, cookie) => new Response(null, { status: 303, headers: { ...SAFE, 'Cache-Control': 'no-store', Location: to, ...(cookie && { 'Set-Cookie': cookie }) } });
const bare = (url) => url.replace(/\/$/, '');

async function get(request, url, store) {
  const cookies = request.headers.get('Cookie');
  const admin = async () => Boolean(cookies?.includes('__Host-portal=')) && signedIn(cookies, await store.sessionKey());

  if (url.pathname === '/') {
    // 저장소에 문제가 있어도 기본 앱은 보여 준다.
    const [own, isAdmin] = await Promise.all([store.apps(), admin()]).catch((e) => { console.error(e); return [[], false]; });
    return html((n) => portalPage(n, [...own, ...APPS], groupsOf(own), SHOTS, isAdmin));
  }
  if (url.pathname === '/admin') {
    if (!(await store.sessionKey())) return html(closedPage);
    if (!(await admin())) return html((n) => loginPage(n));
    const own = await store.apps();
    const added = own.find((a) => a.id === url.searchParams.get('added'));
    return html((n) => adminPage(n, own, groupsOf(own), added ? { message: `‘${added.name}’ 앱을 ‘${added.group}’ 묶음에 추가했습니다.`, open: added.id } : {}));
  }
  if (url.pathname === '/setup') {
    const token = url.searchParams.get('token') ?? '';
    return (await store.setupOpen(token)) ? html((n) => setupPage(n, token)) : html(expiredPage, { status: 410 });
  }
  const id = url.pathname.match(/^\/shots\/([a-z0-9-]+)\.jpg$/)?.[1];
  if (id && Object.hasOwn(SHOTS, id)) return new Response(SHOTS[id], { headers: { ...SAFE, 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=3600' } });
  return plain('없는 주소입니다.', 404);
}

async function post(request, url, store, env) {
  if (request.headers.get('Origin') !== url.origin) return plain('허용되지 않은 요청입니다.', 403);
  if (Number(request.headers.get('Content-Length') ?? 0) > 20_000) return plain('너무 큰 요청입니다.', 413);
  const form = await request.formData().catch(() => new FormData());
  const text = (name, max) => { const v = form.get(name); return typeof v === 'string' ? v.slice(0, max) : ''; };

  if (url.pathname === '/logout') return go('/', clearCookie);

  if (url.pathname === '/login' || url.pathname === '/setup') {
    const { success } = await env.LOGIN_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'local' });
    const busy = '너무 여러 번 시도했습니다. 1분 뒤에 다시 해 주세요.';
    const password = text('password', 200);
    if (url.pathname === '/login') {
      if (!success) return html((n) => loginPage(n, busy), { status: 429 });
      const key = await store.login(password);
      return key ? go('/admin', await sessionCookie(key)) : html((n) => loginPage(n, '비밀번호가 맞지 않습니다.'), { status: 401 });
    }
    const token = text('token', 200);
    const wrong = !success ? busy : password.length < MIN_PASSWORD ? `${MIN_PASSWORD}자 이상으로 정해 주세요.` : password !== text('again', 200) ? '두 비밀번호가 다릅니다.' : '';
    if (wrong) return html((n) => setupPage(n, token, wrong), { status: success ? 400 : 429 });
    const key = await store.setPassword(token, password);
    return key ? go('/admin', await sessionCookie(key)) : html(expiredPage, { status: 410 });
  }

  if (!url.pathname.startsWith('/admin/')) return plain('없는 주소입니다.', 404);
  if (!(await signedIn(request.headers.get('Cookie'), await store.sessionKey()))) return go('/admin');

  if (url.pathname === '/admin/add') {
    const again = async (message, more = {}) => { const own = await store.apps(); return html((n) => adminPage(n, own, groupsOf(own), { message, url: text('url', 1000), name: text('name', 60), askName: Boolean(text('name', 60)), group: text('group', 40), newGroup: text('newGroup', 40), ...more }), { status: 400 }); };
    const address = cleanUrl(text('url', 1001));
    if (!address) return again('웹주소가 맞는지 확인해 주세요. https로 시작하는 주소만 쓸 수 있습니다.');
    const own = await store.apps();
    const group = pickGroup(text('group', 40), text('newGroup', 40), groupsOf(own));
    if (!group) return again(BAD_GROUP);
    const known = [...APPS, ...own].find((a) => bare(a.url) === bare(address));
    if (known) return again(`이미 포털에 있는 앱입니다: ${known.name}`);
    const typed = text('name', 60).trim();
    const site = await readSite(address);
    const name = typed || site.name;
    if (!name) return again('이 주소에서 이름을 읽지 못했습니다. 주소가 맞으면 앱 이름을 적고 다시 추가해 주세요.', { askName: true });
    const app = { id: `u-${randomHex(6)}`, name, desc: site.desc, needs: '', group, url: address };
    const result = await store.add(app);
    if (result !== 'ok') return again(result === 'full' ? '더 추가할 수 없습니다. 쓰지 않는 앱을 먼저 삭제해 주세요.' : '이미 포털에 있는 앱입니다.');
    return go(`/admin?added=${app.id}`);
  }
  if (url.pathname === '/admin/edit') {
    const name = text('name', 60).trim();
    const own = await store.apps();
    const group = pickGroup(text('group', 40), text('newGroup', 40), groupsOf(own));
    if (!group) return html((n) => adminPage(n, own, groupsOf(own), { message: BAD_GROUP, open: text('id', 40) }), { status: 400 });
    if (name) await store.edit(text('id', 40), { name, desc: text('desc', 140).trim(), needs: text('needs', 60).trim(), group });
    return go('/admin');
  }
  if (url.pathname === '/admin/remove') {
    await store.remove(text('id', 40));
    return go('/admin');
  }
  return plain('없는 주소입니다.', 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const store = env.STORE.get(env.STORE.idFromName('main'));
    if (request.method === 'GET' || request.method === 'HEAD') return get(request, url, store);
    if (request.method === 'POST') return post(request, url, store, env);
    return plain('허용되지 않은 요청입니다.', 405);
  },
};
