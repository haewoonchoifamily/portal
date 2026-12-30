import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { APPS, GROUPS } from '../src/apps.js';
import { portalPage } from '../src/pages.js';

test('앱 목록이 올바르다', () => {
  assert.equal(new Set(APPS.map((a) => a.id)).size, APPS.length);
  for (const a of APPS) {
    assert.match(a.id, /^[a-z0-9-]+$/);
    assert.ok(a.name && a.desc, a.id);
    assert.ok(GROUPS.includes(a.group), a.id);
    for (const u of [a.url, ...(a.more ?? []).map((m) => m[1])]) assert.equal(new URL(u).protocol, 'https:');
  }
});

test('화면 그림은 파일이 있고 목록에 있는 앱의 것이다', () => {
  for (const [, id] of readFileSync(new URL('../src/shots.js', import.meta.url), 'utf8').matchAll(/shots\/(.+?)\.jpg/g)) {
    assert.ok(existsSync(new URL(`../shots/${id}.jpg`, import.meta.url)), id);
    assert.ok(APPS.some((a) => a.id === id), id);
  }
});

test('글자는 태그로 해석되지 않는다', () => {
  const out = portalPage('n', [{ id: 'x', name: '<b>"', desc: 'd', group: 'g', url: 'https://a.b/' }], ['g'], {});
  assert.ok(!out.includes('<b>"'));
});
