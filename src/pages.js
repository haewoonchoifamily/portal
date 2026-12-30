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
.none{padding:48px 0;color:var(--soft)}
`;

const page = (nonce, title, body) => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="icon" href="data:,"><style nonce="${nonce}">${STYLE}</style></head><body>${body}</body></html>`;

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

export function portalPage(nonce, apps, groups, shots) {
  const sections = groups.map((group, i) => {
    const own = apps.filter((a) => a.group === group);
    return own.length ? `<section data-group="${esc(group)}"><h2>${esc(group)}<span>${own.length}</span></h2><div class="grid">${own.map((a) => card(a, i % COVERS.length, Object.hasOwn(shots, a.id))).join('')}</div></section>` : '';
  }).join('');
  const tabs = ['전체', ...groups].map((g, i) => `<button type="button" data-tab="${i ? esc(g) : ''}" aria-pressed="${!i}">${esc(g)}</button>`).join('');
  return page(nonce, '앱 포털', `<style nonce="${nonce}">${COVERS.map((c, i) => `.c${i}{--c:${c}}`).join('')}</style>
<header><div class="in"><h1>앱 포털</h1>
<input class="find" id="find" type="search" placeholder="앱 ${apps.length}개에서 찾기" aria-label="앱 찾기" autocomplete="off"><div class="tabs" role="group" aria-label="묶음">${tabs}</div></div></header>
<main class="in">${sections}<p class="none" id="none" role="status" hidden>맞는 앱이 없습니다. 다른 말로 찾거나 ‘전체’를 눌러 보세요.</p></main>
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
