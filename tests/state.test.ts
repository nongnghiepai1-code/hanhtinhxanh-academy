// Tiến độ chơi lưu theo tài khoản: đăng nhập lại / đổi máy vẫn còn; đổi tài khoản trên cùng máy không lẫn.
import assert from 'node:assert/strict';
const kv = new Map<string, string>(); const mem = new Map<string, string>();
const LB = { get: async (k: string, t?: string) => { const v = kv.get(k); return v === undefined ? null : t === 'json' ? JSON.parse(v) : v; }, put: async (k: string, v: string) => { kv.set(k, v); }, delete: async (k: string) => { kv.delete(k); }, list: async ({ prefix }: { prefix: string }) => ({ keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }) };
const env: any = { LB, ADMIN_KEY: 'k', ASSETS: { fetch: async () => new Response('x') } };
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
(globalThis as any).window = globalThis; (globalThis as any).document = { addEventListener() {}, hidden: false };
const worker = (await import('../worker/index')).default as any;
(globalThis as any).fetch = (u: string, init: any = {}) => worker.fetch(new Request('https://x' + u, init), env);
const { useStore, restoreState, flushState, gameInitial } = await import('../src/store');
const S = () => useStore.getState();
const mk = async (code: string) => { const r = await worker.fetch(new Request('https://x/api/admin/employee', { method: 'POST', headers: { 'x-admin-key': 'k', 'content-type': 'application/json' }, body: JSON.stringify({ code, name: code, team: 'KD', shift: 8, off: [] }) }), env); const pw = (await r.json()).password; const l = await (await worker.fetch(new Request('https://x/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, password: pw }) }), env)).json(); return l as any; };
const A = await mk('nva'), B = await mk('nvb');

S().setSession(A.token, A.emp); await restoreState(); assert.equal(S().stReady, true);
S().markModule('match'); S().markModule('match'); S().markModule('tf');
await flushState();
const saved = JSON.parse(kv.get('st:nva')!); assert.equal(saved.state.mods.match, 2); assert.deepEqual(saved.state.daily.played.sort(), ['match', 'tf']);

// Máy mới / xóa dữ liệu trình duyệt: đăng nhập lại vẫn thấy tiến độ
S().logout(); useStore.setState({ ...gameInitial(), savedAt: 0, stateOwner: '' });
assert.equal(S().mods.match, undefined);
S().setSession(A.token, A.emp); await restoreState();
assert.equal(S().mods.match, 2, 'tiến độ phải được khôi phục'); assert.ok(S().daily.played.includes('tf'));

// Cùng máy, đăng nhập lại cùng tài khoản: giữ nguyên
S().logout(); S().setSession(A.token, A.emp); await restoreState(); assert.equal(S().mods.match, 2);

// Đổi sang tài khoản khác trên cùng máy: không thấy tiến độ của A
S().logout(); S().setSession(B.token, B.emp); assert.equal(S().mods.match, undefined, 'B không được thừa hưởng tiến độ của A'); assert.equal(S().xp, 0);
await restoreState(); assert.equal(S().mods.match, undefined);
S().markModule('quote'); await flushState(); assert.equal(JSON.parse(kv.get('st:nvb')!).state.mods.quote, 1);
assert.equal(JSON.parse(kv.get('st:nva')!).state.mods.quote, undefined, 'không ghi nhầm vào tài khoản A');

// Chống ghi đè bằng bản cũ hơn
const r = await (await worker.fetch(new Request('https://x/api/state', { method: 'PUT', headers: { authorization: 'Bearer ' + B.token, 'content-type': 'application/json' }, body: JSON.stringify({ state: { mods: {} }, savedAt: 1 }) }), env)).json(); assert.equal(r.stale, true);
assert.equal(JSON.parse(kv.get('st:nvb')!).state.mods.quote, 1);
// Phiên đăng nhập cũ (trước bản này) chưa có chủ sở hữu: /api/me gán chủ để lần đổi tài khoản sau không bị lẫn
useStore.setState({ stateOwner: '' }); S().applyProfile(A.emp); assert.equal(S().stateOwner, 'nva');
// Phản hồi lỗi của máy chủ không được lưu vào giao diện (từng làm trắng trang xếp hạng)
useStore.setState({ srv: null }); S().setSrv({ error: 'Lỗi máy chủ.' }); assert.equal(S().srv, null); S().setSrv({ month: '2026-12', day: {}, cal: {} }); assert.equal(S().srv.month, '2026-12');
console.log('state.test: tất cả đạt');
