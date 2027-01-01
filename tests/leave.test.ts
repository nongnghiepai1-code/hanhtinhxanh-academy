// Xin nghỉ phép: nhân viên gửi, Giám đốc duyệt, đơn duyệt vào bảng chấm công (kế toán thấy), phân quyền đúng.
import assert from 'node:assert/strict';
const store = new Map<string, string>();
const LB = { get: async (k: string, t?: string) => { const v = store.get(k); return v === undefined ? null : t === 'json' ? JSON.parse(v) : v; }, put: async (k: string, v: string) => { store.set(k, v); }, delete: async (k: string) => { store.delete(k); }, list: async ({ prefix = '' } = {}) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }) };
const env: any = { LB, ADMIN_KEY: 'k', ASSETS: { fetch: async () => new Response('x') } };
const worker = (await import('../worker/index')).default as any;
const call = async (path: string, body?: any, token?: string, admin = false) => { const h: any = { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}), ...(admin ? { 'x-admin-key': 'k' } : {}) }; const r = await worker.fetch(new Request('https://x' + path, { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined }), env); return { status: r.status, body: await r.json().catch(() => ({})) as any }; };
const mk = async (code: string) => { const r = await call('/api/admin/employee', { code, name: 'NV ' + code, team: 'KD', shift: 8, off: [], resetPassword: true }, undefined, true); return (await call('/api/login', { code, password: r.body.password })).body.token as string; };
const nv = await mk('nv1'), nv2 = await mk('nv2'), gd = await mk('gd'), kt = await mk('ketoan');
const day = (n: number) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);

assert.equal((await call('/api/leave', { from: day(1), to: day(2), reason: '' }, nv)).status, 400, 'thiếu lý do');
assert.equal((await call('/api/leave', { from: day(-3), to: day(-3), reason: 'ốm' }, nv)).status, 400, 'ngày đã qua');
assert.equal((await call('/api/leave', { from: day(3), to: day(1), reason: 'việc nhà' }, nv)).status, 400, 'đảo ngày');
const ok = await call('/api/leave', { from: day(1), to: day(2), reason: 'Con ốm' }, nv); assert.equal(ok.status, 200); assert.deepEqual(ok.body.request.days, [day(1), day(2)]);
assert.equal((await call('/api/leave', { from: day(2), to: day(2), reason: 'Trùng ngày' }, nv)).status, 400, 'trùng ngày');
assert.equal((await call('/api/leave', { from: day(1), to: day(1), reason: 'GD nghỉ' }, gd)).status, 400, 'GD không xin ở đây');
const id = ok.body.request.id;
// Phân quyền: nhân viên khác không thấy đơn, không duyệt được; kế toán xem nhưng không duyệt
assert.equal((await call('/api/leave', undefined, nv2)).body.mine.length, 0); assert.equal((await call('/api/leave', undefined, nv2)).body.all.length, 0);
assert.equal((await call('/api/leave/decide', { id, decision: 'approved' }, nv2)).status, 403);
assert.equal((await call('/api/leave/decide', { id, decision: 'approved' }, kt)).status, 403);
assert.equal((await call('/api/leave', undefined, kt)).body.all.length, 1); assert.equal((await call('/api/leave', undefined, gd)).body.pending, 1);
// Duyệt: vào danh sách nghỉ phép của nhân viên
assert.equal((await call('/api/leave/decide', { id, decision: 'approved', note: 'Ok em' }, gd)).status, 200);
assert.equal((await call('/api/leave/decide', { id, decision: 'rejected' }, gd)).status, 400, 'không duyệt lại');
const me = (await call('/api/me', undefined, nv)).body; assert.ok(me.emp.leave.includes(day(1)) && me.emp.leave.includes(day(2)), 'ngày nghỉ vào hồ sơ');
assert.equal((await call('/api/leave', undefined, nv)).body.mine[0].status, 'approved');
// Không duyệt: không vào ngày nghỉ; rút đơn
const o2 = await call('/api/leave', { from: day(5), to: day(5), reason: 'Việc riêng' }, nv2); await call('/api/leave/decide', { id: o2.body.request.id, decision: 'rejected' }, gd);
assert.ok(!(await call('/api/me', undefined, nv2)).body.emp.leave.includes(day(5)));
const o3 = await call('/api/leave', { from: day(6), to: day(6), reason: 'Rút thử' }, nv2); assert.equal((await call('/api/leave/cancel', { id: o3.body.request.id }, nv)).status, 400); assert.equal((await call('/api/leave/cancel', { id: o3.body.request.id }, nv2)).status, 200);
// Nhiệm vụ tuần chung: đếm lượt quiz của cả công ty
const ms = await call('/api/mission', undefined, nv); assert.equal(ms.status, 200); assert.equal(ms.body.done, 0); assert.ok(ms.body.target >= 10); assert.equal(ms.body.reached, false);
assert.equal((await call('/api/mission')).status, 401);
const lb = await call('/api/leaderboard', undefined, nv); assert.ok(lb.body.rows.length >= 2); assert.ok(!lb.body.rows.some((r: any) => r.name === 'NV gd' || r.name === 'NV ketoan'), 'Giám đốc và Kế toán không có trong bảng xếp hạng');
// Câu hỏi gắn ngày/giá cũ bị loại khỏi kho, câu kiến thức lâu bền được giữ
const d0 = (n: number) => new Date(Date.now() + 7 * 3600e3 - n * 864e5).toISOString().slice(0, 10);
store.set('bank:daily', JSON.stringify([
  { id: `L-${d0(10)}-1`, stem: 'Theo bảng giá ngày 26/12/2026, hồ tiêu ở mức bao nhiêu?', options: ['a', 'b', 'c', 'd'], a: 0 },
  { id: `L-${d0(9)}-2`, stem: 'Giá cà phê hôm nay tăng hay giảm?', options: ['a', 'b', 'c', 'd'], a: 0 },
  { id: `L-${d0(9)}-3`, stem: 'Cây cà phê thiếu đạm thường có dấu hiệu nào?', options: ['a', 'b', 'c', 'd'], a: 0 },
  { id: `L-${d0(0)}-4`, stem: 'Giá hồ tiêu hôm nay ở Đắk Lắk là bao nhiêu?', options: ['a', 'b', 'c', 'd'], a: 0 },
]));
const bank = (await call('/api/bank')).body.questions.map((q: any) => q.id); const sameMonth = d0(9).slice(0, 7) === d0(0).slice(0, 7);
assert.equal(bank.length, sameMonth ? 2 : 1, 'chỉ giữ câu của tháng hiện tại, bỏ câu quá hạn');
assert.ok(bank.every((id: string) => id.slice(2, 9) === d0(0).slice(0, 7)), 'không còn câu của tháng trước');
// Lịch trực: nghỉ theo lịch không điểm danh được; đi sai ca bị báo SAI CA; nạp lịch cần khoá admin
const todayS = day(0); const mon = todayS.slice(0, 7);
assert.equal((await call('/api/admin/schedule', { month: mon, plan: { nv1: { [todayS]: 'N' } } })).status, 403);
assert.equal((await call('/api/admin/schedule', { month: mon, plan: { khongco: { [todayS]: 'N' } } }, undefined, true)).status, 400, 'mã lạ');
const mins = (() => { const d = new Date(Date.now() + 7 * 3600e3); return d.getUTCHours() * 60 + d.getUTCMinutes(); })();
const wrong = mins >= 360 && mins <= 480 ? 'T' : mins >= 840 && mins <= 960 ? 'S' : '';
await call('/api/admin/schedule', { month: mon, plan: { nv1: { [todayS]: 'N' }, nv2: wrong ? { [todayS]: wrong } : {} } }, undefined, true);
const c1 = await call('/api/checkin', {}, nv); assert.equal(c1.body.counted, false); assert.match(c1.body.reason, /nghỉ theo lịch/); assert.equal(c1.body.planToday, 'N'); assert.equal(c1.body.offToday, true);
if (wrong) { const c2 = await call('/api/checkin', {}, nv2); assert.equal(c2.body.counted, false); assert.match(c2.body.reason, /SAI CA/); }
console.log('leave.test: tất cả đạt');
