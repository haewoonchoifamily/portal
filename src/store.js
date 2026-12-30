import { DurableObject } from 'cloudflare:workers';
import { hashPassword, randomHex, same, setupTokenValid } from './access.js';

const MAX_APPS = 300;

/** 추가한 앱 목록과 비밀번호 해시. 한 곳에서만 읽고 써서 순서가 섞이지 않는다. */
export class Store extends DurableObject {
  async apps() {
    return (await this.ctx.storage.get('apps')) ?? [];
  }
  /** 'ok' | 'duplicate' | 'full' */
  async add(app) {
    const apps = await this.apps();
    if (apps.some((a) => a.url === app.url)) return 'duplicate';
    if (apps.length >= MAX_APPS) return 'full';
    await this.ctx.storage.put('apps', [app, ...apps]);
    return 'ok';
  }
  async edit(id, change) {
    await this.ctx.storage.put('apps', (await this.apps()).map((a) => (a.id === id ? { ...a, ...change } : a)));
  }
  async remove(id) {
    await this.ctx.storage.put('apps', (await this.apps()).filter((a) => a.id !== id));
  }

  async sessionKey() {
    return (await this.ctx.storage.get('login'))?.key ?? null;
  }
  /** 맞으면 로그인 쿠키에 서명할 키를 준다. */
  async login(password) {
    const login = await this.ctx.storage.get('login');
    if (!login) return null;
    return (await same((await hashPassword(password, login.salt)).hash, login.hash)) ? login.key : null;
  }
  async setupOpen(token) {
    return (await setupTokenValid(token, this.env.SETUP_TOKEN)) && (await this.ctx.storage.get('usedToken')) !== token;
  }
  /** 링크는 한 번만 쓸 수 있다. 비밀번호를 바꾸면 기존 로그인이 모두 풀린다. */
  async setPassword(token, password) {
    const hashed = await hashPassword(password);
    return this.ctx.blockConcurrencyWhile(async () => {
      if (!(await this.setupOpen(token))) return null;
      const key = randomHex();
      await this.ctx.storage.put({ login: { ...hashed, key }, usedToken: token });
      return key;
    });
  }
}
