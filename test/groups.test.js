import assert from 'node:assert/strict';
import test from 'node:test';
import { GROUPS, NEW_GROUP } from '../src/apps.js';
import { MAKE_GROUP, groupsOf, pickGroup } from '../src/groups.js';
import { adminPage } from '../src/pages.js';

const app = (id, group) => ({ id, name: id, desc: '', needs: '', group, url: `https://${id}.kr/` });

test('직접 만든 묶음은 기본 묶음 뒤에 한 번씩, 먼저 만든 순서로 나온다', () => {
  assert.deepEqual(groupsOf([]), [NEW_GROUP, ...GROUPS]);
  // 저장된 앱은 최근에 추가한 것이 앞에 있다.
  assert.deepEqual(groupsOf([app('c', '나'), app('b', '가'), app('a', '가'), app('d', GROUPS[0])]), [NEW_GROUP, ...GROUPS, '가', '나']);
});

test('묶음 고르기와 새로 만들기', () => {
  const groups = groupsOf([app('a', 'Lab')]);
  assert.equal(pickGroup(GROUPS[1], '무시', groups), GROUPS[1]);
  assert.equal(pickGroup('Lab', '', groups), 'Lab');
  assert.equal(pickGroup('없는 묶음', '', groups), null);
  assert.equal(pickGroup('', '', groups), null);
  assert.equal(pickGroup(MAKE_GROUP, '  학생처   업무 ', groups), '학생처 업무');
  assert.equal(pickGroup(MAKE_GROUP, 'lab', groups), 'Lab');
  for (const bad of ['', '   ', '전체', MAKE_GROUP, '가'.repeat(31)]) assert.equal(pickGroup(MAKE_GROUP, bad, groups), null, bad);
});

test('관리 화면에 묶음 선택 칸이 있고 적은 값이 남는다', () => {
  const own = [app('a', '<b>')];
  const out = adminPage('n', own, groupsOf(own), { group: MAKE_GROUP, newGroup: '"새"' });
  assert.equal(out.match(/<select /g).length, 2);
  assert.ok(out.includes('value="&#34;새&#34;"'));
  assert.ok(!out.includes('<b>'));
  assert.match(out, /<option value="&#60;b&#62;" selected>/);
});
