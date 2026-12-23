// Chạy máy chủ thật với KV giả và đồng hồ giả: kiểm tra điểm danh đúng/ngoài giờ và bảng chấm công.
import assert from 'node:assert/strict';
const store = new Map<string, string>();
let puts = 0; let quotaOff = false;
const LB = { get: async (k: string, t?: string) => { const v = store.get(k); return v === undefined ? null : t === 'json' ? JSON.parse(v) : v; }, put: async (k: string, v: string) => { if (quotaOff) throw new Error('KV PUT failed: 400 Bad Request: your account has reached the free usage limit for this operation for today [code: 10048]'); puts++; store.set(k, v); }, delete: async (k: string) => { store.delete(k); }, list: async ({ prefix }: { prefix: string }) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }) };
const env: any = { LB, ADMIN_KEY: 'k', ASSETS: { fetch: async () => new Response('x') } };
let now = Date.UTC(2026, 11, 20, 18, 0); /* 01:00 VN ngày 21/12, lúc tạo nhân viên */ const RealDate = Date;
(globalThis as any).Date = class extends RealDate { constructor(...a: any[]) { super(...(a.length ? (a as [any]) : [now])); } static now() { return now; } };
const worker = (await import('../worker/index')).default as any;
const call = async (path: string, init: any = {}, token?: string) => { const h: any = { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}), ...(init.admin ? { 'x-admin-key': 'k' } : {}) }; const r = await worker.fetch(new Request('https://x' + path, { method: init.body ? 'POST' : init.method || 'GET', headers: h, body: init.body ? JSON.stringify(init.body) : undefined }), env); return { status: r.status, body: await r.json().catch(() => ({})) as any }; };
const mk = async (code: string, ca?: string) => { const r = await call('/api/admin/employee', { admin: true, body: { code, name: 'NV ' + code, team: 'KD', shift: 8, off: [], ca } }); const l = await call('/api/login', { body: { code, password: r.body.password } }); return l.body.token as string; };
const vn = (d: number, h: number, m: number) => Date.UTC(2026, 11, d, h - 7, m); // giờ VN → UTC
const checkin = async (t: string, when: number) => { now = when; return (await call('/api/checkin', { method: 'POST', body: {} }, t)).body; };

const sang = await mk('nv001', 'sang'), chieu = await mk('nv002', 'chieu'), both = await mk('nv003'), late = await mk('nv004', 'sang'), retry = await mk('nv005', 'sang');
await mk('gd'); // tài khoản giám đốc
const gd = await (async () => { const r = await call('/api/admin/employee', { admin: true, body: { code: 'gd', name: 'GD', team: 'BGĐ', shift: 8, off: [], resetPassword: true } }); return (await call('/api/login', { body: { code: 'gd', password: r.body.password } })).body.token as string; })();

// Ngày 21/12 (T2). Thử các mốc giờ.
const cases: [string, string, number, boolean][] = [['sáng 05:59', sang, vn(21, 5, 59), false], ['chiều 14:00 cho ca sáng', sang, vn(21, 14, 0), false]];
for (const [name, tok, t, want] of cases) { const d = await checkin(tok, t); assert.equal(d.counted, want, name); assert.equal(d.day.in, want, name + ' day.in'); }
// nv001 sáng điểm danh 07:30 hợp lệ — nhưng trước đó đã bấm ngoài giờ cùng ngày → phải chuyển thành hợp lệ
let d = await checkin(sang, vn(21, 7, 30)); assert.equal(d.counted, true, 'ngoài giờ rồi bấm lại trong giờ phải được tính'); assert.equal(d.day.in, true);
// ca chiều
d = await checkin(chieu, vn(21, 7, 0)); assert.equal(d.counted, false, 'ca chiều bấm 07:00 là ngoài giờ'); assert.match(d.reason, /ngoài giờ/);
d = await checkin(chieu, vn(21, 14, 0)); assert.equal(d.counted, true); assert.equal(d.day.inCa, 'chieu');
// chưa phân ca: cả hai khung
d = await checkin(both, vn(21, 16, 0)); assert.equal(d.counted, true); assert.equal(d.day.inCa, 'chieu');
// 16:01 ngoài giờ
d = await checkin(late, vn(21, 16, 1)); assert.equal(d.counted, false); assert.equal(d.day.out, true); const outAt = d.day.inAt;
// bấm lần 2 ngoài giờ không đổi giờ ghi
d = await checkin(late, vn(21, 17, 0)); assert.equal(d.day.inAt, outAt, 'giờ ngoài giờ đầu tiên được giữ nguyên');
// đã có công thì bấm lại giờ khác không đổi giờ/ca
const first = (await checkin(sang, vn(21, 7, 45))).day.inAt; assert.equal(new RealDate(first).getUTCHours(), 0, 'giữ giờ 07:30 VN = 00:30Z');
// sync không được tự tạo điểm danh
const syncd = await call('/api/sync', { body: { v: 2, today: { in: true, quiz: false, learn: false }, total: 0 } }, retry); assert.equal(syncd.body.day.in, false, 'sync không quyết định điểm danh');
// Cùng ngày lịch: 00:30 VN ngày 22 là ngày 22, không phải 21 (không còn lệch theo giờ vào ca)
const t2 = await checkin(retry, vn(22, 7, 0)); assert.equal(t2.today, '2026-12-22'); assert.equal(t2.counted, true);

// Bảng chấm công (xem ngày 22/12 07:30 sáng)
now = vn(22, 9, 0);
const rep = (await call('/api/director/attendance?month=2026-12', {}, gd)).body; assert.equal(rep.rows.length, 5);
const R = Object.fromEntries(rep.rows.map((r: any) => [r.code, r]));
assert.equal(R.nv001.congThuc, 1); assert.equal(R.nv001.congSang, 1); assert.equal(R.nv001.ngoaiGio, 0);
assert.equal(R.nv002.congChieu, 1); assert.equal(R.nv003.congChieu, 1);
assert.equal(R.nv004.ngoaiGio, 1, 'nv004 có 1 ngày ngoài giờ'); assert.equal(R.nv004.congThuc, 0); assert.equal(R.nv004.vang, 1, 'ngoài giờ tính là chưa có công (vắng) cho ngày đã qua');
assert.equal(R.nv004.days.find((x: any) => x.d === 21).st, 'out');
assert.equal(R.nv005.congThuc, 1);
assert.equal(R.nv002.ca, 'chieu'); assert.ok(rep.windows.sang[0] === '06:00' && rep.windows.chieu[1] === '16:00');
// tiêu chí thưởng: nv004 mất điều kiện
assert.equal(R.nv004.eligible, false);
// Ảnh + nhân vật lưu trên máy chủ và trả lại khi đăng nhập lại
const TH = 'data:image/jpeg;base64,/9j/4AAQ'; const AV = [1, 3, 0, 0, 2, 0, 0, 3, 2, 0, 1, 0];
await call('/api/sync', { body: { v: 2, today: { in: false, quiz: false, learn: false }, total: 0, avatar: AV, photo: TH, meta: '#dda3a3|#2b1b12|1' } }, both);
const pw2 = (await call('/api/admin/employee', { admin: true, body: { code: 'nv003', name: 'NV nv003', team: 'KD', shift: 8, off: [], resetPassword: true } })).body.password;
const lg = (await call('/api/login', { body: { code: 'nv003', password: pw2 } })).body;
assert.equal(lg.emp.photo, TH); assert.deepEqual(lg.emp.avatar, AV); assert.equal(lg.emp.meta, '#dda3a3|#2b1b12|1');
assert.equal((await call('/api/me', {}, lg.token)).body.emp.photo, TH);
const lb = (await call('/api/leaderboard', {}, lg.token)).body; assert.equal(lb.rows.find((r: any) => r.name === 'NV nv003').photo, TH, 'bảng xếp hạng phải có ảnh');
// Đăng nhập không ghi KV; token sai chữ ký / hết hạn / sau khi đổi mật khẩu bị từ chối
const pa = puts; const lg2 = (await call('/api/login', { body: { code: 'nv003', password: pw2 } })).body; assert.equal(puts, pa, 'đăng nhập không được ghi KV'); assert.ok(lg2.token.startsWith('s.'));
assert.equal((await call('/api/me', {}, lg2.token)).status, 200);
assert.equal((await call('/api/me', {}, lg2.token.slice(0, -2) + '00')).status, 401, 'chữ ký sai');
assert.equal((await call('/api/me', {}, 's.nv003.1.' + lg2.token.split('.')[3])).status, 401, 'hết hạn/sai hạn');
await call('/api/admin/employee', { admin: true, body: { code: 'nv003', name: 'NV nv003', team: 'KD', shift: 8, off: [], resetPassword: true } });
assert.equal((await call('/api/me', {}, lg2.token)).status, 401, 'đổi mật khẩu thì token cũ vô hiệu');
const pw3 = (await call('/api/admin/employee', { admin: true, body: { code: 'nv003', name: 'NV nv003', team: 'KD', shift: 8, off: [], resetPassword: true } })).body.password; lg.token = (await call('/api/login', { body: { code: 'nv003', password: pw3 } })).body.token;
// Tiết kiệm lần ghi KV (gói miễn phí chỉ 1000 lần/ngày): gửi lại y hệt thì không ghi thêm
const body = { v: 2, today: { in: false, quiz: true, learn: false }, total: 40, avatar: AV, photo: TH, meta: '#dda3a3|#2b1b12|1' };
assert.equal((await call('/api/sync', { body }, lg.token)).status, 200); const p0 = puts;
for (let i = 0; i < 5; i++) await call('/api/sync', { body }, lg.token);
assert.equal(puts, p0, 'gửi lại cùng dữ liệu không được ghi thêm vào KV');
// Hết hạn mức ghi miễn phí trong ngày: phải báo rõ nguyên nhân, không báo chung chung
// Bảng chấm công chung: nhân viên xem được của mọi người, không có tiền thưởng
const at = await call('/api/attendance', { method: 'GET' }, lg.token); assert.equal(at.status, 200); assert.ok(at.body.rows.length >= 2, 'thấy nhiều nhân viên'); assert.equal(at.body.me, 'nv003');
assert.equal(at.body.totalPrize, 0); assert.ok(at.body.rows.every((r: any) => r.prize === 0 && !('hash' in r)), 'không lộ thưởng/mật khẩu');
assert.equal((await call('/api/attendance', { method: 'GET' })).status, 401, 'chưa đăng nhập thì không xem được');
quotaOff = true; const qn = await call('/api/name', { body: { name: 'Tên Mới' } }, lg.token); quotaOff = false;
assert.equal(qn.status, 503, 'hết hạn mức ghi trả 503'); assert.equal(qn.body.quota, true); assert.match(qn.body.error, /7h sáng/);
assert.equal((await call('/api/name', { body: { name: 'Tên Mới' } }, lg.token)).status, 200, 'có lại hạn mức thì đổi tên được');
// Trần XP mỗi ngày: dù client báo tổng XP tăng vọt, điểm ngày vẫn tối đa 100
const big = await call('/api/sync', { body: { ...body, total: 5000 } }, lg.token); assert.equal(big.body.day.xp, 500, 'điểm ngày tối đa 500');
const big2 = await call('/api/sync', { body: { ...body, total: 9000 } }, lg.token); assert.equal(big2.body.day.xp, 500, 'làm thêm cũng không vượt 500');
console.log('worker.test: tất cả đạt');
