import { GROUPS, NEW_GROUP } from './apps.js';

/** 묶음 선택 칸에서 '새 묶음 만들기'를 뜻하는 값 */
export const MAKE_GROUP = '__new__';
export const MAX_GROUP = 30;

/** 고를 수 있는 묶음. 직접 만든 묶음은 앱에 적힌 이름에서 찾으므로, 속한 앱이 없어지면 함께 사라진다. */
export const groupsOf = (own) => [...new Set([NEW_GROUP, ...GROUPS, ...own.map((a) => a.group).reverse()])];

/** 고른 묶음의 이름. 쓸 수 없으면 null */
export function pickGroup(chosen, typed, groups) {
  if (chosen !== MAKE_GROUP) return groups.includes(chosen) ? chosen : null;
  const name = typed.replace(/\s+/g, ' ').trim();
  // '전체'는 포털의 모두 보기 단추와 헷갈린다.
  if (!name || [...name].length > MAX_GROUP || name === '전체' || name === MAKE_GROUP) return null;
  return groups.find((g) => g.toLowerCase() === name.toLowerCase()) ?? name;
}
