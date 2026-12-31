import { MIN_PASSWORD } from './access.js';
import { MAKE_GROUP, MAX_GROUP } from './groups.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const STYLE = `
:root{color-scheme:light dark;--bg:light-dark(#fff,#0b1726);--panel:light-dark(#fff,#13243a);--ink:light-dark(#10223a,#eaf2fb);--soft:light-dark(#4c5d73,#a9bbd0);--line:light-dark(#d4dee9,#29405c);--band:light-dark(#4fb3e8,#123c5c);--on-band:light-dark(#10223a,#eaf2fb);--go:light-dark(#10223a,#4fb3e8);--on-go:light-dark(#fff,#0b1726);--mark:#ff7a1a}
*{box-sizing:border-box;min-width:0}
[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 'Pretendard','Apple SD Gothic Neo','Noto Sans KR','Malgun Gothic',system-ui,sans-serif;word-break:keep-all;overflow-wrap:anywhere}
button,input{font:inherit;color:inherit}
:focus-visible{outline:3px solid var(--mark);outline-offset:2px}
.in{max-width:1240px;margin:auto;padding-inline:max(16px,4vw)}
header{background:var(--band);color:var(--on-band);padding-block:28px 24px}
h1{font-size:clamp(30px,5vw,44px);line-height:1.1;margin:0;letter-spacing:-.02em}
input{width:100%;min-height:48px;padding:0 16px;border:0;border-radius:8px;background:var(--panel);color:var(--ink)}
.find{margin:18px 0 14px;max-width:560px;display:block}
.tabs{display:flex;flex-wrap:wrap;gap:8px}
.tabs button{min-height:44px;padding:0 16px;border-radius:22px;border:1.5px solid currentColor;background:none;cursor:pointer}
.tabs button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
main{padding-block:12px 56px}
h2{font-size:22px;margin:32px 0 14px}
h2 span{font-weight:400;color:var(--soft);font-size:16px;margin-left:6px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:20px}
.card{display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.shot{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;object-position:top;border-bottom:1px solid var(--line)}
.cover{display:grid;place-items:center;padding:20px;text-align:center;font-size:24px;font-weight:700;line-height:1.25;background:var(--c);color:#10223a}
.body{padding:16px;display:flex;flex-direction:column;flex:1}
h3{margin:0 0 4px;font-size:18px;line-height:1.35}
.body p{margin:0 0 10px;color:var(--soft);font-size:15px}
.needs{font-size:14px;margin:0 0 12px}
.needs b{font-weight:600}
.acts{margin-top:auto;display:flex;flex-wrap:wrap;align-items:center;gap:4px 16px}
.run{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:8px;background:var(--go);color:var(--on-go);font-weight:600;text-decoration:none}
.link{display:inline-flex;align-items:center;min-height:44px;color:var(--ink);font-size:15px}
footer{background:var(--band);color:var(--on-band);padding-block:20px}
footer p{margin-block:0}
.top{display:flex;justify-content:space-between;align-items:center;gap:16px}
.quiet{background:none;border:0;padding:10px 0;min-height:44px;cursor:pointer;color:inherit;text-decoration:underline;text-underline-offset:3px;flex:none;display:inline-flex;align-items:center}
.door{min-height:100vh;min-height:100dvh;display:grid;place-items:center;background:var(--band);color:var(--on-band);padding:16px}
.door form,.door section{width:min(100%,400px)}
label{display:block;margin:16px 0 6px;font-weight:600}
.go{min-height:48px;padding:0 24px;border:0;border-radius:8px;background:var(--go);color:var(--on-go);font-weight:600;cursor:pointer}
.door .go{width:100%;margin-top:16px}
.adder{display:flex;flex-wrap:wrap;gap:10px;max-width:760px}
.adder input{flex:1 1 280px;width:auto}
.adder select{flex:0 1 240px;min-height:48px;padding:0 12px;border:0;border-radius:8px;background:var(--panel);color:var(--ink);font:inherit}
.own .fresh{margin-top:8px}
.say{margin:14px 0 0;font-weight:600}
.own{border:1px solid var(--line);border-radius:12px;background:var(--panel);padding:14px 18px;margin-bottom:12px}
.own .addr{margin:0;color:var(--soft);font-size:14px}
.own input,.own select{width:100%;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit}
.own summary{min-height:44px;display:flex;align-items:center;cursor:pointer;text-decoration:underline;text-underline-offset:3px;width:fit-content}
.own form{max-width:560px}
.own .go{margin-top:16px}
.own .quiet{margin-top:4px}
.none{padding:48px 0;color:var(--soft)}
`;

const page = (nonce, title, body) => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="icon" href="data:,"><style nonce="${nonce}">${STYLE}</style></head><body>${body}</body></html>`;

const door = (nonce, title, body) => page(nonce, title, `<div class="door">${body}</div>`);
const alert = (text) => (text ? `<p class="say" role="alert">${esc(text)}</p>` : '');
const back = '<a class="quiet" href="/">포털로 돌아가기</a>';

export const loginPage = (nonce, error) => door(nonce, '관리자 로그인', `<form method="post" action="/login"><h1>관리자 로그인</h1><label for="password">비밀번호</label><input id="password" name="password" type="password" autocomplete="current-password" required autofocus>${alert(error)}<button class="go">로그인</button>${back}</form>`);

export const closedPage = (nonce) => door(nonce, '설정 필요', `<section><h1>비밀번호를 먼저 정해 주세요</h1><p>받으신 설정 링크를 열면 비밀번호를 정할 수 있습니다.</p>${back}</section>`);

export const expiredPage = (nonce) => door(nonce, '쓸 수 없는 링크', `<section><h1>쓸 수 없는 링크입니다</h1><p>이미 사용했거나 기한이 지났습니다. 새 설정 링크가 필요합니다.</p>${back}</section>`);

export const setupPage = (nonce, token, error) => door(nonce, '비밀번호 정하기', `<form method="post" action="/setup"><h1>비밀번호 정하기</h1><p>포털에 앱을 추가할 때 쓸 비밀번호입니다. ${MIN_PASSWORD}자 이상으로 정해 주세요.</p><input type="hidden" name="token" value="${esc(token)}"><input type="text" name="username" value="portal" autocomplete="username" hidden><label for="password">새 비밀번호</label><input id="password" name="password" type="password" autocomplete="new-password" minlength="${MIN_PASSWORD}" maxlength="200" required autofocus><label for="again">한 번 더</label><input id="again" name="again" type="password" autocomplete="new-password" minlength="${MIN_PASSWORD}" maxlength="200" required>${alert(error)}<button class="go">저장하고 로그인</button></form>`);

/** 묶음 고르기. '새 묶음 만들기'를 고르면 이름 칸이 나타난다. */
function groupPicker(id, groups, chosen, typed = '') {
  const making = chosen === MAKE_GROUP;
  const option = (value, label) => `<option value="${esc(value)}"${value === chosen ? ' selected' : ''}>${esc(label)}</option>`;
  return `<select id="${id}" name="group">${groups.map((g) => option(g, g)).join('')}${option(MAKE_GROUP, '+ 새 묶음 만들기')}</select><input class="fresh" name="newGroup" value="${esc(typed)}" aria-label="새 묶음 이름" placeholder="새 묶음 이름" autocomplete="off" maxlength="${MAX_GROUP}"${making ? ' required' : ' hidden'}>`;
}

export function adminPage(nonce, own, groups, { message = '', url = '', name = '', askName = false, open = '', group = groups[0], newGroup = '' } = {}) {
  const field = (a, key, label, max) => `<label for="${key}-${a.id}">${label}</label><input id="${key}-${a.id}" name="${key}" value="${esc(a[key] ?? '')}" maxlength="${max}"${key === 'name' ? ' required' : ''}>`;
  const items = own.map((a) => `<article class="own"><h3>${esc(a.name)}</h3><p class="addr">${esc(a.url)}</p><details${a.id === open ? ' open' : ''}><summary>고치기</summary><form method="post" action="/admin/edit"><input type="hidden" name="id" value="${a.id}">${field(a, 'name', '이름', 60)}${field(a, 'desc', '설명', 140)}${field(a, 'needs', '필요한 것 (예: 로그인)', 60)}<label for="group-${a.id}">묶음</label>${groupPicker(`group-${a.id}`, groups, a.group)}<button class="go">저장</button></form></details><form class="del" method="post" action="/admin/remove"><input type="hidden" name="id" value="${a.id}"><button class="quiet" aria-label="${esc(a.name)} 삭제">삭제</button></form></article>`).join('');
  return page(nonce, '앱 추가', `<header><div class="in"><div class="top"><h1>앱 추가</h1><form method="post" action="/logout"><button class="quiet">로그아웃</button></form></div>
<form method="post" action="/admin/add"><label for="url">웹주소</label><div class="adder"><input id="url" name="url" value="${esc(url)}" placeholder="https://" inputmode="url" autocapitalize="none" autocomplete="off" maxlength="1000" required${askName ? '' : ' autofocus'}>${askName ? `<input name="name" value="${esc(name)}" aria-label="앱 이름" placeholder="앱 이름" maxlength="60" required autofocus>` : ''}</div><label for="group">묶음</label><div class="adder">${groupPicker('group', groups, group, newGroup)}<button class="go">추가</button></div></form>${message ? `<p class="say" role="status">${esc(message)}</p>` : ''}
<p>이름과 설명은 자동으로 읽어 옵니다. 추가하면 누구나 포털에서 이 주소를 볼 수 있습니다.</p>${back}</div></header>
<main class="in"><h2>추가한 앱<span>${own.length}</span></h2>${items || '<p class="none">아직 추가한 앱이 없습니다. 위에 웹주소를 넣어 보세요.</p>'}</main>
<script nonce="${nonce}">for(const f of document.querySelectorAll('.del'))f.addEventListener('submit',e=>{if(!confirm('포털에서 이 앱을 뺄까요?'))e.preventDefault()})
for(const s of document.querySelectorAll('select[name=group]')){const i=s.nextElementSibling,show=()=>{i.required=s.value==='${MAKE_GROUP}';i.hidden=!i.required};s.addEventListener('change',()=>{show();if(!i.hidden)i.focus()});show()}</script>`);
}

const COVERS = ['#9ed8f5', '#ffd0a8', '#bfe3cf', '#f6e08f', '#d3d9f7', '#f5c6cf'];

function card(app, color, hasShot) {
  const links = (app.more ?? []).map(([text, url]) => `<a class="link" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(`${app.name} ${text}`)}">${esc(text)}</a>`).join('');
  const picture = hasShot
    ? `<img class="shot" src="/shots/${app.id}.jpg" alt="" width="640" height="400" loading="lazy">`
    : `<div class="shot cover c${color}" aria-hidden="true">${esc(app.name)}</div>`;
  const text = [app.name, app.desc, app.group, app.needs ?? '', app.note ?? '', app.id].join(' ').toLowerCase();
  const action = app.action ?? '실행';
  return `<article class="card" data-text="${esc(text)}">${picture}<div class="body"><h3>${esc(app.name)}</h3><p>${esc(app.desc)}</p>${app.needs ? `<p class="needs"><b>필요:</b> ${esc(app.needs)}</p>` : ''}${app.note ? `<p class="needs"><b>${esc(app.note)}</b></p>` : ''}<div class="acts"><a class="run" href="${esc(app.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(`${app.name} ${action}`)}">${esc(action)}</a>${links}</div></div></article>`;
}

export function portalPage(nonce, apps, allGroups, shots, admin = false) {
  const groups = allGroups.filter((g) => apps.some((a) => a.group === g));
  const sections = groups.map((group, i) => {
    const own = apps.filter((a) => a.group === group);
    return own.length ? `<section data-group="${esc(group)}"><h2>${esc(group)}<span>${own.length}</span></h2><div class="grid">${own.map((a) => card(a, i % COVERS.length, Object.hasOwn(shots, a.id))).join('')}</div></section>` : '';
  }).join('');
  const tabs = ['전체', ...groups].map((g, i) => `<button type="button" data-tab="${i ? esc(g) : ''}" aria-pressed="${!i}">${esc(g)}</button>`).join('');
  return page(nonce, 'AI 기반 프로그램 포털', `<style nonce="${nonce}">${COVERS.map((c, i) => `.c${i}{--c:${c}}`).join('')}</style>
<header><div class="in"><div class="top"><h1>AI 기반 프로그램 포털</h1><a class="quiet" href="/admin">${admin ? '앱 추가' : '관리자 로그인'}</a></div>
<input class="find" id="find" type="search" placeholder="앱 ${apps.length}개에서 찾기" aria-label="앱 찾기" autocomplete="off"><div class="tabs" role="group" aria-label="묶음">${tabs}</div></div></header>
<main class="in">${sections}<p class="none" id="none" role="status" hidden>맞는 앱이 없습니다. 다른 말로 찾거나 ‘전체’를 눌러 보세요.</p></main>
<footer><p class="in">Designed by H. Choi, Keimyung Univ.</p></footer>
<script nonce="${nonce}">{
const find=document.getElementById('find'),tabs=[...document.querySelectorAll('[data-tab]')];let tab='';
const show=()=>{const words=find.value.toLowerCase().split(/\\s+/).filter(Boolean);let any=false;
for(const s of document.querySelectorAll('[data-group]')){let n=0;for(const c of s.querySelectorAll('.card')){const ok=words.every(w=>c.dataset.text.includes(w));c.hidden=!ok;n+=ok}
s.hidden=!n||(tab!==''&&tab!==s.dataset.group);s.querySelector('h2 span').textContent=n;any||=!s.hidden}
document.getElementById('none').hidden=any};
find.addEventListener('input',show);
for(const b of tabs)b.addEventListener('click',()=>{tab=b.dataset.tab;for(const t of tabs)t.setAttribute('aria-pressed',t===b);show()});
show()}</script>`);
}
