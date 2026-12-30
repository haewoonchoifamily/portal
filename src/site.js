// 웹주소에서 앱 이름과 설명을 읽는다.
const MAX_BYTES = 512 * 1024;

/** 사람이 적은 주소를 정리한다. 쓸 수 없으면 null */
export function cleanUrl(raw) {
  const text = String(raw ?? '').trim();
  if (!text || /\s/.test(text)) return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) && !/^[^/]+:\d/.test(text) ? text : `https://${text}`);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || !/\.[a-z][a-z0-9-]+$/i.test(url.hostname) || url.href.length > 1000) return null;
    return url.href;
  } catch {
    return null;
  }
}

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', ndash: '–', mdash: '—', hellip: '…' };
const decode = (s) => s.replace(/&(?:#(\d{1,7})|#x([0-9a-f]{1,6})|([a-z]+));/gi, (all, dec, hex, name) => {
  if (name) return NAMED[name.toLowerCase()] ?? all;
  const code = dec ? Number(dec) : parseInt(hex, 16);
  return code <= 0x10ffff ? String.fromCodePoint(code) : all;
});
const tidy = (s, max) => {
  const text = [...decode(s ?? '').replace(/\s+/g, ' ').trim()];
  return text.length > max ? `${text.slice(0, max - 1).join('')}…` : text.join('');
};

/** HTML에서 이름과 설명을 뽑는다. */
export function readHtml(source, address) {
  const html = source.replace(/<!--[\s\S]*?-->|<(script|style|svg)\b[\s\S]*?<\/\1>/gi, '');
  const meta = {};
  for (const [tag] of html.matchAll(/<meta\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi)) {
    const attr = (n) => { const m = tag.match(new RegExp(`\\s${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')); return m && (m[1] ?? m[2] ?? m[3]); };
    const key = (attr('name') ?? attr('property'))?.toLowerCase();
    if (key) meta[key] ??= attr('content') ?? '';
  }
  const url = new URL(address);
  // claude.ai는 어느 페이지든 같은 제목을 준다. 이름은 사람이 적는다.
  if (url.hostname === 'claude.ai') return { name: '', desc: '' };
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  if (url.hostname === 'github.com') {
    const [, , repo] = url.pathname.split('/');
    const about = decode(meta['og:description'] ?? '');
    if (repo) return { name: tidy(repo, 60), desc: /^Contribute to |development by creating an account/.test(about) ? '' : tidy(about.replace(/ - [\w.-]+\/[\w.-]+$/, ''), 140) };
  }
  return { name: tidy(title || meta['og:title'] || meta['og:site_name'], 60), desc: tidy(meta.description || meta['og:description'], 140) };
}

async function readText(response) {
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body ?? []) {
    chunks.push(chunk);
    if ((size += chunk.length) >= MAX_BYTES) break;
  }
  const bytes = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) { bytes.set(c, at); at += c.length; }
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 2048));
  const charset = response.headers.get('Content-Type')?.match(/charset=["']?([\w-]+)/i)?.[1] ?? head.match(/<meta[^>]+charset=["']?([\w-]+)/i)?.[1] ?? 'utf-8';
  try { return new TextDecoder(charset).decode(bytes); } catch { return new TextDecoder().decode(bytes); }
}

/** 열리지 않거나 이름이 없으면 name이 빈 글자다. */
export async function readSite(address, get = fetch) {
  try {
    const response = await get(address, { headers: { Accept: 'text/html', 'Accept-Language': 'ko,en;q=0.8', 'User-Agent': 'Mozilla/5.0 (compatible; app-portal)' }, signal: AbortSignal.timeout(8000) });
    if (!response.ok || !/html/i.test(response.headers.get('Content-Type') ?? '')) { await response.body?.cancel(); return { name: '', desc: '' }; }
    return readHtml(await readText(response), address);
  } catch {
    return { name: '', desc: '' };
  }
}
