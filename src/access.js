export const MIN_PASSWORD = 12;
const COOKIE = '__Host-portal';
const DAYS = 30;

const encoder = new TextEncoder();
const toHex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const fromHex = (s) => Uint8Array.from(s.match(/../g) ?? [], (x) => parseInt(x, 16));
export const randomHex = (bytes = 32) => toHex(crypto.getRandomValues(new Uint8Array(bytes)));
const hmacKey = (secret) => crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
const sign = async (text, secret) => toHex(await crypto.subtle.sign('HMAC', await hmacKey(secret), encoder.encode(text)));

/** 걸린 시간으로 값을 짐작할 수 없게, 서명끼리 비교한다. */
export async function same(a, b) {
  const key = await hmacKey(randomHex());
  return crypto.subtle.verify('HMAC', key, await crypto.subtle.sign('HMAC', key, encoder.encode(a)), encoder.encode(b));
}

export async function hashPassword(password, salt = randomHex(16)) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(salt), iterations: 100_000 }, key, 256);
  return { salt, hash: toHex(bits) };
}

/** 설정 링크의 값은 '만료시각.임의의 값' 모양이다. */
export async function setupTokenValid(given, expected, now = Date.now()) {
  if (typeof given !== 'string' || !/^\d{13}\.[0-9a-f]{64}$/.test(expected ?? '')) return false;
  return Number(expected.split('.')[0]) > now && (await same(given, expected));
}

export async function sessionCookie(key, now = Date.now()) {
  const expires = String(now + DAYS * 86_400_000);
  return `${COOKIE}=${expires}.${await sign(expires, key)}; Path=/; Max-Age=${DAYS * 86_400}; HttpOnly; Secure; SameSite=Lax`;
}
export const clearCookie = `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

export async function signedIn(cookies, key, now = Date.now()) {
  const value = cookies?.split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  const [, expires, signature] = value?.match(/^(\d{1,16})\.([0-9a-f]{64})$/) ?? [];
  if (!key || !expires || Number(expires) < now) return false;
  return crypto.subtle.verify('HMAC', await hmacKey(key), fromHex(signature), encoder.encode(expires));
}
