import assert from 'node:assert/strict';
import test from 'node:test';
import { hashPassword, sessionCookie, setupTokenValid, signedIn } from '../src/access.js';
import { cleanUrl, readHtml, readSite } from '../src/site.js';

test('로그인 쿠키', async () => {
  const cookie = (await sessionCookie('key', 1000)).split(';')[0];
  assert.equal(await signedIn(cookie, 'key', 2000), true);
  assert.equal(await signedIn(cookie, 'other', 2000), false);
  assert.equal(await signedIn(cookie, null, 2000), false);
  assert.equal(await signedIn(cookie, 'key', 1000 + 31 * 86_400_000), false);
  assert.equal(await signedIn(cookie.replace(/=\d+/, '=9999999999999'), 'key', 2000), false);
});

test('비밀번호 해시와 설정 링크', async () => {
  const a = await hashPassword('열두 글자가 넘는 비밀번호');
  assert.equal((await hashPassword('열두 글자가 넘는 비밀번호', a.salt)).hash, a.hash);
  assert.notEqual((await hashPassword('다른 비밀번호', a.salt)).hash, a.hash);
  const token = `2000000000000.${'a'.repeat(64)}`;
  assert.equal(await setupTokenValid(token, token, 1), true);
  assert.equal(await setupTokenValid(token, token, 2000000000001), false);
  assert.equal(await setupTokenValid('x', token, 1), false);
  assert.equal(await setupTokenValid('', undefined, 1), false);
});

test('웹주소 정리', () => {
  assert.equal(cleanUrl(' example.com/a '), 'https://example.com/a');
  assert.equal(cleanUrl('https://한글.kr/'), 'https://xn--bj0bj06e.kr/');
  for (const bad of ['', 'a b.com', 'http://example.com', 'javascript:alert(1)', 'https://localhost/', 'https://127.0.0.1/', 'https://u:p@example.com/', 'https://example.com:8443/', 'data:text/html,x']) assert.equal(cleanUrl(bad), null, bad);
});

test('이름과 설명 읽기', async () => {
  assert.deepEqual(readHtml('<!-- <title>x</title> --><script>"<title>y</title>"</script><title>\n A &amp; B&#39;s </title><meta content="a > b" name="description">', 'https://a.kr/'), { name: "A & B's", desc: 'a > b' });
  assert.deepEqual(readHtml('<meta property=og:title content="제목">', 'https://a.kr/'), { name: '제목', desc: '' });
  assert.equal(readHtml('<title>GitHub - me/tool: 도구</title><meta property="og:description" content="좋은 도구. Contribute to me/tool development by creating an account on GitHub.">', 'https://github.com/me/tool').name, 'tool');
  assert.deepEqual(readHtml('<title>Claude Artifact</title><meta name=description content=x>', 'https://claude.ai/artifact/a'), { name: '', desc: '' });
  assert.equal([...readHtml(`<title>${'가'.repeat(99)}</title>`, 'https://a.kr/').name].length, 60);
  const euckr = Uint8Array.from([...'<meta charset=euc-kr><title>'].map((c) => c.charCodeAt(0)).concat([0xb0, 0xa1], [...'</title>'].map((c) => c.charCodeAt(0))));
  assert.equal((await readSite('https://a.kr/', async () => new Response(euckr, { headers: { 'Content-Type': 'text/html' } }))).name, '가');
  assert.equal((await readSite('https://a.kr/', async () => new Response('<title>오류</title>', { status: 403, headers: { 'Content-Type': 'text/html' } }))).name, '');
  assert.equal((await readSite('https://a.kr/', async () => { throw new Error(); })).name, '');
});
